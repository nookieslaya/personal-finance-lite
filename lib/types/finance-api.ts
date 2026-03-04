import type { CategoryEntity } from "@/lib/types/category";
import type { ExpenseEntity } from "@/lib/types/expense";
import type {
  CategoryDistributionDatum,
  MonthlySpendingDatum,
  SpendingByCategoryDatum,
  SpendingInsights,
} from "@/lib/types/report";

export type CategoryApi = Omit<CategoryEntity, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type ExpenseApi = Omit<ExpenseEntity, "spentAt" | "createdAt" | "updatedAt"> & {
  spentAt: string;
  createdAt: string;
  updatedAt: string;
  category: CategoryApi | null;
};

export type CategorySummaryApiItem = CategoryApi & {
  expensesCount: number;
  totalAmountCents: number;
  percentage: number;
};

export interface CategoriesApiResponse {
  currentMonth: string;
  categories: CategorySummaryApiItem[];
}

export interface ExpensesApiResponse {
  expenses: ExpenseApi[];
  categories: CategoryApi[];
  availableMonths: string[];
  totalAmountCents: number;
}

export interface ReportsApiResponse {
  currentMonth: string;
  spendingByCategory: SpendingByCategoryDatum[];
  monthlyTrend: MonthlySpendingDatum[];
  categoryDistribution: CategoryDistributionDatum[];
  insights: SpendingInsights;
}

export interface BudgetProgressApiItem {
  id: string;
  month: string;
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  limitCents: number;
  spentCents: number;
  remainingCents: number;
  usagePercent: number;
  isOverLimit: boolean;
}

export interface BudgetsApiResponse {
  currentMonth: string;
  overall: BudgetProgressApiItem | null;
  byCategory: BudgetProgressApiItem[];
  categories: CategoryApi[];
}

export interface DashboardTopCategoryApiItem {
  categoryId: string;
  categoryName: string;
  color: string;
  totalAmountCents: number;
  percentage: number;
}

export interface DashboardDailySpendingApiItem {
  date: string;
  amountCents: number;
}

export interface DashboardApiResponse {
  currentMonth: string;
  totalThisMonthCents: number;
  totalLastMonthCents: number;
  monthlyChangePercent: number;
  expensesCountThisMonth: number;
  topCategories: DashboardTopCategoryApiItem[];
  dailySpending: DashboardDailySpendingApiItem[];
  overallBudget: BudgetProgressApiItem | null;
  overLimitCategories: BudgetProgressApiItem[];
}
