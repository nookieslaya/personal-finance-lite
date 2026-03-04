"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Car,
  HeartPulse,
  Plus,
  ReceiptText,
  ShoppingBag,
  Tv,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrencyFromCents } from "@/lib/finance/format";
import {
  CATEGORY_ICON_OPTIONS,
  resolveCategoryIconKey,
  type CategoryIconKey,
} from "@/lib/finance/category-icons";
import type {
  BudgetProgressApiItem,
  BudgetsApiResponse,
  CategoriesApiResponse,
  CategorySummaryApiItem,
} from "@/lib/types/finance-api";
import { toast } from "sonner";

function CategoryIcon({ iconKey }: { iconKey: CategoryIconKey }) {
  if (iconKey === "utensils") return <UtensilsCrossed className="size-5" />;
  if (iconKey === "car") return <Car className="size-5" />;
  if (iconKey === "tv") return <Tv className="size-5" />;
  if (iconKey === "shopping-bag") return <ShoppingBag className="size-5" />;
  if (iconKey === "receipt") return <ReceiptText className="size-5" />;
  if (iconKey === "heart") return <HeartPulse className="size-5" />;
  return <Activity className="size-5" />;
}

function centsToAmountInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

function parseAmountToCents(value: string): number | null {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  return Math.round(amount * 100);
}

export default function CategoriesPage() {
  const [summary, setSummary] = useState<CategorySummaryApiItem[]>([]);
  const [currentMonth, setCurrentMonth] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [budgetsLoading, setBudgetsLoading] = useState(false);
  const [budgetSavingKey, setBudgetSavingKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [budgets, setBudgets] = useState<BudgetsApiResponse | null>(null);
  const [overallBudgetAmount, setOverallBudgetAmount] = useState("");
  const [categoryBudgetAmounts, setCategoryBudgetAmounts] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    color: "#334155",
    icon: "activity",
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/categories", { cache: "no-store" });
      const data = (await response.json()) as CategoriesApiResponse | { error: string };

      if (!response.ok) {
        const message = "error" in data ? data.error : "Failed to load categories";
        setError(message);
        toast.error(message);
        return;
      }

      const payload = data as CategoriesApiResponse;
      setSummary(payload.categories);
      setCurrentMonth(payload.currentMonth);
    } catch {
      setError("Failed to load categories");
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBudgets = useCallback(async (monthKey: string) => {
    setBudgetsLoading(true);

    try {
      const response = await fetch(`/api/budgets?month=${monthKey}`, { cache: "no-store" });
      const data = (await response.json()) as BudgetsApiResponse | { error: string };

      if (!response.ok) {
        const message = "error" in data ? data.error : "Failed to load budgets";
        toast.error(message);
        return;
      }

      const payload = data as BudgetsApiResponse;
      setBudgets(payload);
      setOverallBudgetAmount(payload.overall ? centsToAmountInput(payload.overall.limitCents) : "");
      setCategoryBudgetAmounts(
        payload.byCategory.reduce<Record<string, string>>((acc, budget) => {
          if (budget.categoryId) {
            acc[budget.categoryId] = centsToAmountInput(budget.limitCents);
          }
          return acc;
        }, {})
      );
    } catch {
      toast.error("Failed to load budgets");
    } finally {
      setBudgetsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!currentMonth) {
      return;
    }
    loadBudgets(currentMonth);
  }, [currentMonth, loadBudgets]);

  const totalMonthAmount = useMemo(
    () => summary.reduce((sum, item) => sum + item.totalAmountCents, 0),
    [summary]
  );

  const categoryBudgetMap = useMemo(() => {
    const map = new Map<string, BudgetProgressApiItem>();
    (budgets?.byCategory ?? []).forEach((budget) => {
      if (budget.categoryId) {
        map.set(budget.categoryId, budget);
      }
    });
    return map;
  }, [budgets]);

  const handleCreateCategory = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          color: form.color,
          icon: form.icon,
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(data.error ?? "Failed to create category");
        return;
      }

      setForm({ name: "", color: "#334155", icon: "activity" });
      setIsAddOpen(false);
      toast.success("Category created");
      await loadCategories();
      if (currentMonth) {
        await loadBudgets(currentMonth);
      }
    } catch {
      toast.error("Failed to create category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveOverallBudget = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!currentMonth) {
      toast.error("Current month is not available");
      return;
    }

    const limitCents = parseAmountToCents(overallBudgetAmount);
    if (limitCents === null) {
      toast.error("Budget must be greater than zero");
      return;
    }

    setBudgetSavingKey("overall");

    try {
      const response = await fetch("/api/budgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: currentMonth,
          categoryId: null,
          limitCents,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        toast.error(data.error ?? "Failed to save monthly budget");
        return;
      }

      toast.success("Monthly budget saved");
      await loadBudgets(currentMonth);
    } catch {
      toast.error("Failed to save monthly budget");
    } finally {
      setBudgetSavingKey(null);
    }
  };

  const handleDeleteOverallBudget = async () => {
    if (!currentMonth) {
      toast.error("Current month is not available");
      return;
    }

    setBudgetSavingKey("overall");

    try {
      const response = await fetch("/api/budgets", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: currentMonth,
          categoryId: null,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        toast.error(data.error ?? "Failed to clear monthly budget");
        return;
      }

      toast.success("Monthly budget cleared");
      setOverallBudgetAmount("");
      await loadBudgets(currentMonth);
    } catch {
      toast.error("Failed to clear monthly budget");
    } finally {
      setBudgetSavingKey(null);
    }
  };

  const handleSaveCategoryBudget = async (categoryId: string) => {
    if (!currentMonth) {
      toast.error("Current month is not available");
      return;
    }

    const limitCents = parseAmountToCents(categoryBudgetAmounts[categoryId] ?? "");
    if (limitCents === null) {
      toast.error("Category budget must be greater than zero");
      return;
    }

    setBudgetSavingKey(categoryId);

    try {
      const response = await fetch("/api/budgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: currentMonth,
          categoryId,
          limitCents,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        toast.error(data.error ?? "Failed to save category budget");
        return;
      }

      toast.success("Category budget saved");
      await loadBudgets(currentMonth);
    } catch {
      toast.error("Failed to save category budget");
    } finally {
      setBudgetSavingKey(null);
    }
  };

  const handleDeleteCategoryBudget = async (categoryId: string) => {
    if (!currentMonth) {
      toast.error("Current month is not available");
      return;
    }

    setBudgetSavingKey(categoryId);

    try {
      const response = await fetch("/api/budgets", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: currentMonth,
          categoryId,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        toast.error(data.error ?? "Failed to clear category budget");
        return;
      }

      toast.success("Category budget cleared");
      setCategoryBudgetAmounts((prev) => {
        const next = { ...prev };
        delete next[categoryId];
        return next;
      });
      await loadBudgets(currentMonth);
    } catch {
      toast.error("Failed to clear category budget");
    } finally {
      setBudgetSavingKey(null);
    }
  };

  return (
    <div className="w-full p-4 md:p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>
          <p className="text-muted-foreground mt-1">
            Manage your expense categories
            {currentMonth ? ` - ${currentMonth}` : ""}
          </p>
        </div>
        <Button className="gap-2 w-full sm:w-auto" onClick={() => setIsAddOpen((prev) => !prev)}>
          <Plus className="size-4" />
          {isAddOpen ? "Close Form" : "Add Category"}
        </Button>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {isAddOpen ? (
        <Card className="py-4">
          <CardHeader className="px-5 pb-0">
            <CardTitle>New Category</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <form onSubmit={handleCreateCategory} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Category name"
                className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:col-span-2"
                required
              />
              <input
                value={form.color}
                onChange={(event) => setForm((prev) => ({ ...prev, color: event.target.value }))}
                type="color"
                className="h-9 w-full rounded-md border border-input bg-background px-2"
              />
              <select
                value={form.icon}
                onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value }))}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {CATEGORY_ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="md:col-span-4 flex justify-end">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Category"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="text-sm text-muted-foreground">
        Total this month:{" "}
        <span className="font-semibold text-foreground">{formatCurrencyFromCents(totalMonthAmount)}</span>
      </div>

      <Card className="py-4">
        <CardHeader className="px-5 pb-0">
          <CardTitle>Monthly Budgets</CardTitle>
        </CardHeader>
        <CardContent className="px-5 space-y-4">
          <form
            onSubmit={handleSaveOverallBudget}
            className="grid grid-cols-1 gap-3 rounded-md border border-border p-3 md:grid-cols-[1fr_auto_auto]"
          >
            <input
              value={overallBudgetAmount}
              onChange={(event) => setOverallBudgetAmount(event.target.value)}
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Overall monthly budget (USD)"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
            <Button type="submit" disabled={budgetSavingKey === "overall"} className="h-9">
              {budgetSavingKey === "overall" ? "Saving..." : "Save Overall"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleDeleteOverallBudget}
              disabled={!budgets?.overall || budgetSavingKey === "overall"}
              className="h-9"
            >
              Clear
            </Button>
          </form>

          {budgets?.overall ? (
            <div className="rounded-md border border-border p-3 space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium">Overall usage</span>
                <span className={budgets.overall.isOverLimit ? "text-red-600" : "text-emerald-600"}>
                  {budgets.overall.usagePercent.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={budgets.overall.isOverLimit ? "h-full bg-red-500" : "h-full bg-emerald-500"}
                  style={{ width: `${Math.min(100, budgets.overall.usagePercent)}%` }}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {formatCurrencyFromCents(budgets.overall.spentCents)} /{" "}
                {formatCurrencyFromCents(budgets.overall.limitCents)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No overall budget set for this month.</p>
          )}

          <div className="space-y-2">
            {budgetsLoading ? (
              <p className="text-sm text-muted-foreground">Loading budget limits...</p>
            ) : summary.length === 0 ? (
              <p className="text-sm text-muted-foreground">Create categories to configure category budgets.</p>
            ) : (
              summary.map((item) => {
                const budget = categoryBudgetMap.get(item.id);
                const usagePercent = budget ? Math.min(100, budget.usagePercent) : 0;

                return (
                  <div key={`budget-${item.id}`} className="rounded-md border border-border p-3 space-y-2">
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_160px_auto_auto] md:items-center">
                      <p className="font-medium">{item.name}</p>
                      <input
                        value={categoryBudgetAmounts[item.id] ?? ""}
                        onChange={(event) =>
                          setCategoryBudgetAmounts((prev) => ({
                            ...prev,
                            [item.id]: event.target.value,
                          }))
                        }
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Category budget"
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      />
                      <Button
                        type="button"
                        className="h-9"
                        onClick={() => handleSaveCategoryBudget(item.id)}
                        disabled={budgetSavingKey === item.id}
                      >
                        {budgetSavingKey === item.id ? "Saving..." : "Save"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9"
                        onClick={() => handleDeleteCategoryBudget(item.id)}
                        disabled={!budget || budgetSavingKey === item.id}
                      >
                        Clear
                      </Button>
                    </div>

                    {budget ? (
                      <>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={budget.isOverLimit ? "h-full bg-red-500" : "h-full bg-emerald-500"}
                            style={{ width: `${usagePercent}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatCurrencyFromCents(budget.spentCents)} /{" "}
                          {formatCurrencyFromCents(budget.limitCents)} ({budget.usagePercent.toFixed(1)}%)
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground">No budget set for this category.</p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <Card className="py-8 md:col-span-2 xl:col-span-3">
            <CardContent className="px-5 text-center text-muted-foreground">
              Loading categories...
            </CardContent>
          </Card>
        ) : summary.length === 0 ? (
          <Card className="py-8 md:col-span-2 xl:col-span-3">
            <CardContent className="px-5 text-center text-muted-foreground">
              No categories yet. Add your first category.
            </CardContent>
          </Card>
        ) : (
          summary.map((item) => (
            <Card key={item.id} className="py-4">
              <CardContent className="px-5 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <div
                      className="flex size-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${item.color ?? "#334155"}22` }}
                    >
                      <CategoryIcon iconKey={resolveCategoryIconKey(item.icon, item.slug)} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.expensesCount} {item.expensesCount === 1 ? "expense" : "expenses"}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground inline-flex items-center gap-1">
                    <Activity className="size-3.5" /> Active
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">This Month</p>
                  <p className="text-4xl font-semibold tracking-tight">
                    {formatCurrencyFromCents(item.totalAmountCents)}
                  </p>
                </div>

                {(() => {
                  const budget = categoryBudgetMap.get(item.id);
                  if (!budget) {
                    return <p className="text-xs text-muted-foreground">No budget set</p>;
                  }

                  return (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">
                        Budget {formatCurrencyFromCents(budget.limitCents)} - {budget.usagePercent.toFixed(1)}% used
                      </p>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={budget.isOverLimit ? "h-full bg-red-500" : "h-full bg-emerald-500"}
                          style={{ width: `${Math.min(100, budget.usagePercent)}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card className="py-4">
        <CardHeader className="px-5">
          <CardTitle>Category Overview</CardTitle>
        </CardHeader>
        <CardContent className="px-5 space-y-5">
          {summary.length === 0 ? (
            <div className="text-sm text-muted-foreground">No category data to display yet.</div>
          ) : (
            summary.map((item) => (
              <div key={item.id} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{item.name}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">{item.percentage.toFixed(1)}%</span>
                    <span className="font-semibold min-w-[88px] text-right">
                      {formatCurrencyFromCents(item.totalAmountCents)}
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, item.percentage)}%`,
                      backgroundColor: item.color ?? "#334155",
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
