export const SITE_URL = "https://shenfo.laifuyou.com";
export const SITE_NAME = "神佛图鉴";
export const SITE_ALTERNATE_NAME = "Shenfo Atlas";
export const SITE_LOCALE = "zh_CN";
export const SITE_LANGUAGE = "zh-CN";
export const DEFAULT_OG_IMAGE = "/og-default.jpg";
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;
export const DEFAULT_OG_IMAGE_ALT =
  "神佛图鉴：中国寺观造像现场辨认图鉴，展示易混神像对照与白描淡彩识别插画";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  path: string;
  image?: string;
  keywords?: readonly string[];
  alternateNames?: readonly string[];
  section?: string;
  site?: string;
}

export interface CollectionPageSchemaInput {
  name: string;
  description: string;
  path: string;
  site?: string;
}

function normalizeSite(site: string): string {
  return site.endsWith("/") ? site.slice(0, -1) : site;
}

export function normalizePathname(pathname: string): string {
  const clean = pathname.split(/[?#]/, 1)[0] || "/";
  const withLeadingSlash = clean.startsWith("/") ? clean : `/${clean}`;
  if (withLeadingSlash === "/") return "/";
  const lastSegment = withLeadingSlash.slice(
    withLeadingSlash.lastIndexOf("/") + 1,
  );
  if (lastSegment.includes(".")) return withLeadingSlash;
  return withLeadingSlash.endsWith("/")
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
}

export function absoluteUrl(pathOrUrl: string, site = SITE_URL): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = `${normalizeSite(site)}/`;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return new URL(normalized, base).toString();
}

export function canonicalUrl(pathname: string, site = SITE_URL): string {
  return absoluteUrl(normalizePathname(pathname), site);
}

export function formatPageTitle(title: string, fullTitle?: string): string {
  if (fullTitle) return fullTitle;
  return title === SITE_NAME ? SITE_NAME : `${title} · ${SITE_NAME}`;
}

function ensurePeriod(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[。！？.!?]$/.test(trimmed) ? trimmed : `${trimmed}。`;
}

export function buildDeityDescription(
  summary: string,
  keyTells: readonly string[],
  aliases: readonly string[] = [],
): string {
  const parts: string[] = [ensurePeriod(summary)];
  const trimmedAliases = aliases
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);
  if (trimmedAliases.length > 0) {
    parts.push(`又称${trimmedAliases.join("、")}。`);
  }
  const tells = keyTells
    .map((item) => item.trim().replace(/[。；;]+$/, ""))
    .filter(Boolean)
    .slice(0, 2);
  if (tells.length > 0) {
    parts.push(`辨认要点：${tells.join("；")}。`);
  }
  return parts.join("");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildSitemapXml(
  paths: readonly string[],
  site = SITE_URL,
): string {
  const uniquePaths = Array.from(
    new Set(paths.map((item) => normalizePathname(item))),
  ).sort((a, b) => {
    if (a === "/") return -1;
    if (b === "/") return 1;
    return a.localeCompare(b, "en");
  });

  const urls = uniquePaths
    .map(
      (pathname) =>
        `  <url>\n    <loc>${escapeXml(canonicalUrl(pathname, site))}</loc>\n  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function serializeJsonLd(
  data: Record<string, unknown> | readonly Record<string, unknown>[],
): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function websiteJsonLd(
  description: string,
  site = SITE_URL,
): Record<string, unknown> {
  const base = normalizeSite(site);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    url: `${base}/`,
    inLanguage: SITE_LANGUAGE,
    description,
    isAccessibleForFree: true,
  };
}

export function breadcrumbJsonLd(
  items: readonly BreadcrumbItem[],
  site = SITE_URL,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path, site),
    })),
  };
}

export function articleJsonLd({
  headline,
  description,
  path,
  image,
  keywords,
  alternateNames,
  section,
  site = SITE_URL,
}: ArticleSchemaInput): Record<string, unknown> {
  const base = normalizeSite(site);
  const url = canonicalUrl(path, site);
  const node: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    inLanguage: SITE_LANGUAGE,
    isAccessibleForFree: true,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      name: SITE_NAME,
      url: `${base}/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${base}/`,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/apple-touch-icon.png", site),
      },
    },
  };

  if (image) {
    node.image = absoluteUrl(image, site);
  }
  if (section) {
    node.articleSection = section;
  }
  if (alternateNames && alternateNames.length > 0) {
    node.alternativeHeadline = alternateNames.join(" / ");
  }
  if (keywords && keywords.length > 0) {
    node.keywords = Array.from(new Set(keywords.filter(Boolean))).join(", ");
  }

  return node;
}

export function collectionPageJsonLd({
  name,
  description,
  path,
  site = SITE_URL,
}: CollectionPageSchemaInput): Record<string, unknown> {
  const base = normalizeSite(site);
  const url = canonicalUrl(path, site);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    inLanguage: SITE_LANGUAGE,
    isAccessibleForFree: true,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      name: SITE_NAME,
      url: `${base}/`,
    },
  };
}
