import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = new Set(["/sign-in", "/sign-up"]);
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

function hasSessionCookie(request: NextRequest): boolean {
  const cookieNames = request.cookies.getAll().map((cookie) => cookie.name);

  return SESSION_COOKIE_NAMES.some((baseName) =>
    cookieNames.some(
      (cookieName) =>
        cookieName === baseName || cookieName.startsWith(`${baseName}.`),
    ),
  );
}

async function hasVerifiedSession(request: NextRequest): Promise<boolean> {
  if (!hasSessionCookie(request)) {
    return false;
  }

  try {
    const sessionResponse = await fetch(new URL("/api/auth/get-session", request.url), {
      method: "GET",
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    if (!sessionResponse.ok) {
      return false;
    }

    const payload = (await sessionResponse.json()) as
      | { user?: { id?: string | null } | null }
      | null;

    return Boolean(payload?.user?.id);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAuthenticated = await hasVerifiedSession(request);
  const isPublicRoute = PUBLIC_ROUTES.has(pathname);

  if (!isAuthenticated && !isPublicRoute) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("from", `${pathname}${search}`);
    return NextResponse.redirect(signInUrl);
  }

  if (isAuthenticated && isPublicRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
