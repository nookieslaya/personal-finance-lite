export interface ExpenseBase {
  userId: string;
  categoryId: string;
  title: string;
  description: string | null;
  note: string | null;
  amountCents: number;
  currency: string;
  spentAt: Date;
}

export interface ExpenseEntity extends ExpenseBase {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExpenseInput {
  userId: string;
  categoryId: string;
  title: string;
  amountCents: number;
  spentAt?: Date | string;
  currency?: string;
  description?: string | null;
  note?: string | null;
}

export interface UpdateExpenseInput {
  categoryId?: string;
  title?: string;
  amountCents?: number;
  spentAt?: Date | string;
  currency?: string;
  description?: string | null;
  note?: string | null;
}
