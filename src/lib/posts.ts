import { getCollection, render } from "astro:content";
import { TAGS } from "../site";
import { plain } from "./text.mjs";

export type Toc = { id: string; key: string; title: string }[];

const han = (s: string) => s.match(/\p{Script=Han}/gu)?.length ?? 0;

function lengthText(body: string) {
  const main = body.split(/^## 文献/m)[0].replace(/^\[\^[^\]]+\]:.*$/gm, "").replace(/<[^>]+>/g, "");
  const n = han(main);
  return n >= 9500 ? `约 ${Number((n / 10000).toFixed(1))} 万字` : `约 ${Math.max(100, Math.round(n / 100) * 100)} 字`;
}

export const dateText = (d: Date) => `${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
export const monthText = (d: Date) => `${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月`;

/** 全部文章，新的在前。 */
export async function allPosts() {
  const entries = await getCollection("posts");
  entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
  return Promise.all(
    entries.map(async (entry) => {
      const { Content, remarkPluginFrontmatter } = await render(entry);
      const { title, subtitle = "", chapters, tags: whole } = entry.data;
      const toc = (remarkPluginFrontmatter.toc as Toc).map((t) => ({ ...t, short: chapters[t.key || t.title]?.short ?? t.title }));
      const lost = Object.keys(chapters).filter((k) => !toc.some((t) => (t.key || t.title) === k));
      if (lost.length) throw new Error(`${entry.id}：chapters 里的“${lost.join("、")}”在正文中找不到对应的二级标题`);

      // 按章归入的标签；整篇所属的标签排在前面
      const parts = toc.flatMap((t) => (chapters[t.key || t.title]?.tags ?? []).map((name) => ({ name, ...t })));
      const names = [...new Set([...whole, ...TAGS.map((t) => t.name).filter((n) => parts.some((p) => p.name === n))])];
      const tags = names.map((n) => TAGS.find((t) => t.name === n)!);
      const body = entry.body ?? "";
      const text = body
        .replace(/<[^>]+>|\[\^[^\]]+\]:?|\]\(https?:[^)]*\)|[*#>[]/g, "")
        .replace(/\s+/g, " ");
      return {
        id: entry.id,
        data: entry.data,
        Content,
        toc,
        tags,
        parts: parts.map((p) => ({ ...p, tag: TAGS.find((t) => t.name === p.name)!.id })),
        length: lengthText(body),
        hasNotes: toc.some((t) => t.id === "notes"),
        search: plain([title, subtitle, entry.data.excerpt, names.join(" "), text].join(" ")),
      };
    }),
  );
}

export type Post = Awaited<ReturnType<typeof allPosts>>[number];
