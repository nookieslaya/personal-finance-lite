import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/auth";
import { deleteExpenseForUser } from "@/lib/server/finance-service";
import { getValidationErrorMessage, objectIdSchema } from "@/lib/server/request-validation";

export const dynamic = "force-dynamic";

const deleteExpenseParamsSchema = z.object({
  id: objectIdSchema,
});

function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return unauthorizedResponse();
  }

  const parsedParams = deleteExpenseParamsSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedParams.error) },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteExpenseForUser(userId, parsedParams.data.id);

    if (!deleted) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_EXPENSE_ID") {
      return NextResponse.json({ error: "Invalid expense id" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
