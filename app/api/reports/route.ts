import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/auth";
import { getReportsForUser } from "@/lib/server/finance-service";
import {
  getValidationErrorMessage,
  monthKeySchema,
} from "@/lib/server/request-validation";

export const dynamic = "force-dynamic";

const reportsQuerySchema = z.object({
  month: monthKeySchema.optional(),
  months: z.coerce.number().int().min(3).max(24).optional(),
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

  const parsedQuery = reportsQuerySchema.safeParse({
    month: new URL(request.url).searchParams.get("month") ?? undefined,
    months: new URL(request.url).searchParams.get("months") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: getValidationErrorMessage(parsedQuery.error) },
      { status: 400 }
    );
  }

  try {
    const data = await getReportsForUser(userId, {
      month: parsedQuery.data.month,
      months: parsedQuery.data.months,
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to load reports" }, { status: 500 });
  }
}
