import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { featureGroups, featureTerms } from "./lib/feature-terms";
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
const permille = z.int().min(0).max(1000);
const imageBox = z
  .tuple([permille, permille, permille, permille])
  .refine(
    ([ymin, xmin, ymax, xmax]) => ymin < ymax && xmin < xmax,
    "框须满足 ymin < ymax、xmin < xmax",
  );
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
      // 口诀在插画上的位置，页面用来画朱色圈号和放大局部。坐标是 [ymin, xmin, ymax, xmax]，
      // 按图片宽高归一化到 0–1000。口诀讲题签、配祀或别的图式时插画上看不到，就不标。
      marks: z
        .array(
          z.object({
            tell: z.int().min(1).max(3),
            label: text,
            boxes: z.array(imageBox).min(1).max(2),
          }),
        )
        .refine(
          (marks) =>
            new Set(marks.map(({ tell }) => tell)).size === marks.length,
          "同一条口诀只能标一次",
        )
        .default([]),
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

const featureCrops = defineCollection({
  // 重复 id 由 astro.config.mjs 的 prerenderConflictBehavior: "error" 拦下。
  loader: file("./src/content/feature-crops.yaml"),
  schema: z
    .object({
      id: text,
      group: z.enum(featureGroups),
      term: text,
      deity_id: slug,
      box: imageBox,
      caption: text,
    })
    .refine(
      ({ group, term }) => featureTerms[group].some((value) => value === term),
      { path: ["term"], message: "词条须属于指定的特征分组" },
    )
    .refine(({ id, group, term }) => id === `${group}-${term}`, {
      path: ["id"],
      message: "id 须由分组与词条组成（group-term）",
    }),
});

const topics = defineCollection({
  loader: glob({ base: "./src/content/topics", pattern: "*.md" }),
  schema: z.object({
    title: text,
    summary: text,
    tradition,
    figures: z
      .array(slug)
      .max(8)
      .refine((ids) => new Set(ids).size === ids.length, "相关神像不能重复")
      .optional(),
    zodiac: z
      .record(
        z.enum([
          "鼠",
          "牛",
          "虎",
          "兔",
          "龙",
          "蛇",
          "马",
          "羊",
          "猴",
          "鸡",
          "狗",
          "猪",
        ]),
        z.object({
          branch: z.enum([
            "子",
            "丑",
            "寅",
            "卯",
            "辰",
            "巳",
            "午",
            "未",
            "申",
            "酉",
            "戌",
            "亥",
          ]),
          deity_id: slug,
          name: text,
        }),
      )
      .optional(),
  }),
});

const guideSources = z.array(z.object({ title: text, url })).min(1);
const memberOrder = z.array(text).min(2);
const arrangement = { title: text, sources: guideSources };
const groups = defineCollection({
  loader: glob({ base: "./src/content/groups", pattern: "*.yaml" }),
  schema: z
    .object({
      name: text,
      tradition: z.enum(["buddhist", "taoist"]),
      hall: text,
      recognition: text,
      illustration_entry: slug.optional(),
      members: z
        .array(
          z.strictObject({
            name: text,
            deity_id: slug.optional(),
            illustration_half: z.enum(["left", "right"]).optional(),
            tell: text,
          }),
        )
        .min(2),
      arrangements: z.array(
        z.union([
          z.strictObject({ ...arrangement, order: memberOrder }),
          z.strictObject({ ...arrangement, center: text }),
        ]),
      ),
      alternatives: z
        .array(
          z.strictObject({
            ...arrangement,
            note: text,
            order: memberOrder.optional(),
          }),
        )
        .default([]),
      sources: guideSources,
    })
    .superRefine(({ members, arrangements, alternatives }, ctx) => {
      const names = new Set(members.map((member) => member.name));
      if (names.size !== members.length) {
        ctx.addIssue({
          code: "custom",
          path: ["members"],
          message: "成员名称重复",
        });
      }
      function checkOrder(order: string[], path: (string | number)[]) {
        if (
          order.length !== names.size ||
          new Set(order).size !== names.size ||
          order.some((name) => !names.has(name))
        ) {
          ctx.addIssue({
            code: "custom",
            path,
            message: "排位须包含每位成员各一次",
          });
        }
      }
      arrangements.forEach((layout, i) => {
        if ("order" in layout)
          checkOrder(layout.order, ["arrangements", i, "order"]);
        else if (!names.has(layout.center) || names.size !== 3) {
          ctx.addIssue({
            code: "custom",
            path: ["arrangements", i, "center"],
            message: "只定中尊的组合须列出中尊与两位侧尊",
          });
        }
      });
      alternatives.forEach((layout, i) => {
        if (layout.order)
          checkOrder(layout.order, ["alternatives", i, "order"]);
      });
    }),
});

const hall = z.object({
  name: text,
  position: text,
  check: text,
  groups: z.array(slug).optional(),
  deities: z.array(z.strictObject({ deity_id: slug, member: text.optional() })),
  sources: guideSources,
});
const temples = defineCollection({
  loader: glob({ base: "./src/content/temples", pattern: "*.yaml" }),
  schema: z.object({
    name: text,
    summary: text,
    sources: guideSources,
    // 同一段中轴可包含同栋、上下层的殿，分别展开，不强排先后。
    axis: z.array(z.array(hall).min(1)).min(1),
    side_halls: z.array(hall),
  }),
});

export const collections = { deities, topics, groups, temples, featureCrops };
