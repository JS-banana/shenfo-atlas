import { z } from "astro/zod";
import { hasMarkdownLink } from "./topic-links";

const text = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !hasMarkdownLink(value), {
    message: "此字段不支持 Markdown 链接",
  });

export const sourceReferences = z
  .object({
    trivia: z.array(z.object({ text, source: text })).default([]),
    disputes: z
      .array(
        z.object({
          topic: text,
          views: z.array(z.object({ view: text, source: text })).min(1),
        }),
      )
      .default([]),
    sources: z
      .array(
        z.object({
          id: text,
          title: text,
          url: z.url({ protocol: /^https?$/ }),
          tier: z.enum(["A", "B", "C"]),
          supports: z.array(text).optional(),
        }),
      )
      .min(1),
  })
  .superRefine(({ sources, trivia, disputes }, ctx) => {
    const ids = new Set<string>();
    sources.forEach(({ id }, index) => {
      if (ids.has(id)) {
        ctx.addIssue({
          code: "custom",
          path: ["sources", index, "id"],
          message: `来源 id 重复：${id}`,
        });
      }
      ids.add(id);
    });

    function checkSource(id: string, path: (string | number)[]) {
      if (!ids.has(id)) {
        ctx.addIssue({
          code: "custom",
          path,
          message: `本条未收录来源 ${id}`,
        });
      }
    }

    trivia.forEach(({ source }, index) => {
      checkSource(source, ["trivia", index, "source"]);
    });
    disputes.forEach(({ views }, index) => {
      views.forEach(({ source }, viewIndex) => {
        checkSource(source, ["disputes", index, "views", viewIndex, "source"]);
      });
    });
  });
