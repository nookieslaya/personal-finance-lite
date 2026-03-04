import { DailyChart } from "@/components/DailyChart";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSession } from "@/lib/auth/auth";
import { formatCurrencyFromCents } from "@/lib/finance/format";
import { getDashboardForUser } from "@/lib/server/finance-service";
import { TrendingDown, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <div className="w-full p-4 md:p-6">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Dashboard</CardTitle>
            <CardDescription>Sign in to see your financial overview.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const dashboard = await getDashboardForUser(userId);
  const isIncrease = dashboard.monthlyChangePercent >= 0;
  const hasOverallBudget = Boolean(dashboard.overallBudget);
  const budgetUsagePercent = dashboard.overallBudget
    ? Math.min(100, dashboard.overallBudget.usagePercent)
    : 0;
  const budgetRemainingCents = dashboard.overallBudget?.remainingCents ?? 0;

  return (
    <div className="w-full p-4 md:p-6 space-y-6">
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="text-muted-foreground">
          Overview of your finances this month ({dashboard.currentMonth})
        </p>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Card className="w-full">
            <CardHeader className="flex justify-between items-center w-full">
              <CardTitle>Total Expense This Month</CardTitle>
              <div className="text-muted-foreground text-sm">USD</div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatCurrencyFromCents(dashboard.totalThisMonthCents)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {dashboard.expensesCountThisMonth} recorded expenses
              </p>
            </CardContent>
            <CardFooter className="flex gap-2 -mt-2">
              {isIncrease ? (
                <TrendingUp className="size-4 text-red-600" />
              ) : (
                <TrendingDown className="size-4 text-emerald-600" />
              )}
              <p className={isIncrease ? "text-red-600 text-sm" : "text-emerald-600 text-sm"}>
                {isIncrease ? "+" : ""}
                {dashboard.monthlyChangePercent.toFixed(1)}% from last month
              </p>
            </CardFooter>
          </Card>

          <Card className="w-full">
            <CardHeader className="flex justify-between items-center w-full">
              <CardTitle>Monthly Budget</CardTitle>
              <div className="text-muted-foreground text-sm">Limits</div>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasOverallBudget ? (
                <>
                  <p className="text-3xl font-bold">
                    {formatCurrencyFromCents(dashboard.overallBudget!.spentCents)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    of {formatCurrencyFromCents(dashboard.overallBudget!.limitCents)}
                  </p>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={dashboard.overallBudget!.isOverLimit ? "h-full bg-red-500" : "h-full bg-emerald-500"}
                      style={{ width: `${budgetUsagePercent}%` }}
                    />
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No monthly budget yet. Set it from Categories.
                </p>
              )}
            </CardContent>
            {hasOverallBudget ? (
              <CardFooter className="pt-0">
                <p
                  className={
                    dashboard.overallBudget!.isOverLimit
                      ? "text-sm text-red-600"
                      : "text-sm text-emerald-600"
                  }
                >
                  {dashboard.overallBudget!.isOverLimit
                    ? `Over by ${formatCurrencyFromCents(Math.abs(budgetRemainingCents))}`
                    : `${formatCurrencyFromCents(budgetRemainingCents)} remaining`}
                </p>
              </CardFooter>
            ) : null}
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Top Spending Categories</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {dashboard.topCategories.length === 0 ? (
            <Card className="w-full md:col-span-3">
              <CardContent>
                <p className="text-muted-foreground">No spending data yet for this month.</p>
              </CardContent>
            </Card>
          ) : (
            dashboard.topCategories.map((category) => (
              <Card key={category.categoryId} className="w-full">
                <CardHeader className="flex justify-between items-center w-full">
                  <CardTitle>{category.categoryName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrencyFromCents(category.totalAmountCents)}
                  </p>
                </CardContent>
                <CardFooter className="flex gap-4 -mt-4">
                  <p className="text-sm text-muted-foreground">
                    {category.percentage.toFixed(1)}% of total spending
                  </p>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </section>

      {dashboard.overLimitCategories.length > 0 ? (
        <section>
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Budget Alerts</CardTitle>
              <CardDescription>Categories above limit this month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {dashboard.overLimitCategories.map((item) => (
                <div key={item.id} className="rounded-md border border-red-200 bg-red-50 px-3 py-2">
                  <p className="font-medium text-red-700">{item.categoryName}</p>
                  <p className="text-sm text-red-600">
                    Over by{" "}
                    {formatCurrencyFromCents(Math.max(0, item.spentCents - item.limitCents))}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      ) : null}

      <section>
        <DailyChart data={dashboard.dailySpending} />
      </section>
    </div>
  );
}
