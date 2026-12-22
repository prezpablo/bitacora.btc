import { createRootRoute, HeadContent, Outlet, Scripts, useRouterState } from "@tanstack/react-router";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AppQueryProvider } from "@/lib/query";
import { jsonLd, OG_IMAGE_PATH, PUBLIC_ORIGIN, hreflangHref, pageCanonical, pagePath, pageSeo, robotsFor } from "@/lib/seo";
import { langFromLocation, langFromQuery, pickLang, langIsExplicit, retainLangSearch, type AppLang } from "@/lib/locale";
import { SsrLangProvider } from "@/lib/ssr-lang";
import { deskSectorBootScript } from "@/domain/nav";
import { cspNonce } from "@/lib/csp-nonce";
import { getRequestLang } from "@/infrastructure/request-lang";
import appCss from "../styles.css?url";

const APP_NAME = "Bitácora.btc";
const ORIGIN = PUBLIC_ORIGIN;

function headFor(path: string, lang: AppLang, explicitLang: boolean) {
  const seo = pageSeo(path, lang);
  const canonical = pageCanonical(ORIGIN, path, lang, explicitLang);
  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: seo.title },
      { name: "description", content: seo.description },
      { name: "keywords", content: seo.keywords },
      { name: "author", content: "Consciencia Bitcoin" },
      { name: "google-site-verification", content: "w4NkiP98t6wqRqMRrpXgVAY4Q3n82dCclvOV4AVw9uc" },
      { name: "robots", content: robotsFor(path) },
      { name: "theme-color", content: "#f7931a" },
      { name: "geo.region", content: "UY-CO" },
      { name: "geo.placename", content: "Colonia del Sacramento, Uruguay" },
      { name: "geo.position", content: "-34.4717;-57.8443" },
      { name: "ICBM", content: "-34.4717, -57.8443" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:title", content: seo.title },
      { property: "og:description", content: seo.description },
      { property: "og:url", content: canonical },
      { property: "og:image", content: `${ORIGIN}${OG_IMAGE_PATH}` },
      { property: "og:image:alt", content: seo.title },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:locale", content: seo.ogLocale },
      { property: "og:locale:alternate", content: "en_US" },
      { property: "og:locale:alternate", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: seo.title },
      { name: "twitter:description", content: seo.description },
      { name: "twitter:image", content: `${ORIGIN}${OG_IMAGE_PATH}` },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icon-180.png" },
      { rel: "canonical", href: canonical },
      { rel: "author", href: "/humans.txt" },
      { rel: "sitemap", type: "application/xml", href: `${ORIGIN}/sitemap.xml` },
      { rel: "alternate", href: hreflangHref(ORIGIN, path, "es"), hrefLang: "es" },
      { rel: "alternate", href: hreflangHref(ORIGIN, path, "pt"), hrefLang: "pt" },
      { rel: "alternate", href: hreflangHref(ORIGIN, path, "en"), hrefLang: "en" },
      { rel: "alternate", href: hreflangHref(ORIGIN, path, "x-default"), hrefLang: "x-default" },
    ],
  };
}

function loadLocation(
  location: { pathname?: string; search?: unknown; searchStr?: string; href?: string; url?: string },
  requestUrl = "",
) {
  const lang = pickLang(location.search, location.searchStr, location.href, location.url, requestUrl);
  const path = pagePath(location.pathname || "/");
  const explicitLang = langIsExplicit(location.search, location.searchStr, location.href, location.url, requestUrl);
  return { lang, path, explicitLang };
}

export const Route = createRootRoute({
  validateSearch: retainLangSearch,
  loader: async ({ location }) => {
    let requestUrl = "";
    if (typeof document === "undefined") {
      try {
        const fromReq = await getRequestLang();
        if (fromReq) requestUrl = `?lang=${fromReq}`;
      } catch {
        requestUrl = "";
      }
    }
    return loadLocation(location, requestUrl);
  },
  head: (ctx: { loaderData?: { lang?: AppLang; path?: string; explicitLang?: boolean } }) =>
    headFor(ctx.loaderData?.path ?? "/", ctx.loaderData?.lang ?? "es", Boolean(ctx.loaderData?.explicitLang)),
  component: RootDoc,
});

function RootDoc() {
  const loaded = Route.useLoaderData();
  const search = useRouterState({ select: (s) => s.location });
  const lang = loaded?.lang || langFromLocation(search);
  const path = loaded?.path || pagePath(search.pathname);
  const explicitLang = loaded?.explicitLang ?? Boolean(langFromQuery(search.search) || langFromQuery(search.searchStr));
  const canonical = pageCanonical(ORIGIN, path, lang, explicitLang);
  const ld = JSON.stringify(jsonLd(lang, ORIGIN, path, canonical)).replace(/</g, "\\u003c");
  return (
    <html lang={lang} className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script nonce={cspNonce() || undefined} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: deskSectorBootScript() }} />
        <script type="application/ld+json" nonce={cspNonce() || undefined} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ld }} />
      </head>
      <body>
        <PreviewHostBridge />
        <AppQueryProvider>
          <SsrLangProvider lang={lang}>
            <Outlet />
          </SsrLangProvider>
        </AppQueryProvider>
        <Scripts />
      </body>
    </html>
  );
}