import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

function parseHost(value: string | undefined): string | undefined {
  const trimmed = value?.trim();

  if (!trimmed) {
    return undefined;
  }

  try {
    const withProtocol = trimmed.includes("://")
      ? trimmed
      : `https://${trimmed}`;
    return new URL(withProtocol).host;
  } catch {
    return undefined;
  }
}

function toPreviewHostPattern(host: string | undefined): string | undefined {
  if (!host?.endsWith(".vercel.app")) {
    return undefined;
  }

  const projectSlug = host.replace(/\.vercel\.app$/, "");
  return projectSlug ? `${projectSlug}-*.vercel.app` : undefined;
}

function toOrigin(host: string): string {
  const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  return `${isLocal ? "http" : "https"}://${host}`;
}

const MONGODB_URI = process.env.MONGODB_URI?.trim();
const BETTER_AUTH_SECRET = process.env.BETTER_AUTH_SECRET?.trim();

if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI environment variable");
}

if (!BETTER_AUTH_SECRET) {
  throw new Error("Missing BETTER_AUTH_SECRET environment variable");
}

const configuredHost = parseHost(process.env.BETTER_AUTH_URL);
const deploymentHost = parseHost(process.env.VERCEL_URL);
const productionHost = parseHost(process.env.VERCEL_PROJECT_PRODUCTION_URL);
const previewHostPattern = toPreviewHostPattern(productionHost);

const allowedHosts = Array.from(
  new Set(
    [
      "localhost:3000",
      "127.0.0.1:3000",
      configuredHost,
      deploymentHost,
      productionHost,
      previewHostPattern,
    ].filter((host): host is string => Boolean(host)),
  ),
);

const fallbackBaseURL =
  configuredHost || productionHost || deploymentHost || "localhost:3000";

const client = new MongoClient(MONGODB_URI);
const db = client.db();

export const auth = betterAuth({
  secret: BETTER_AUTH_SECRET,
  baseURL: {
    allowedHosts,
    fallback: toOrigin(fallbackBaseURL),
  },
  trustedOrigins: [
    toOrigin("localhost:3000"),
    toOrigin("127.0.0.1:3000"),
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim(),
  ].filter((origin): origin is string => Boolean(origin)),
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
});

export async function getSession() {
  const result = await auth.api.getSession({
    headers: await headers(),
  });
  return result;
}

export async function signOut() {
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (result.success) {
    redirect("/sign-in");
  }
}
