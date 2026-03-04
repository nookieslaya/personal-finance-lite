export interface MonthlyBudgetBase {
  userId: string;
  month: string;
  categoryId: string | null;
  limitCents: number;
}

export interface MonthlyBudgetEntity extends MonthlyBudgetBase {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMonthlyBudgetInput {
  userId: string;
  month: string;
  categoryId?: string | null;
  limitCents: number;
}

export interface UpdateMonthlyBudgetInput {
  limitCents?: number;
  categoryId?: string | null;
}
