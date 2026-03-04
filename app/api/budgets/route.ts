import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/auth";
import {
  deleteMonthlyBudgetForUser,
  listBudgetsForUser,
  upsertMonthlyBudgetForUser,
} from "@/lib/server/finance-service";
import {
  getValidationErrorMessage,
  monthKeySchema,
  objectIdSchema,
} from "@/lib/server/request-validation";

export const dynamic = "force-dynamic";

const budgetsQuerySchema = z.object({
  month: monthKeySchema.optional(),
});

const budgetBodyCategoryIdSchema = z.union([objectIdSchema, z.null()]).optional();

const upsertBudgetBodySchema = z.object({
  month: monthKeySchema.optional(),
  categoryId: budgetBodyCategoryIdSchema,
  limitCents: z
    .coerce
    .number()
    .finite("Limit must be a valid number")
    .int("Limit must be an integer value in cents")
    .positive("Limit must be greater than zero")
    .max(1_000_000_000, "Limit is too large"),
});

const deleteBudgetBodySchema = z.object({
  month: monthKeySchema.optional(),
  categoryId: budgetBodyCategoryIdSchema,
});

function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(request: Request) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return unauthorizedResponse();
  }

  const parsedQuery = budgetsQuerySchema.safeParse({
    month: new URL(request.url).searchParams.get("month") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedQuery.error) },
      { status: 400 }
    );
  }

  try {
    const data = await listBudgetsForUser(userId, parsedQuery.data.month);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to load budgets" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return unauthorizedResponse();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsedBody = upsertBudgetBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedBody.error) },
      { status: 400 }
    );
  }

  try {
    const payload = parsedBody.data;
    const budget = await upsertMonthlyBudgetForUser(userId, {
      month: payload.month,
      categoryId: payload.categoryId ?? null,
      limitCents: payload.limitCents,
    });

    return NextResponse.json({ budget });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_CATEGORY_ID") {
        return NextResponse.json({ error: "Invalid category id" }, { status: 400 });
      }
      if (error.message === "INVALID_LIMIT") {
        return NextResponse.json({ error: "Limit must be greater than zero" }, { status: 400 });
      }
      if (error.message === "CATEGORY_NOT_FOUND") {
        return NextResponse.json({ error: "Category not found" }, { status: 404 });
      }
    }

    return NextResponse.json({ error: "Failed to save budget" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return unauthorizedResponse();
  }

  let body: unknown = {};

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsedBody = deleteBudgetBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedBody.error) },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteMonthlyBudgetForUser(userId, {
      month: parsedBody.data.month,
      categoryId: parsedBody.data.categoryId ?? null,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete budget" }, { status: 500 });
  }
}
