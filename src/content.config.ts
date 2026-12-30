import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { TAGS } from "./site";

const names = TAGS.map((t) => t.name);
const tag = z.string().refine((s) => names.includes(s), {
  message: `没有这个标签。可用的标签在 src/site.ts：${names.join("、")}`,
});

export const collections = {
  posts: defineCollection({
    loader: glob({ base: "./src/content/posts", pattern: "*.md" }),
    schema: z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      date: z.coerce.date(),
      excerpt: z.string(),
      note: z.string().optional(),
      tags: z.array(tag).default([]),
      chapters: z
        .record(z.string(), z.object({ short: z.string().optional(), tags: z.array(tag).default([]) }))
        .default({}),
    }),
  }),
};
