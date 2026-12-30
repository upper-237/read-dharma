// 构建后精简字体：只留全站用到的字，删掉用不到的字体文件和声明，减少下载量。
// 精简后的内容随文章变化，所以文件名里的哈希要按新内容重算，否则浏览器会沿用缓存里缺字的旧字体。
import { createHash } from "node:crypto";
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { basename, dirname, join } from "node:path";
import subsetFont from "subset-font";

const ranges = (css) =>
  css.split(",").map((r) => {
    const [a, b = a] = r.trim().slice(2).split("-");
    return a.includes("?")
      ? [parseInt(a.replaceAll("?", "0"), 16), parseInt(a.replaceAll("?", "F"), 16)]
      : [parseInt(a, 16), parseInt(b, 16)];
  });

/** 按内容重命名：name.旧哈希.ext → name.新哈希.ext，返回新文件名。 */
async function rehash(file, content) {
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 10);
  const name = basename(file).replace(/\.[\w-]+(\.\w+)$/, `.${hash}$1`);
  await rm(file);
  await writeFile(join(dirname(file), name), content);
  return name;
}

export default function subsetFonts() {
  return {
    name: "subset-fonts",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).map((f) => join(root, f));
        const chars = new Set();
        for (const f of files.filter((f) => f.endsWith(".html"))) for (const c of await readFile(f, "utf8")) chars.add(c.codePointAt(0));

        // 每个 @font-face 只声明用到的字；一个都用不到就整条去掉
        const need = new Map();
        const sheets = new Map();
        for (const f of files.filter((f) => f.endsWith(".css"))) {
          const css = await readFile(f, "utf8");
          const out = css.replace(/@font-face\s*\{[^}]*\}/g, (face) => {
            const file = face.match(/url\(["']?([^"')]+\.woff2)/)?.[1];
            const range = face.match(/unicode-range:\s*([^;}]+)/)?.[1];
            if (!file) return face;
            const own = range ? ranges(range) : [[0, 0x10ffff]];
            const used = [...chars].filter((c) => own.some(([a, b]) => c >= a && c <= b)).sort((a, b) => a - b);
            if (!used.length) return "";
            need.set(basename(file), used);
            return range ? face.replace(range, used.map((c) => `U+${c.toString(16)}`).join(",")) : face;
          });
          sheets.set(f, out);
        }

        const renamed = new Map();
        let before = 0, after = 0;
        for (const f of files.filter((f) => f.endsWith(".woff2"))) {
          const font = await readFile(f);
          before += font.length;
          const used = need.get(basename(f));
          if (!used) { await rm(f); continue; }
          const small = await subsetFont(font, String.fromCodePoint(...used), { targetFormat: "woff2" });
          after += small.length;
          renamed.set(basename(f), await rehash(f, small));
        }

        // 样式表改指新字体，页面改指新样式表
        const swap = (text) => text.replace(/[\w-]+(?:\.[\w-]+)*\.(?:woff2|css)\b/g, (n) => renamed.get(n) ?? n);
        for (const [f, css] of sheets) renamed.set(basename(f), await rehash(f, swap(css)));
        for (const f of files.filter((f) => f.endsWith(".html"))) await writeFile(f, swap(await readFile(f, "utf8")));
        logger.info(`字体 ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB，${need.size} 个文件`);
      },
    },
  };
}
