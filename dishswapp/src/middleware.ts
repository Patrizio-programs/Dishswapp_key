import { clerkMiddleware } from "@clerk/astro/server";

declare global {
  namespace App {
    interface Locals {
      isApp: boolean;
    }
  }
}

// ---- Mobile-site redirect ---------------------------------------------------
//
// Phone browsers are redirected to the /mobile/... mirror of the page they
// asked for. The desktop URLs stay untouched for everything that must keep
// serving them:
//   * crawlers and link-preview agents — the desktop pages are the canonical,
//     indexable URLs (mobile pages are noindex with a desktop canonical, set
//     in MobileLayout since Phase 1), so they must never be redirected;
//   * /api, /keystatic and /admin — endpoints and tooling, not pages;
//   * file-like paths (images, scripts, stylesheets, manifests, favicons);
//   * desktop routes that have no /mobile counterpart.
//
// The redirect is a temporary 302 on GET/HEAD only, with Vary: User-Agent so
// caches don't serve one device's variant to the other.

const MOBILE_UA_PATTERN =
  /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od|ad)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i;

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|scan|preview|monitor|lighthouse|headless|curl|wget|libwww|python|java\/|okhttp|axios|node-fetch|postman|insomnia|facebookexternalhit|twitterbot|linkedinbot|pinterest|whatsapp|telegram|slack|discord|mediapartners|adsbot/i;

// Desktop routes that have a /mobile counterpart (the home page is handled
// separately because its prefix is "/").
const MOBILE_ROUTE_PREFIXES = [
  "/about",
  "/recipes",
  "/submit-recipe",
  "/cookbook",
  "/dashboard",
  "/login",
  "/donate",
  "/cuisine",
  "/posts",
  "/recipe-submitted",
];

// Never redirected: APIs, Keystatic admin and the admin pages.
const EXCLUDED_PREFIXES = ["/api", "/keystatic", "/admin"];

const startsWithAny = (pathname: string, prefixes: string[]) =>
  prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

export const onRequest = clerkMiddleware((_auth, context, next) => {
  const userAgent = context.request.headers.get("user-agent") ?? "";

  const isApp = /;\s*wv\)/.test(userAgent);

  context.locals.isApp = isApp;

  // ---- Phone visitors get the mobile site ---------------------------------
  const requestUrl = new URL(context.request.url);
  const { pathname, search } = requestUrl;
  const method = context.request.method.toUpperCase();

  const alreadyMobile =
    pathname === "/mobile" || pathname.startsWith("/mobile/");
  const looksLikeFile = /\.[a-z0-9]+$/i.test(pathname);
  const hasMobilePage =
    pathname === "/" || startsWithAny(pathname, MOBILE_ROUTE_PREFIXES);

  if (
    (method === "GET" || method === "HEAD") &&
    !alreadyMobile &&
    !startsWithAny(pathname, EXCLUDED_PREFIXES) &&
    !looksLikeFile &&
    hasMobilePage &&
    !BOT_UA_PATTERN.test(userAgent) &&
    MOBILE_UA_PATTERN.test(userAgent)
  ) {
    const mobilePath = pathname === "/" ? "/mobile/" : `/mobile${pathname}`;
    const mobileUrl = new URL(`${mobilePath}${search}`, requestUrl);

    const redirect = Response.redirect(mobileUrl.href, 302);
    redirect.headers.set("Vary", "User-Agent");
    return redirect;
  }

  return next();
});
