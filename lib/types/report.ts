export interface SpendingByCategoryDatum {
  categoryId: string;
  categoryName: string;
  color: string;
  expensesCount: number;
  totalAmountCents: number;
  percentage: number;
}

export interface MonthlySpendingDatum {
  month: string;
  totalAmountCents: number;
}

export interface CategoryDistributionDatum {
  name: string;
  value: number;
  color: string;
}

export interface SpendingInsights {
  totalThisMonthCents: number;
  totalLastMonthCents: number;
  monthlyChangePercent: number;
  averageExpenseCents: number;
  topCategoryName: string;
  topCategorySpendCents: number;
  expensesCount: number;
}
