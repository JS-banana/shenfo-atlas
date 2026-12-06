import { getCollection } from "astro:content";
import { buildSearchIndex } from "../lib/search-index";

export async function GET() {
  return Response.json(buildSearchIndex(await getCollection("deities")));
}
