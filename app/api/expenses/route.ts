import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/auth";
import { createExpenseForUser, listExpensesForUser } from "@/lib/server/finance-service";
import {
  currencyCodeSchema,
  getValidationErrorMessage,
  monthKeySchema,
  objectIdSchema,
} from "@/lib/server/request-validation";

export const dynamic = "force-dynamic";

const expensesQuerySchema = z.object({
  search: z.string().trim().max(120, "Search term is too long").optional(),
  categoryId: z.union([z.literal("all"), objectIdSchema]).optional(),
  month: z.union([z.literal("all"), monthKeySchema]).optional(),
});

const createExpenseBodySchema = z.object({
  categoryId: objectIdSchema,
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title cannot be longer than 120 characters"),
  amountCents: z
    .coerce
    .number()
    .finite("Amount must be a valid number")
    .int("Amount must be an integer value in cents")
    .positive("Amount must be greater than zero")
    .max(1_000_000_000, "Amount is too large"),
  currency: currencyCodeSchema.optional(),
  spentAt: z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(new Date(value).getTime()), "Invalid spentAt date")
    .optional(),
  description: z
    .string()
    .trim()
    .max(400, "Description cannot be longer than 400 characters")
    .nullable()
    .optional(),
  note: z
    .string()
    .trim()
    .max(2000, "Note cannot be longer than 2000 characters")
    .nullable()
    .optional(),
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

  const parsedQuery = expensesQuerySchema.safeParse({
    search: new URL(request.url).searchParams.get("search") ?? undefined,
    categoryId: new URL(request.url).searchParams.get("categoryId") ?? undefined,
    month: new URL(request.url).searchParams.get("month") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedQuery.error) },
      { status: 400 }
    );
  }

  try {
    const query = parsedQuery.data;
    const data = await listExpensesForUser(userId, {
      search: query.search && query.search.length > 0 ? query.search : undefined,
      categoryId: query.categoryId,
      month: query.month,
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to load expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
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

  const parsedBody = createExpenseBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedBody.error) },
      { status: 400 }
    );
  }

  try {
    const payload = parsedBody.data;
    const expense = await createExpenseForUser(userId, {
      categoryId: payload.categoryId,
      title: payload.title,
      amountCents: payload.amountCents,
      currency: payload.currency,
      spentAt: payload.spentAt,
      description: payload.description ?? null,
      note: payload.note ?? null,
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_CATEGORY_ID") {
        return NextResponse.json({ error: "Invalid category id" }, { status: 400 });
      }
      if (error.message === "CATEGORY_NOT_FOUND") {
        return NextResponse.json({ error: "Category not found" }, { status: 404 });
      }
      if (error.message === "INVALID_AMOUNT" || error.message === "INVALID_SPENT_AT") {
        return NextResponse.json({ error: "Invalid expense payload" }, { status: 400 });
      }
    }

    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
