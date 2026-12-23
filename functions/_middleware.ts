/**
 * Cloudflare Pages Middleware
 * Handles geolocation-based language redirect and security headers
 */

import { SITE_ORIGIN, type Env } from "./lib/utils";

// script-src uses a per-request nonce instead of 'unsafe-inline' (see
// injectScriptNonces below). style-src keeps 'unsafe-inline': Astro's
// View Transitions and a couple of components (e.g. ReadingProgress) set
// inline `style="..."` attributes directly, and nonces don't cover
// attribute-level styles anyway (only <style> tags) — CSP has no
// equivalent of "nonce this one inline style attribute".
const CSP_DIRECTIVES = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https: blob:",
    `connect-src 'self' ${SITE_ORIGIN} https://api.github.com https://cloudflareinsights.com`,
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");

/**
 * Adds a matching `nonce` attribute to every inline <script> that isn't
 * JSON-LD and doesn't load an external file — those are unaffected by
 * script-src's nonce (JSON-LD isn't executable, and src="..." scripts are
 * same-origin under 'self'). Runs via HTMLRewriter because this middleware
 * only sees the rendered response body; Astro has no per-request hook to
 * stamp the nonce onto its own <script is:inline> output.
 */
class ScriptNonceInjector {
  constructor(private nonce: string) {}

  element(element: Element) {
    const type = element.getAttribute("type");
    const hasSrc = element.hasAttribute("src");
    if (type === "application/ld+json" || hasSrc) return;
    element.setAttribute("nonce", this.nonce);
  }
}

function injectScriptNonces(response: Response, nonce: string): Response {
  const contentType = response.headers.get("Content-Type") || "";
  if (!contentType.includes("text/html")) return response;
  return new HTMLRewriter()
    .on("script", new ScriptNonceInjector(nonce))
    .transform(response);
}

// Comprehensive security headers
const SECURITY_HEADERS = {
  // Prevent clickjacking
  "X-Frame-Options": "SAMEORIGIN",
  // Prevent MIME type sniffing
  "X-Content-Type-Options": "nosniff",
  // Control referrer information
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // HTTP Strict Transport Security (2 years + subdomains + preload)
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  // Restrict browser features. Limited to directives Chrome still
  // recognizes — ambient-light-sensor, battery, document-domain,
  // execution-while-(not-rendered|out-of-viewport), and navigation-override
  // were dropped from the spec and log "Unrecognized feature" warnings.
  "Permissions-Policy":
    "accelerometer=(), autoplay=(), camera=(), cross-origin-isolated=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), keyboard-map=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), sync-xhr=(), usb=(), web-share=(self), xr-spatial-tracking=()",
  // Cross-Origin policies
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  // Prevent DNS prefetch leaks
  "X-DNS-Prefetch-Control": "off",
  // Download options
  "X-Download-Options": "noopen",
  // Permitted cross-domain policies
  "X-Permitted-Cross-Domain-Policies": "none",
};

// Articles renamed to the date-slug scheme (2026-09). Old URLs are indexed,
// so they keep a permanent redirect. public/_redirects can't do this: Pages
// Functions run before _redirects, so any request under /es/ or /en/ never
// reaches it — this table is the only place these redirects actually work.
const RENAMED_POSTS: Record<string, string> = {
  "/en/blog/ansible-execution-environment":
    "/en/blog/2025-06-21-ansible-execution-environment",
  "/en/blog/ci-cd-github-actions": "/en/blog/2026-01-16-ci-cd-github-actions",
  "/en/blog/cloud-native-microservices-quarkus":
    "/en/blog/2026-01-15-cloud-native-microservices-quarkus",
  "/en/blog/ebpf-ia-kubernetes-deteccion-amenazas":
    "/en/blog/2025-08-22-ebpf-ia-kubernetes-deteccion-amenazas",
  "/en/blog/gitops-openshift-argocd":
    "/en/blog/2026-01-17-gitops-openshift-argocd",
  "/en/blog/golden-kubestronaut-experiencia":
    "/en/blog/2025-06-21-golden-kubestronaut-experiencia",
  "/en/blog/helm-charts-complete-guide":
    "/en/blog/2026-01-18-helm-charts-complete-guide",
  "/en/blog/langchain4j-java-ai": "/en/blog/2026-01-19-langchain4j-java-ai",
  "/en/blog/mcp-servers-genai-studio-openshift-ai":
    "/en/blog/2026-02-13-mcp-servers-genai-studio-openshift-ai",
  "/en/blog/monitoring-prometheus-grafana":
    "/en/blog/2026-01-14-monitoring-prometheus-grafana",
  "/en/blog/rag-enterprise-java": "/en/blog/2026-01-20-rag-enterprise-java",
  "/es/blog/ansible-execution-environment":
    "/es/blog/2025-06-21-ansible-execution-environment",
  "/es/blog/ci-cd-github-actions": "/es/blog/2026-01-16-ci-cd-github-actions",
  "/es/blog/cloud-native-microservices-quarkus":
    "/es/blog/2026-01-15-cloud-native-microservices-quarkus",
  "/es/blog/ebpf-ia-kubernetes-deteccion-amenazas":
    "/es/blog/2025-08-22-ebpf-ia-kubernetes-deteccion-amenazas",
  "/es/blog/gitops-openshift-argocd":
    "/es/blog/2026-01-17-gitops-openshift-argocd",
  "/es/blog/golden-kubestronaut-experiencia":
    "/es/blog/2025-06-21-golden-kubestronaut-experiencia",
  "/es/blog/helm-charts-complete-guide":
    "/es/blog/2026-01-18-helm-charts-complete-guide",
  "/es/blog/langchain4j-java-ai": "/es/blog/2026-01-19-langchain4j-java-ai",
  "/es/blog/mcp-servers-genai-studio-openshift-ai":
    "/es/blog/2026-02-13-mcp-servers-genai-studio-openshift-ai",
  "/es/blog/monitoring-prometheus-grafana":
    "/es/blog/2026-01-14-monitoring-prometheus-grafana",
  "/es/blog/rag-enterprise-java": "/es/blog/2026-01-20-rag-enterprise-java",
};

// Spanish-speaking countries (ISO 3166-1 alpha-2)
const SPANISH_COUNTRIES = new Set([
  "ES", // Spain
  "MX", // Mexico
  "AR", // Argentina
  "CO", // Colombia
  "PE", // Peru
  "VE", // Venezuela
  "CL", // Chile
  "EC", // Ecuador
  "GT", // Guatemala
  "CU", // Cuba
  "BO", // Bolivia
  "DO", // Dominican Republic
  "HN", // Honduras
  "PY", // Paraguay
  "SV", // El Salvador
  "NI", // Nicaragua
  "CR", // Costa Rica
  "PA", // Panama
  "UY", // Uruguay
  "PR", // Puerto Rico
  "GQ", // Equatorial Guinea
]);

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, next } = context;
  const url = new URL(request.url);

  // A fresh nonce per request: it only needs to be unguessable for the
  // lifetime of this one response, so crypto.randomUUID() (native to the
  // Workers runtime) is plenty.
  const nonce = crypto.randomUUID();

  // Helper to add security headers to response
  const addSecurityHeaders = (response: Response): Response => {
    const rewritten = injectScriptNonces(response, nonce);
    const newResponse = new Response(rewritten.body, rewritten);
    Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
      newResponse.headers.set(key, value);
    });
    newResponse.headers.set("Content-Security-Policy", CSP_DIRECTIVES(nonce));

    // Cloudflare Pages defaults to a 7-day edge cache (s-maxage=604800) for
    // HTML served through Functions, with no way to purge just this site's
    // subdomain on the Free plan (only the whole zone or exact URLs). A
    // short edge TTL means published edits show up in minutes without
    // needing a zone-wide purge on every deploy.
    const contentType = newResponse.headers.get("Content-Type") || "";
    if (contentType.includes("text/html")) {
      newResponse.headers.set(
        "Cache-Control",
        "public, max-age=0, s-maxage=300, must-revalidate",
      );
      // A 304 would pair the browser's cached body (old nonces) with this
      // response's new CSP nonce, blocking every inline script on revisits.
      newResponse.headers.delete("ETag");
    }

    return newResponse;
  };

  // Pages cached before the ETag was dropped still revalidate with it.
  const nextPage = (): Promise<Response> => {
    if (url.pathname.includes(".")) return next();
    const headers = new Headers(request.headers);
    headers.delete("If-None-Match");
    headers.delete("If-Modified-Since");
    return next(new Request(request, { headers }));
  };

  // API routes: skip language redirect (they have their own CORS handling)
  // but still layer on the shared security headers (nosniff, HSTS, etc.).
  if (url.pathname.startsWith("/api/")) {
    const response = await next();
    return addSecurityHeaders(response);
  }

  // Renamed post: permanent redirect before anything tries to serve the old path.
  const renamedTarget = RENAMED_POSTS[url.pathname.replace(/\/$/, "")];
  if (renamedTarget) {
    return new Response(null, {
      status: 301,
      headers: {
        Location: `${renamedTarget}/${url.search}`,
        ...SECURITY_HEADERS,
      },
    });
  }

  // Already localized paths - just add security headers
  if (
    url.pathname.startsWith("/es/") ||
    url.pathname.startsWith("/en/") ||
    url.pathname.startsWith("/_") ||
    url.pathname.includes(".") // Static assets
  ) {
    const response = await nextPage();
    return addSecurityHeaders(response);
  }

  // Get country from Cloudflare headers
  const country = request.headers.get("CF-IPCountry") || "XX";

  // Determine language based on country
  const isSpanishCountry = SPANISH_COUNTRIES.has(country);
  const targetLang = isSpanishCountry ? "es" : "en";

  // Check if visiting root or non-localized paths that need redirect
  const needsRedirect =
    url.pathname === "/" ||
    url.pathname === "/blog" ||
    url.pathname === "/about" ||
    url.pathname.startsWith("/category/");

  if (needsRedirect) {
    const localizedUrl = `/${targetLang}${url.pathname === "/" ? "/" : url.pathname}${url.search}`;

    // Search engine crawlers must see a permanent redirect so link equity
    // consolidates on the localized URL, not a geo-personalized 302.
    const userAgent = request.headers.get("User-Agent") || "";
    const isCrawler =
      /bot|crawl|spider|slurp|googlebot|bingbot|duckduckbot|baiduspider|yandexbot/i.test(
        userAgent,
      );

    return new Response(null, {
      status: isCrawler ? 301 : 302,
      headers: {
        Location: localizedUrl,
        ...SECURITY_HEADERS,
      },
    });
  }

  const response = await nextPage();
  return addSecurityHeaders(response);
};
