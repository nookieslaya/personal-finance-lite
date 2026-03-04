import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/auth";
import { isCategoryIconKey } from "@/lib/finance/category-icons";
import { createCategoryForUser, listCategoriesWithSummary } from "@/lib/server/finance-service";
import {
  getValidationErrorMessage,
  hexColorSchema,
  monthKeySchema,
} from "@/lib/server/request-validation";

export const dynamic = "force-dynamic";

const categoriesQuerySchema = z.object({
  month: monthKeySchema.optional(),
});

const createCategoryBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(80, "Name cannot be longer than 80 characters"),
    slug: z.string().trim().max(80, "Slug cannot be longer than 80 characters").optional(),
    color: hexColorSchema.nullable().optional(),
    icon: z.string().trim().max(60, "Icon value is too long").nullable().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.icon && !isCategoryIconKey(value.icon)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["icon"],
        message: "Invalid icon value",
      });
    }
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

  const parsedQuery = categoriesQuerySchema.safeParse({
    month: new URL(request.url).searchParams.get("month") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedQuery.error) },
      { status: 400 }
    );
  }

  try {
    const data = await listCategoriesWithSummary(userId, parsedQuery.data.month);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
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

  const parsedBody = createCategoryBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedBody.error) },
      { status: 400 }
    );
  }

  try {
    const slugValue = parsedBody.data.slug?.trim();
    const iconValue = parsedBody.data.icon?.trim();
    const category = await createCategoryForUser(userId, {
      name: parsedBody.data.name,
      slug: slugValue && slugValue.length > 0 ? slugValue : undefined,
      color: parsedBody.data.color ?? null,
      icon: iconValue && iconValue.length > 0 ? iconValue : null,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return NextResponse.json({ error: "Category with this slug already exists" }, { status: 409 });
    }

    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
