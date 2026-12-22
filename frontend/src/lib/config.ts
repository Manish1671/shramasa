export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** Public storefront origin, used for canonical links, sitemap and sharing. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production"
    ? "https://shramasa.in"
    : "http://localhost:3000")
).replace(/\/$/, "");

export const AUTH_COOKIE_NAME = "shramasa_access_token";
