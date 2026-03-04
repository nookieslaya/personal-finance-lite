import type { CategoryEntity } from "@/lib/types/category";
import type { ExpenseEntity } from "@/lib/types/expense";
import type {
  CategoryDistributionDatum,
  MonthlySpendingDatum,
  SpendingByCategoryDatum,
  SpendingInsights,
} from "@/lib/types/report";

export type ExpenseWithCategory = ExpenseEntity & {
  category: CategoryEntity | null;
};

export type ExpenseFilters = {
  search?: string;
  categoryId?: string;
  month?: string;
};

export type CategorySummaryItem = {
  category: CategoryEntity;
  expensesCount: number;
  totalAmountCents: number;
  percentage: number;
};

export const MOCK_CURRENT_DATE = new Date("2026-03-05T12:00:00.000Z");

export const MOCK_CATEGORIES: CategoryEntity[] = [
  {
    id: "cat_food",
    userId: "demo_user",
    name: "Food & Dining",
    slug: "food-dining",
    color: "#0f172a",
    icon: "utensils",
    isArchived: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-03-05T00:00:00.000Z"),
  },
  {
    id: "cat_transportation",
    userId: "demo_user",
    name: "Transportation",
    slug: "transportation",
    color: "#334155",
    icon: "car",
    isArchived: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-03-05T00:00:00.000Z"),
  },
  {
    id: "cat_entertainment",
    userId: "demo_user",
    name: "Entertainment",
    slug: "entertainment",
    color: "#475569",
    icon: "tv",
    isArchived: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-03-05T00:00:00.000Z"),
  },
  {
    id: "cat_shopping",
    userId: "demo_user",
    name: "Shopping",
    slug: "shopping",
    color: "#64748b",
    icon: "shopping-bag",
    isArchived: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-03-05T00:00:00.000Z"),
  },
  {
    id: "cat_bills",
    userId: "demo_user",
    name: "Bills & Utilities",
    slug: "bills-utilities",
    color: "#1e293b",
    icon: "receipt",
    isArchived: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-03-05T00:00:00.000Z"),
  },
  {
    id: "cat_healthcare",
    userId: "demo_user",
    name: "Healthcare",
    slug: "healthcare",
    color: "#0f766e",
    icon: "heart",
    isArchived: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-03-05T00:00:00.000Z"),
  },
];

export const MOCK_EXPENSES: ExpenseEntity[] = [
  {
    id: "exp_001",
    userId: "demo_user",
    categoryId: "cat_food",
    title: "Grocery Shopping",
    description: "Weekly groceries",
    note: null,
    amountCents: 8550,
    currency: "USD",
    spentAt: new Date("2026-03-03T12:00:00.000Z"),
    createdAt: new Date("2026-03-03T12:00:00.000Z"),
    updatedAt: new Date("2026-03-03T12:00:00.000Z"),
  },
  {
    id: "exp_002",
    userId: "demo_user",
    categoryId: "cat_transportation",
    title: "Gas Station",
    description: "Fill up tank",
    note: null,
    amountCents: 4500,
    currency: "USD",
    spentAt: new Date("2026-03-02T17:00:00.000Z"),
    createdAt: new Date("2026-03-02T17:00:00.000Z"),
    updatedAt: new Date("2026-03-02T17:00:00.000Z"),
  },
  {
    id: "exp_003",
    userId: "demo_user",
    categoryId: "cat_entertainment",
    title: "Netflix Subscription",
    description: "Monthly subscription",
    note: null,
    amountCents: 1599,
    currency: "USD",
    spentAt: new Date("2026-03-01T09:00:00.000Z"),
    createdAt: new Date("2026-03-01T09:00:00.000Z"),
    updatedAt: new Date("2026-03-01T09:00:00.000Z"),
  },
  {
    id: "exp_004",
    userId: "demo_user",
    categoryId: "cat_food",
    title: "Restaurant Dinner",
    description: "Dinner with friends",
    note: null,
    amountCents: 6780,
    currency: "USD",
    spentAt: new Date("2026-03-01T20:00:00.000Z"),
    createdAt: new Date("2026-03-01T20:00:00.000Z"),
    updatedAt: new Date("2026-03-01T20:00:00.000Z"),
  },
  {
    id: "exp_005",
    userId: "demo_user",
    categoryId: "cat_shopping",
    title: "New Shoes",
    description: "Running shoes",
    note: null,
    amountCents: 12000,
    currency: "USD",
    spentAt: new Date("2026-02-28T11:00:00.000Z"),
    createdAt: new Date("2026-02-28T11:00:00.000Z"),
    updatedAt: new Date("2026-02-28T11:00:00.000Z"),
  },
  {
    id: "exp_006",
    userId: "demo_user",
    categoryId: "cat_bills",
    title: "Electricity Bill",
    description: "Monthly bill",
    note: null,
    amountCents: 9540,
    currency: "USD",
    spentAt: new Date("2026-02-27T08:00:00.000Z"),
    createdAt: new Date("2026-02-27T08:00:00.000Z"),
    updatedAt: new Date("2026-02-27T08:00:00.000Z"),
  },
  {
    id: "exp_007",
    userId: "demo_user",
    categoryId: "cat_food",
    title: "Coffee Shop",
    description: "Morning coffee",
    note: null,
    amountCents: 1250,
    currency: "USD",
    spentAt: new Date("2026-02-27T14:00:00.000Z"),
    createdAt: new Date("2026-02-27T14:00:00.000Z"),
    updatedAt: new Date("2026-02-27T14:00:00.000Z"),
  },
  {
    id: "exp_008",
    userId: "demo_user",
    categoryId: "cat_transportation",
    title: "Uber Ride",
    description: "Airport transfer",
    note: null,
    amountCents: 1875,
    currency: "USD",
    spentAt: new Date("2026-02-26T22:00:00.000Z"),
    createdAt: new Date("2026-02-26T22:00:00.000Z"),
    updatedAt: new Date("2026-02-26T22:00:00.000Z"),
  },
  {
    id: "exp_009",
    userId: "demo_user",
    categoryId: "cat_healthcare",
    title: "Pharmacy",
    description: "Pain relief meds",
    note: null,
    amountCents: 2480,
    currency: "USD",
    spentAt: new Date("2026-02-24T13:00:00.000Z"),
    createdAt: new Date("2026-02-24T13:00:00.000Z"),
    updatedAt: new Date("2026-02-24T13:00:00.000Z"),
  },
  {
    id: "exp_010",
    userId: "demo_user",
    categoryId: "cat_food",
    title: "Quick Lunch",
    description: "Office lunch",
    note: null,
    amountCents: 1240,
    currency: "USD",
    spentAt: new Date("2026-02-22T12:00:00.000Z"),
    createdAt: new Date("2026-02-22T12:00:00.000Z"),
    updatedAt: new Date("2026-02-22T12:00:00.000Z"),
  },
  {
    id: "exp_011",
    userId: "demo_user",
    categoryId: "cat_bills",
    title: "Internet Bill",
    description: "Home internet",
    note: null,
    amountCents: 4800,
    currency: "USD",
    spentAt: new Date("2026-02-20T10:00:00.000Z"),
    createdAt: new Date("2026-02-20T10:00:00.000Z"),
    updatedAt: new Date("2026-02-20T10:00:00.000Z"),
  },
  {
    id: "exp_012",
    userId: "demo_user",
    categoryId: "cat_entertainment",
    title: "Movie Night",
    description: "Cinema tickets",
    note: null,
    amountCents: 2099,
    currency: "USD",
    spentAt: new Date("2026-02-18T19:00:00.000Z"),
    createdAt: new Date("2026-02-18T19:00:00.000Z"),
    updatedAt: new Date("2026-02-18T19:00:00.000Z"),
  },
  {
    id: "exp_013",
    userId: "demo_user",
    categoryId: "cat_transportation",
    title: "Fuel Top-Up",
    description: "Refuel",
    note: null,
    amountCents: 3000,
    currency: "USD",
    spentAt: new Date("2026-02-16T16:00:00.000Z"),
    createdAt: new Date("2026-02-16T16:00:00.000Z"),
    updatedAt: new Date("2026-02-16T16:00:00.000Z"),
  },
  {
    id: "exp_014",
    userId: "demo_user",
    categoryId: "cat_food",
    title: "Valentine's Dinner",
    description: "Special dinner",
    note: null,
    amountCents: 4999,
    currency: "USD",
    spentAt: new Date("2026-02-14T20:00:00.000Z"),
    createdAt: new Date("2026-02-14T20:00:00.000Z"),
    updatedAt: new Date("2026-02-14T20:00:00.000Z"),
  },
  {
    id: "exp_015",
    userId: "demo_user",
    categoryId: "cat_food",
    title: "Weekend Groceries",
    description: "Essentials",
    note: null,
    amountCents: 2950,
    currency: "USD",
    spentAt: new Date("2026-02-12T10:00:00.000Z"),
    createdAt: new Date("2026-02-12T10:00:00.000Z"),
    updatedAt: new Date("2026-02-12T10:00:00.000Z"),
  },
];

export function formatCurrencyFromCents(amountCents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amountCents / 100);
}

export function formatExpenseDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function formatMonthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, (month || 1) - 1, 1));
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date);
}

export function withCategory(expenses = MOCK_EXPENSES, categories = MOCK_CATEGORIES): ExpenseWithCategory[] {
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  return [...expenses]
    .map((expense) => ({
      ...expense,
      category: categoryMap.get(expense.categoryId) ?? null,
    }))
    .sort((a, b) => b.spentAt.getTime() - a.spentAt.getTime());
}

export function getAvailableMonths(expenses = MOCK_EXPENSES): string[] {
  return Array.from(new Set(expenses.map((expense) => monthKey(expense.spentAt)))).sort((a, b) => b.localeCompare(a));
}

export function filterExpenses(filters: ExpenseFilters, expenses = MOCK_EXPENSES): ExpenseEntity[] {
  const search = (filters.search ?? "").trim().toLowerCase();
  const categoryId = filters.categoryId ?? "all";
  const month = filters.month ?? "all";

  return expenses.filter((expense) => {
    const inCategory = categoryId === "all" || expense.categoryId === categoryId;
    const inMonth = month === "all" || monthKey(expense.spentAt) === month;
    const inSearch =
      search.length === 0 ||
      expense.title.toLowerCase().includes(search) ||
      (expense.description ?? "").toLowerCase().includes(search);

    return inCategory && inMonth && inSearch;
  });
}

export function totalAmount(expenses: Pick<ExpenseEntity, "amountCents">[]): number {
  return expenses.reduce((sum, expense) => sum + expense.amountCents, 0);
}

export function getCategorySummary(month = monthKey(MOCK_CURRENT_DATE)): CategorySummaryItem[] {
  const filtered = filterExpenses({ month });
  const monthTotal = totalAmount(filtered);

  return MOCK_CATEGORIES.map((category) => {
    const items = filtered.filter((expense) => expense.categoryId === category.id);
    const categoryTotal = totalAmount(items);
    const percentage = monthTotal > 0 ? (categoryTotal / monthTotal) * 100 : 0;

    return {
      category,
      expensesCount: items.length,
      totalAmountCents: categoryTotal,
      percentage,
    };
  }).sort((a, b) => b.totalAmountCents - a.totalAmountCents);
}

export function getSpendingByCategoryData(month = monthKey(MOCK_CURRENT_DATE)): SpendingByCategoryDatum[] {
  return getCategorySummary(month).map((summary) => ({
    categoryId: summary.category.id,
    categoryName: summary.category.name,
    color: summary.category.color ?? "#334155",
    expensesCount: summary.expensesCount,
    totalAmountCents: summary.totalAmountCents,
    percentage: summary.percentage,
  }));
}

export function getCategoryDistributionData(month = monthKey(MOCK_CURRENT_DATE)): CategoryDistributionDatum[] {
  return getSpendingByCategoryData(month)
    .filter((item) => item.totalAmountCents > 0)
    .map((item) => ({
      name: item.categoryName,
      value: item.totalAmountCents / 100,
      color: item.color,
    }));
}

export function getMonthlySpendingTrend(months = 6, anchorDate = MOCK_CURRENT_DATE): MonthlySpendingDatum[] {
  const monthKeys: string[] = [];

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth() - offset, 1));
    monthKeys.push(monthKey(date));
  }

  return monthKeys.map((key) => {
    const monthExpenses = filterExpenses({ month: key });
    return {
      month: formatMonthLabel(key),
      totalAmountCents: totalAmount(monthExpenses),
    };
  });
}

export function getSpendingInsights(anchorDate = MOCK_CURRENT_DATE): SpendingInsights {
  const thisMonth = monthKey(anchorDate);
  const lastMonthDate = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth() - 1, 1));
  const lastMonth = monthKey(lastMonthDate);

  const thisMonthExpenses = filterExpenses({ month: thisMonth });
  const lastMonthExpenses = filterExpenses({ month: lastMonth });

  const totalThisMonthCents = totalAmount(thisMonthExpenses);
  const totalLastMonthCents = totalAmount(lastMonthExpenses);

  const monthlyChangePercent =
    totalLastMonthCents === 0
      ? 100
      : ((totalThisMonthCents - totalLastMonthCents) / totalLastMonthCents) * 100;

  const byCategory = getSpendingByCategoryData(thisMonth);
  const topCategory = byCategory[0];

  return {
    totalThisMonthCents,
    totalLastMonthCents,
    monthlyChangePercent,
    averageExpenseCents:
      thisMonthExpenses.length === 0 ? 0 : Math.round(totalThisMonthCents / thisMonthExpenses.length),
    topCategoryName: topCategory?.categoryName ?? "-",
    topCategorySpendCents: topCategory?.totalAmountCents ?? 0,
    expensesCount: thisMonthExpenses.length,
  };
}
