"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrencyFromCents } from "@/lib/finance/format";
import type { ReportsApiResponse } from "@/lib/types/finance-api";

function formatChartCurrency(value: number): string {
  return formatCurrencyFromCents(Math.round(value * 100));
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<ReportsApiResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReports() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/reports?months=6", {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = (await response.json()) as ReportsApiResponse | { error: string };

        if (!response.ok) {
          setError("error" in payload ? payload.error : "Failed to load reports");
          return;
        }

        setData(payload as ReportsApiResponse);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setError("Failed to load reports");
      } finally {
        setLoading(false);
      }
    }

    loadReports();
    return () => controller.abort();
  }, []);

  const spendingByCategoryChartData = useMemo(
    () =>
      (data?.spendingByCategory ?? []).map((item) => ({
        name: item.categoryName,
        amount: item.totalAmountCents / 100,
      })),
    [data]
  );

  const monthlyTrendData = useMemo(
    () =>
      (data?.monthlyTrend ?? []).map((item) => ({
        month: item.month,
        amount: item.totalAmountCents / 100,
      })),
    [data]
  );

  const distributionData = data?.categoryDistribution ?? [];
  const insights = data?.insights;

  return (
    <div className="w-full p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>
        <p className="text-muted-foreground mt-1">Analyze your spending trends and insights</p>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="py-4">
          <CardHeader className="px-5">
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={spendingByCategoryChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip formatter={(value) => formatChartCurrency(Number(value))} />
                  <Bar dataKey="amount" fill="#0f172a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="py-4">
          <CardHeader className="px-5">
            <CardTitle>Monthly Spending Trend</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip formatter={(value) => formatChartCurrency(Number(value))} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#334155"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="py-4">
          <CardHeader className="px-5">
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    innerRadius={50}
                    paddingAngle={2}
                  >
                    {distributionData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatChartCurrency(Number(value))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="py-4">
          <CardHeader className="px-5">
            <CardTitle>Spending Insights</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            {!loading && insights ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-2xl font-semibold">
                    {formatCurrencyFromCents(insights.totalThisMonthCents)}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Last Month</p>
                  <p className="text-2xl font-semibold">
                    {formatCurrencyFromCents(insights.totalLastMonthCents)}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Monthly Change</p>
                  <p
                    className={`text-2xl font-semibold ${
                      insights.monthlyChangePercent >= 0 ? "text-red-600" : "text-emerald-600"
                    }`}
                  >
                    {insights.monthlyChangePercent >= 0 ? "+" : ""}
                    {insights.monthlyChangePercent.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-sm text-muted-foreground">Average Expense</p>
                  <p className="text-2xl font-semibold">
                    {formatCurrencyFromCents(insights.averageExpenseCents)}
                  </p>
                </div>
                <div className="rounded-lg border p-4 sm:col-span-2">
                  <p className="text-sm text-muted-foreground">Top Category</p>
                  <p className="text-lg font-semibold mt-1">{insights.topCategoryName}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatCurrencyFromCents(insights.topCategorySpendCents)} across{" "}
                    {insights.expensesCount} expenses
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">Loading insights...</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
