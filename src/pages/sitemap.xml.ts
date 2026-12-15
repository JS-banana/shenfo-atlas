import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { buildSitemapXml, SITE_URL } from "../lib/seo";

const staticPaths = [
  "/",
  "/find/",
  "/deities/",
  "/scroll/",
  "/groups/",
  "/benmingfo/",
  "/about/",
];

export const GET: APIRoute = async ({ site }) => {
  const [deities, groups, temples, topics] = await Promise.all([
    getCollection("deities"),
    getCollection("groups"),
    getCollection("temples"),
    getCollection("topics"),
  ]);

  const paths = [
    ...staticPaths,
    ...deities.map(({ id }) => `/deities/${id}/`),
    ...groups.map(({ id }) => `/groups/${id}/`),
    ...temples.map(({ id }) => `/temples/${id}/`),
    ...topics.map(({ id }) => `/topics/${id}/`),
  ];

  const base = site ? site.toString() : SITE_URL;
  const xml = buildSitemapXml(paths, base);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
