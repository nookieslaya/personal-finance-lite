import Category from "@/lib/models/category";
import Expense from "@/lib/models/expense";
import MonthlyBudget from "@/lib/models/monthly-budget";
import connectDB from "@/lib/db";
import { formatMonthLabel } from "@/lib/finance/format";
import type { CreateCategoryInput } from "@/lib/types/category";
import type { CreateExpenseInput } from "@/lib/types/expense";
import type {
  BudgetProgressApiItem,
  BudgetsApiResponse,
  CategoryApi,
  CategorySummaryApiItem,
  DashboardApiResponse,
  ExpenseApi,
  ReportsApiResponse,
} from "@/lib/types/finance-api";
import type { CategoryDistributionDatum, MonthlySpendingDatum, SpendingByCategoryDatum } from "@/lib/types/report";

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const MONGODB_OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

type ExpenseFilters = {
  search?: string;
  categoryId?: string;
  month?: string;
};

type MongoCategory = {
  _id: { toString: () => string };
  userId: string;
  name: string;
  slug: string;
  color: string | null;
  icon: string | null;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type MongoExpense = {
  _id: { toString: () => string };
  userId: string;
  categoryId: string;
  title: string;
  description: string | null;
  note: string | null;
  amountCents: number;
  currency: string;
  spentAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

type MongoMonthlyBudget = {
  _id: { toString: () => string };
  userId: string;
  month: string;
  categoryId: string | null;
  limitCents: number;
  createdAt: Date;
  updatedAt: Date;
};

function toMonthKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function toDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDayLabel(dayKey: string): string {
  const date = new Date(`${dayKey}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

function parseMonthRange(month?: string): { key: string; start: Date; end: Date } {
  const key = month && MONTH_REGEX.test(month) ? month : toMonthKey(new Date());
  const [year, monthPart] = key.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthPart - 1, 1));
  const end = new Date(Date.UTC(year, monthPart, 1));
  return { key, start, end };
}

function addMonthsUTC(date: Date, months: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isMongoObjectId(value: string): boolean {
  return MONGODB_OBJECT_ID_REGEX.test(value);
}

function toCategoryApi(category: MongoCategory): CategoryApi {
  return {
    id: category._id.toString(),
    userId: category.userId,
    name: category.name,
    slug: category.slug,
    color: category.color ?? null,
    icon: category.icon ?? null,
    isArchived: category.isArchived,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  };
}

function toExpenseApi(expense: MongoExpense, categoryMap: Map<string, CategoryApi>): ExpenseApi {
  return {
    id: expense._id.toString(),
    userId: expense.userId,
    categoryId: expense.categoryId,
    title: expense.title,
    description: expense.description ?? null,
    note: expense.note ?? null,
    amountCents: expense.amountCents,
    currency: expense.currency,
    spentAt: expense.spentAt.toISOString(),
    createdAt: expense.createdAt.toISOString(),
    updatedAt: expense.updatedAt.toISOString(),
    category: categoryMap.get(expense.categoryId) ?? null,
  };
}

function normalizeCategoryId(value?: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function toBudgetProgressItem(params: {
  budget: MongoMonthlyBudget;
  categoryName: string;
  color: string | null;
  spentCents: number;
}): BudgetProgressApiItem {
  const { budget, categoryName, color, spentCents } = params;
  const remainingCents = budget.limitCents - spentCents;
  const usagePercent = budget.limitCents > 0 ? (spentCents / budget.limitCents) * 100 : 0;

  return {
    id: budget._id.toString(),
    month: budget.month,
    categoryId: budget.categoryId,
    categoryName,
    color,
    limitCents: budget.limitCents,
    spentCents,
    remainingCents,
    usagePercent,
    isOverLimit: spentCents > budget.limitCents,
  };
}

async function getUserCategories(userId: string): Promise<CategoryApi[]> {
  const categories = await Category.find({ userId }).sort({ name: 1 }).lean<MongoCategory[]>();
  return categories.map(toCategoryApi);
}

export async function listCategoriesWithSummary(userId: string, month?: string): Promise<{
  currentMonth: string;
  categories: CategorySummaryApiItem[];
}> {
  await connectDB();

  const monthRange = parseMonthRange(month);
  const categories = await getUserCategories(userId);

  const expenses = await Expense.find({
    userId,
    spentAt: { $gte: monthRange.start, $lt: monthRange.end },
  })
    .select({ categoryId: 1, amountCents: 1 })
    .lean<Array<{ categoryId: string; amountCents: number }>>();

  const stats = new Map<string, { count: number; total: number }>();
  let monthTotal = 0;

  expenses.forEach((expense) => {
    monthTotal += expense.amountCents;
    const existing = stats.get(expense.categoryId) ?? { count: 0, total: 0 };
    existing.count += 1;
    existing.total += expense.amountCents;
    stats.set(expense.categoryId, existing);
  });

  const summary = categories.map((category) => {
    const metric = stats.get(category.id) ?? { count: 0, total: 0 };
    return {
      ...category,
      expensesCount: metric.count,
      totalAmountCents: metric.total,
      percentage: monthTotal > 0 ? (metric.total / monthTotal) * 100 : 0,
    };
  });

  summary.sort((a, b) => b.totalAmountCents - a.totalAmountCents);

  return {
    currentMonth: monthRange.key,
    categories: summary,
  };
}

export async function createCategoryForUser(userId: string, input: Omit<CreateCategoryInput, "userId">): Promise<CategoryApi> {
  await connectDB();

  const created = await Category.create({
    userId,
    name: input.name,
    slug: input.slug,
    color: input.color ?? null,
    icon: input.icon ?? null,
  });

  const lean = created.toObject() as unknown as MongoCategory;
  return toCategoryApi(lean);
}

export async function listExpensesForUser(
  userId: string,
  filters: ExpenseFilters
): Promise<{
  expenses: ExpenseApi[];
  categories: CategoryApi[];
  availableMonths: string[];
  totalAmountCents: number;
}> {
  await connectDB();

  const categories = await getUserCategories(userId);
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const monthRange = filters.month && MONTH_REGEX.test(filters.month) ? parseMonthRange(filters.month) : null;

  const query: Record<string, unknown> = { userId };

  if (filters.categoryId && filters.categoryId !== "all") {
    query.categoryId = filters.categoryId;
  }

  if (monthRange) {
    query.spentAt = { $gte: monthRange.start, $lt: monthRange.end };
  }

  const search = filters.search?.trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [{ title: regex }, { description: regex }];
  }

  const expenses = await Expense.find(query).sort({ spentAt: -1 }).lean<MongoExpense[]>();
  const totalAmountCents = expenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  const monthKeys = await Expense.aggregate<{ _id: string }>([
    { $match: { userId } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m", date: "$spentAt", timezone: "UTC" },
        },
      },
    },
    { $sort: { _id: -1 } },
  ]);

  return {
    expenses: expenses.map((expense) => toExpenseApi(expense, categoryMap)),
    categories,
    availableMonths: monthKeys.map((monthItem) => monthItem._id),
    totalAmountCents,
  };
}

export async function createExpenseForUser(
  userId: string,
  input: Omit<CreateExpenseInput, "userId">
): Promise<ExpenseApi> {
  await connectDB();

  if (!isMongoObjectId(input.categoryId)) {
    throw new Error("INVALID_CATEGORY_ID");
  }

  const category = await Category.findOne({ _id: input.categoryId, userId }).lean<MongoCategory | null>();
  if (!category) {
    throw new Error("CATEGORY_NOT_FOUND");
  }

  const spentAt = input.spentAt ? new Date(input.spentAt) : new Date();
  if (Number.isNaN(spentAt.getTime())) {
    throw new Error("INVALID_SPENT_AT");
  }

  const amountCents = Math.round(input.amountCents);
  if (!Number.isFinite(amountCents) || amountCents <= 0) {
    throw new Error("INVALID_AMOUNT");
  }

  const created = await Expense.create({
    userId,
    categoryId: input.categoryId,
    title: input.title.trim(),
    description: input.description ?? null,
    note: input.note ?? null,
    amountCents,
    currency: (input.currency ?? "USD").toUpperCase(),
    spentAt,
  });

  const lean = created.toObject() as unknown as MongoExpense;
  const categoryApi = toCategoryApi(category);
  const categoryMap = new Map([[categoryApi.id, categoryApi]]);

  return toExpenseApi(lean, categoryMap);
}

export async function deleteExpenseForUser(userId: string, expenseId: string): Promise<boolean> {
  await connectDB();

  if (!isMongoObjectId(expenseId)) {
    throw new Error("INVALID_EXPENSE_ID");
  }

  const deleted = await Expense.findOneAndDelete({ _id: expenseId, userId }).lean<MongoExpense | null>();
  return Boolean(deleted);
}

export async function listBudgetsForUser(userId: string, month?: string): Promise<BudgetsApiResponse> {
  await connectDB();

  const monthRange = parseMonthRange(month);
  const [categories, budgets, monthExpenses] = await Promise.all([
    getUserCategories(userId),
    MonthlyBudget.find({ userId, month: monthRange.key }).lean<MongoMonthlyBudget[]>(),
    Expense.find({
      userId,
      spentAt: { $gte: monthRange.start, $lt: monthRange.end },
    })
      .select({ categoryId: 1, amountCents: 1 })
      .lean<Array<{ categoryId: string; amountCents: number }>>(),
  ]);

  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const spentByCategory = new Map<string, number>();
  let totalSpentCents = 0;

  monthExpenses.forEach((expense) => {
    totalSpentCents += expense.amountCents;
    const current = spentByCategory.get(expense.categoryId) ?? 0;
    spentByCategory.set(expense.categoryId, current + expense.amountCents);
  });

  const byCategory = budgets
    .filter((budget) => budget.categoryId !== null)
    .map((budget) => {
      const categoryId = budget.categoryId as string;
      const category = categoryById.get(categoryId);

      return toBudgetProgressItem({
        budget,
        categoryName: category?.name ?? "Archived category",
        color: category?.color ?? null,
        spentCents: spentByCategory.get(categoryId) ?? 0,
      });
    })
    .sort((a, b) => b.usagePercent - a.usagePercent);

  const overallBudget = budgets.find((budget) => budget.categoryId === null);

  return {
    currentMonth: monthRange.key,
    overall: overallBudget
      ? toBudgetProgressItem({
          budget: overallBudget,
          categoryName: "Overall Budget",
          color: null,
          spentCents: totalSpentCents,
        })
      : null,
    byCategory,
    categories,
  };
}

export async function upsertMonthlyBudgetForUser(
  userId: string,
  input: {
    month?: string;
    categoryId?: string | null;
    limitCents: number;
  }
): Promise<BudgetProgressApiItem> {
  await connectDB();

  const monthRange = parseMonthRange(input.month);
  const categoryId = normalizeCategoryId(input.categoryId);
  const limitCents = Math.round(input.limitCents);

  if (!Number.isFinite(limitCents) || limitCents <= 0) {
    throw new Error("INVALID_LIMIT");
  }

  let categoryName = "Overall Budget";
  let color: string | null = null;

  if (categoryId) {
    if (!isMongoObjectId(categoryId)) {
      throw new Error("INVALID_CATEGORY_ID");
    }

    const category = await Category.findOne({ _id: categoryId, userId }).lean<MongoCategory | null>();
    if (!category) {
      throw new Error("CATEGORY_NOT_FOUND");
    }
    categoryName = category.name;
    color = category.color ?? null;
  }

  const budget = await MonthlyBudget.findOneAndUpdate(
    { userId, month: monthRange.key, categoryId },
    {
      $set: { limitCents },
      $setOnInsert: { userId, month: monthRange.key, categoryId },
    },
    { upsert: true, new: true }
  ).lean<MongoMonthlyBudget | null>();

  if (!budget) {
    throw new Error("BUDGET_WRITE_FAILED");
  }

  const matchQuery: Record<string, unknown> = {
    userId,
    spentAt: { $gte: monthRange.start, $lt: monthRange.end },
  };

  if (categoryId) {
    matchQuery.categoryId = categoryId;
  }

  const spentResult = await Expense.aggregate<{ total: number }>([
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        total: { $sum: "$amountCents" },
      },
    },
  ]);

  return toBudgetProgressItem({
    budget,
    categoryName,
    color,
    spentCents: spentResult[0]?.total ?? 0,
  });
}

export async function deleteMonthlyBudgetForUser(
  userId: string,
  input: { month?: string; categoryId?: string | null }
): Promise<boolean> {
  await connectDB();

  const monthRange = parseMonthRange(input.month);
  const categoryId = normalizeCategoryId(input.categoryId);

  const deleted = await MonthlyBudget.findOneAndDelete({
    userId,
    month: monthRange.key,
    categoryId,
  }).lean<MongoMonthlyBudget | null>();

  return Boolean(deleted);
}

export async function getReportsForUser(
  userId: string,
  options?: { month?: string; months?: number }
): Promise<ReportsApiResponse> {
  await connectDB();

  const monthRange = parseMonthRange(options?.month);
  const chartMonths = Math.min(24, Math.max(3, options?.months ?? 6));

  const categories = await getUserCategories(userId);
  const monthExpenses = await Expense.find({
    userId,
    spentAt: { $gte: monthRange.start, $lt: monthRange.end },
  }).lean<MongoExpense[]>();

  const totalThisMonthCents = monthExpenses.reduce((sum, expense) => sum + expense.amountCents, 0);
  const thisMonthCount = monthExpenses.length;

  const grouped = new Map<string, { total: number; count: number }>();
  monthExpenses.forEach((expense) => {
    const existing = grouped.get(expense.categoryId) ?? { total: 0, count: 0 };
    existing.total += expense.amountCents;
    existing.count += 1;
    grouped.set(expense.categoryId, existing);
  });

  const spendingByCategory: SpendingByCategoryDatum[] = categories
    .map((category) => {
      const stats = grouped.get(category.id) ?? { total: 0, count: 0 };
      return {
        categoryId: category.id,
        categoryName: category.name,
        color: category.color ?? "#334155",
        expensesCount: stats.count,
        totalAmountCents: stats.total,
        percentage: totalThisMonthCents > 0 ? (stats.total / totalThisMonthCents) * 100 : 0,
      };
    })
    .sort((a, b) => b.totalAmountCents - a.totalAmountCents);

  const categoryDistribution: CategoryDistributionDatum[] = spendingByCategory
    .filter((item) => item.totalAmountCents > 0)
    .map((item) => ({
      name: item.categoryName,
      value: item.totalAmountCents / 100,
      color: item.color,
    }));

  const monthStart = addMonthsUTC(monthRange.start, -(chartMonths - 1));
  const monthEnd = addMonthsUTC(monthRange.start, 1);

  const monthlyTotals = await Expense.aggregate<{ _id: string; total: number }>([
    {
      $match: {
        userId,
        spentAt: { $gte: monthStart, $lt: monthEnd },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m", date: "$spentAt", timezone: "UTC" },
        },
        total: { $sum: "$amountCents" },
      },
    },
  ]);

  const totalsByMonth = new Map(monthlyTotals.map((item) => [item._id, item.total]));

  const keys: string[] = [];
  for (let offset = chartMonths - 1; offset >= 0; offset -= 1) {
    keys.push(toMonthKey(addMonthsUTC(monthRange.start, -offset)));
  }

  const monthlyTrend: MonthlySpendingDatum[] = keys.map((key) => ({
    month: formatMonthLabel(key),
    totalAmountCents: totalsByMonth.get(key) ?? 0,
  }));

  const previousMonthKey = toMonthKey(addMonthsUTC(monthRange.start, -1));
  const totalLastMonthCents = totalsByMonth.get(previousMonthKey) ?? 0;

  const monthlyChangePercent =
    totalLastMonthCents === 0
      ? totalThisMonthCents > 0
        ? 100
        : 0
      : ((totalThisMonthCents - totalLastMonthCents) / totalLastMonthCents) * 100;

  const topCategory = spendingByCategory[0];

  return {
    currentMonth: monthRange.key,
    spendingByCategory,
    monthlyTrend,
    categoryDistribution,
    insights: {
      totalThisMonthCents,
      totalLastMonthCents,
      monthlyChangePercent,
      averageExpenseCents: thisMonthCount > 0 ? Math.round(totalThisMonthCents / thisMonthCount) : 0,
      topCategoryName: topCategory?.categoryName ?? "-",
      topCategorySpendCents: topCategory?.totalAmountCents ?? 0,
      expensesCount: thisMonthCount,
    },
  };
}

export async function getDashboardForUser(userId: string): Promise<DashboardApiResponse> {
  await connectDB();

  const now = new Date();
  const monthRange = parseMonthRange();

  const categories = await getUserCategories(userId);

  const monthExpenses = await Expense.find({
    userId,
    spentAt: { $gte: monthRange.start, $lt: monthRange.end },
  })
    .select({ categoryId: 1, amountCents: 1 })
    .lean<Array<{ categoryId: string; amountCents: number }>>();

  const totalThisMonthCents = monthExpenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  const previousMonthKey = toMonthKey(addMonthsUTC(monthRange.start, -1));
  const previousMonthRange = parseMonthRange(previousMonthKey);
  const previousMonthTotal = await Expense.aggregate<{ total: number }>([
    {
      $match: {
        userId,
        spentAt: { $gte: previousMonthRange.start, $lt: previousMonthRange.end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amountCents" },
      },
    },
  ]);
  const totalLastMonthCents = previousMonthTotal[0]?.total ?? 0;

  const monthlyChangePercent =
    totalLastMonthCents === 0
      ? totalThisMonthCents > 0
        ? 100
        : 0
      : ((totalThisMonthCents - totalLastMonthCents) / totalLastMonthCents) * 100;

  const groupedByCategory = new Map<string, number>();
  monthExpenses.forEach((expense) => {
    const current = groupedByCategory.get(expense.categoryId) ?? 0;
    groupedByCategory.set(expense.categoryId, current + expense.amountCents);
  });

  const topCategories = categories
    .map((category) => {
      const total = groupedByCategory.get(category.id) ?? 0;
      return {
        categoryId: category.id,
        categoryName: category.name,
        color: category.color ?? "#334155",
        totalAmountCents: total,
        percentage: totalThisMonthCents > 0 ? (total / totalThisMonthCents) * 100 : 0,
      };
    })
    .filter((item) => item.totalAmountCents > 0)
    .sort((a, b) => b.totalAmountCents - a.totalAmountCents)
    .slice(0, 3);

  const dayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 14));

  const dailyTotals = await Expense.aggregate<{ _id: string; total: number }>([
    {
      $match: {
        userId,
        spentAt: { $gte: dayStart, $lt: dayEnd },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$spentAt", timezone: "UTC" },
        },
        total: { $sum: "$amountCents" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const totalsByDay = new Map(dailyTotals.map((item) => [item._id, item.total]));
  const dailySpending = Array.from({ length: 15 }, (_, index) => {
    const date = new Date(Date.UTC(dayStart.getUTCFullYear(), dayStart.getUTCMonth(), dayStart.getUTCDate() + index));
    const key = toDayKey(date);

    return {
      date: formatDayLabel(key),
      amountCents: totalsByDay.get(key) ?? 0,
    };
  });

  const budgets = await listBudgetsForUser(userId, monthRange.key);
  const overLimitCategories = budgets.byCategory
    .filter((budget) => budget.isOverLimit)
    .sort((a, b) => b.usagePercent - a.usagePercent)
    .slice(0, 3);

  return {
    currentMonth: monthRange.key,
    totalThisMonthCents,
    totalLastMonthCents,
    monthlyChangePercent,
    expensesCountThisMonth: monthExpenses.length,
    topCategories,
    dailySpending,
    overallBudget: budgets.overall,
    overLimitCategories,
  };
}
