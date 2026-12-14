import { getImage } from "astro:assets";
import { getCollection } from "astro:content";
import { buildGuideIndex, buildSearchIndex } from "../lib/search-index";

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
  const guides = buildGuideIndex(
    await getCollection("groups"),
    await getCollection("temples"),
    await getCollection("topics"),
  );
  return Response.json([...buildSearchIndex(deities, thumbs), ...guides]);
}
