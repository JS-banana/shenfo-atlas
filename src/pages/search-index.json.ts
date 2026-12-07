import { getImage } from "astro:assets";
import { getCollection } from "astro:content";
import { buildSearchIndex } from "../lib/search-index";

export async function GET() {
  const deities = await getCollection("deities");
  const thumbs = new Map<string, string>();
  await Promise.all(
    deities.map(async ({ id, data }) => {
      const file = data.illustration?.file;
      if (!file) return;
      const optimized = await getImage({
        src: file,
        width: 112,
        format: "webp",
      });
      thumbs.set(id, optimized.src);
    }),
  );
  return Response.json(buildSearchIndex(deities, thumbs));
}
