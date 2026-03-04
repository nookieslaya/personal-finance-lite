"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrencyFromCents, formatExpenseDate, formatMonthLabel, todayInputDateValue } from "@/lib/finance/format";
import type { ExpensesApiResponse } from "@/lib/types/finance-api";
import { Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export default function ExpansesPage() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [month, setMonth] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [categories, setCategories] = useState<ExpensesApiResponse["categories"]>([]);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [expenses, setExpenses] = useState<ExpensesApiResponse["expenses"]>([]);
  const [totalAmountCents, setTotalAmountCents] = useState(0);

  const [form, setForm] = useState({
    title: "",
    description: "",
    amount: "",
    categoryId: "",
    spentAt: todayInputDateValue(),
  });

  const loadExpenses = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (categoryId !== "all") params.set("categoryId", categoryId);
        if (month !== "all") params.set("month", month);

        const response = await fetch(`/api/expenses?${params.toString()}`, {
          cache: "no-store",
          signal,
        });

        const data = (await response.json()) as ExpensesApiResponse | { error: string };

        if (!response.ok) {
          setError("error" in data ? data.error : "Failed to load expenses");
          return;
        }

        const payload = data as ExpensesApiResponse;
        setCategories(payload.categories);
        setAvailableMonths(payload.availableMonths);
        setExpenses(payload.expenses);
        setTotalAmountCents(payload.totalAmountCents);

      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setError("Failed to load expenses");
      } finally {
        setLoading(false);
      }
    },
    [categoryId, month, search]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadExpenses(controller.signal);
    return () => controller.abort();
  }, [loadExpenses]);

  useEffect(() => {
    if (!form.categoryId && categories[0]) {
      setForm((prev) => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories, form.categoryId]);

  const monthOptions = useMemo(() => availableMonths, [availableMonths]);

  const handleCreateExpense = async (event: React.FormEvent) => {
    event.preventDefault();

    const amountNumber = Number(form.amount);
    const amountCents = Math.round(amountNumber * 100);

    if (!form.categoryId) {
      setError("Select category before creating an expense");
      toast.error("Select category before creating an expense");
      return;
    }

    if (!Number.isFinite(amountNumber) || amountCents <= 0) {
      setError("Amount must be greater than zero");
      toast.error("Amount must be greater than zero");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description || null,
          amountCents,
          categoryId: form.categoryId,
          spentAt: form.spentAt,
          currency: "USD",
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        const message = data.error ?? "Failed to create expense";
        setError(message);
        toast.error(message);
        return;
      }

      setForm({
        title: "",
        description: "",
        amount: "",
        categoryId: form.categoryId,
        spentAt: todayInputDateValue(),
      });
      setIsAddOpen(false);
      toast.success("Expense created");
      await loadExpenses();
    } catch {
      setError("Failed to create expense");
      toast.error("Failed to create expense");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    const confirmed = window.confirm("Delete this expense?");
    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`/api/expenses/${expenseId}`, {
        method: "DELETE",
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        const message = data.error ?? "Failed to delete expense";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Expense deleted");
      await loadExpenses();
    } catch {
      setError("Failed to delete expense");
      toast.error("Failed to delete expense");
    }
  };

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground mt-1">Manage and track all your expenses</p>
        </div>
        <Button className="gap-2 w-full sm:w-auto" onClick={() => setIsAddOpen((prev) => !prev)}>
          <Plus className="size-4" />
          {isAddOpen ? "Close Form" : "Add Expense"}
        </Button>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      {isAddOpen ? (
        <Card className="py-4">
          <CardHeader className="px-4 md:px-6 pb-0">
            <CardTitle>New Expense</CardTitle>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <form onSubmit={handleCreateExpense} className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <Input
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Title"
                required
                className="md:col-span-2"
              />
              <Input
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Description"
                className="md:col-span-2"
              />
              <select
                value={form.categoryId}
                onChange={(event) => setForm((prev) => ({ ...prev, categoryId: event.target.value }))}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                required
              >
                <option value="" disabled>
                  Select category
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <Input
                value={form.amount}
                onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
                placeholder="Amount (e.g. 19.99)"
                type="number"
                min="0.01"
                step="0.01"
                required
              />
              <Input
                value={form.spentAt}
                onChange={(event) => setForm((prev) => ({ ...prev, spentAt: event.target.value }))}
                type="date"
                required
              />
              <div className="md:col-span-3 flex justify-stretch md:justify-end">
                <Button type="submit" disabled={submitting} className="w-full md:w-auto">
                  {submitting ? "Saving..." : "Save Expense"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card className="py-4">
        <CardContent className="px-4 md:px-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search expenses..."
                className="pl-9"
              />
            </div>
            <select
              className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            >
              <option value="all">All Months</option>
              {monthOptions.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {formatMonthLabel(monthKey)}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">Showing {expenses.length} expenses</p>
        <p className="font-semibold">Total: {formatCurrencyFromCents(totalAmountCents)}</p>
      </div>

      <Card className="py-4">
        <CardHeader className="px-4 md:px-6 pb-0">
          <CardTitle>All Expenses</CardTitle>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">Loading expenses...</div>
          ) : expenses.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">No expenses found</div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {expenses.map((expense) => (
                  <article key={expense.id} className="rounded-lg border border-border p-3 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug break-words">{expense.title}</p>
                        {expense.description ? (
                          <p className="text-muted-foreground text-xs mt-1 break-words">{expense.description}</p>
                        ) : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive shrink-0"
                        onClick={() => handleDeleteExpense(expense.id)}
                      >
                        <Trash2 className="size-4" />
                        <span className="sr-only">Delete expense</span>
                      </Button>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground whitespace-nowrap">
                        {formatExpenseDate(new Date(expense.spentAt))}
                      </span>
                      <span className="inline-flex rounded-full border px-2.5 py-1 font-medium">
                        {expense.category?.name ?? "Uncategorized"}
                      </span>
                    </div>

                    <p className="text-right font-semibold">
                      {formatCurrencyFromCents(expense.amountCents, expense.currency)}
                    </p>
                  </article>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-[720px] w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="py-3 text-left font-semibold">Date</th>
                      <th className="py-3 text-left font-semibold">Title</th>
                      <th className="py-3 text-left font-semibold">Category</th>
                      <th className="py-3 text-right font-semibold">Amount</th>
                      <th className="py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((expense) => (
                      <tr key={expense.id} className="border-b align-top last:border-b-0">
                        <td className="py-4 whitespace-nowrap">{formatExpenseDate(new Date(expense.spentAt))}</td>
                        <td className="py-4">
                          <p className="font-semibold">{expense.title}</p>
                          {expense.description ? (
                            <p className="text-muted-foreground text-xs mt-0.5">{expense.description}</p>
                          ) : null}
                        </td>
                        <td className="py-4">
                          <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">
                            {expense.category?.name ?? "Uncategorized"}
                          </span>
                        </td>
                        <td className="py-4 text-right font-semibold">
                          {formatCurrencyFromCents(expense.amountCents, expense.currency)}
                        </td>
                        <td className="py-4">
                          <div className="flex justify-end">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteExpense(expense.id)}
                            >
                              <Trash2 className="size-4" />
                              <span className="sr-only">Delete expense</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
