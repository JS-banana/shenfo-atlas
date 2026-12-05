import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { featureTerms } from "./lib/feature-terms";
import { sourceReferences } from "./lib/source-references";
import { hasMarkdownLink } from "./lib/topic-links";

const linkText = z.string().trim().min(1);
const text = linkText.refine((value) => !hasMarkdownLink(value), {
  message: "此字段不支持 Markdown 链接",
});
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const tradition = z.enum(["buddhist", "taoist", "folk", "syncretic"]);
const url = z.url({ protocol: /^https?$/ });
const strings = z.array(text);
const generationReports = import.meta.glob("/docs/**/*.md", { query: "?raw" });

const deities = defineCollection({
  loader: glob({
    base: "./src/content/deities",
    pattern: "*.yaml",
    generateId: ({ entry, data }) => {
      const id = entry.slice(0, -".yaml".length);
      if (id !== data.id) throw new Error(`${entry} 的 id 必须为 ${id}`);
      return id;
    },
  }),
  schema: ({ image }) => {
    const localImage = z.preprocess((path, ctx) => {
      if (typeof path !== "string" || !/^\.\.?\//.test(path)) {
        ctx.addIssue({
          code: "custom",
          message: "图片须使用相对条目文件的本地路径",
        });
        return z.NEVER;
      }
      return path;
    }, image());
    const photo = z.object({
      file: localImage,
      page_url: url,
      credit: text,
      source: text,
      license: text,
      location_or_object: text,
      target_in_frame: text,
      verified_features: strings.min(1),
      image_url: url.optional(),
      size: z.tuple([z.int().positive(), z.int().positive()]).optional(),
      notes: text.optional(),
      evidence_urls: z.array(url).optional(),
    });
    const artwork = z.object({
      file: localImage,
      ai_generated: z.literal(true),
      generator: text,
      generation_report: text.refine(
        (path) => Object.hasOwn(generationReports, `/${path}`),
        "出图报告须是仓库 docs/ 下现存的 Markdown 文件",
      ),
      verified_features: strings.min(1),
    });
    return sourceReferences.safeExtend({
      id: slug,
      name: text,
      aliases: strings.default([]),
      tradition,
      category: z.enum([
        "佛",
        "菩萨",
        "护法",
        "天王",
        "明王",
        "罗汉",
        "弟子",
        "祖师",
        "尊神",
        "天尊",
        "帝君",
        "元君",
        "仙真",
        "民间神",
        "先贤",
      ]),
      priority: z.enum(["P0", "P1"]),
      summary: text,
      identity: text,
      recognition: z.object({
        head: text,
        face_body: text,
        hands: text,
        attributes: strings.min(1),
        mount: text,
        posture: text,
        dress: text,
        key_tells: strings.length(3, "识别口诀必须正好 3 条"),
      }),
      variants: z.array(z.object({ name: text, notes: linkText })).default([]),
      features: z.strictObject({
        mount: z.array(z.enum(featureTerms.mount)),
        attributes: z.array(z.enum(featureTerms.attributes)),
        head: z.array(z.enum(featureTerms.head)),
        face_body: z.array(z.enum(featureTerms.face_body)),
        hands: z.array(z.enum(featureTerms.hands)),
      }),
      where_found: z.array(z.object({ hall: text, position: text })).min(1),
      groups: strings.default([]),
      roles: text.optional(),
      folk_prayers: linkText.optional(),
      confusions: z
        .array(
          z.object({ with: text, with_id: slug.optional(), how_to_tell: text }),
        )
        .default([]),
      cross_tradition: text.nullish(),
      confidence: z.enum(["high", "medium", "low"]),
      open_questions: strings.default([]),
      images: z
        .object({
          main: photo,
          detail: z.array(photo).default([]),
          history: z.array(photo).default([]),
        })
        .optional(),
      illustration: artwork.optional(),
    });
  },
});

const topics = defineCollection({
  loader: glob({ base: "./src/content/topics", pattern: "*.md" }),
  schema: z.object({ title: text, summary: text, tradition }),
});

export const collections = { deities, topics };
