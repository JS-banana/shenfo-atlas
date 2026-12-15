import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  articleJsonLd,
  breadcrumbJsonLd,
  buildDeityDescription,
  buildSitemapXml,
  canonicalUrl,
  formatPageTitle,
  normalizePathname,
  serializeJsonLd,
  websiteJsonLd,
} from "./seo";

describe("seo helpers", () => {
  it("normalizes pathnames and builds canonical URLs", () => {
    expect(normalizePathname("/")).toBe("/");
    expect(normalizePathname("/find")).toBe("/find/");
    expect(normalizePathname("/deities/guanyin/?foo=bar#tell-1")).toBe(
      "/deities/guanyin/",
    );
    expect(normalizePathname("/sitemap.xml")).toBe("/sitemap.xml");
    expect(canonicalUrl("/deities/guanyin")).toBe(
      "https://shenfo.laifuyou.com/deities/guanyin/",
    );
    expect(absoluteUrl("/_astro/test.jpg")).toBe(
      "https://shenfo.laifuyou.com/_astro/test.jpg",
    );
    expect(absoluteUrl("https://example.com/a.jpg")).toBe(
      "https://example.com/a.jpg",
    );
  });

  it("formats page titles cleanly", () => {
    expect(formatPageTitle("神佛图鉴")).toBe("神佛图鉴");
    expect(formatPageTitle("观音菩萨")).toBe("观音菩萨 · 神佛图鉴");
    expect(formatPageTitle("神佛图鉴", "神佛图鉴 · 中国寺观造像辨认图鉴")).toBe(
      "神佛图鉴 · 中国寺观造像辨认图鉴",
    );
  });

  it("builds deity meta descriptions with aliases and key tells", () => {
    expect(
      buildDeityDescription(
        "大乘佛教的慈悲菩萨，常单独供奉或随侍阿弥陀佛。",
        ["先看宝冠中央有没有化佛", "手中常见净瓶和杨柳枝", "第三条"],
        ["观世音", "观自在", "观世音菩萨", "南海观音"],
      ),
    ).toBe(
      "大乘佛教的慈悲菩萨，常单独供奉或随侍阿弥陀佛。又称观世音、观自在、观世音菩萨。辨认要点：先看宝冠中央有没有化佛；手中常见净瓶和杨柳枝。",
    );
  });

  it("generates deduplicated, sorted sitemap XML", () => {
    const xml = buildSitemapXml([
      "/find",
      "/",
      "/deities/guanyin/",
      "/find/",
      "/about",
    ]);
    expect(xml).toContain("<loc>https://shenfo.laifuyou.com/</loc>");
    expect(xml.indexOf("https://shenfo.laifuyou.com/</loc>")).toBeLessThan(
      xml.indexOf("https://shenfo.laifuyou.com/about/</loc>"),
    );
    expect(xml.match(/\/find\//g)).toHaveLength(1);
  });

  it("builds valid JSON-LD and escapes script-closing characters", () => {
    const siteSchema = websiteJsonLd("中国寺观造像图鉴");
    expect(siteSchema["@type"]).toBe("WebSite");

    const crumb = breadcrumbJsonLd([
      { name: "首页", path: "/" },
      { name: "神像图鉴", path: "/deities/" },
    ]);
    expect(crumb["@type"]).toBe("BreadcrumbList");

    const article = articleJsonLd({
      headline: "观音菩萨",
      description: "测试",
      path: "/deities/guanyin/",
      image: "/_astro/guanyin.jpg",
      keywords: ["佛教", "菩萨", "佛教"],
      alternateNames: ["观世音"],
      section: "佛教 · 菩萨",
    });
    expect(article.keywords).toBe("佛教, 菩萨");
    expect(article.image).toBe(
      "https://shenfo.laifuyou.com/_astro/guanyin.jpg",
    );

    const serialized = serializeJsonLd({ text: "</script><tag>" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });
});
