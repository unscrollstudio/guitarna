import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const handleI18n = createMiddleware(routing);

export function proxy(request: NextRequest) {
  return handleI18n(request);
}

export const config = {
  // Skip API routes, Next internals, metadata files and anything with a file extension
  matcher: ["/((?!api|_next|_vercel|icon|apple-icon|opengraph-image|sitemap|robots|.*\\..*).*)"],
};
