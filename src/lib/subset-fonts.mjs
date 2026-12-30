// 构建后精简字体：只留全站用到的字，删掉用不到的字体文件和声明，减少下载量。
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { basename, join } from "node:path";
import subsetFont from "subset-font";

const ranges = (css) =>
  css.split(",").map((r) => {
    const [a, b = a] = r.trim().slice(2).split("-");
    return a.includes("?")
      ? [parseInt(a.replaceAll("?", "0"), 16), parseInt(a.replaceAll("?", "F"), 16)]
      : [parseInt(a, 16), parseInt(b, 16)];
  });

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
          await writeFile(f, out);
        }

        let before = 0, after = 0;
        for (const f of files.filter((f) => f.endsWith(".woff2"))) {
          const font = await readFile(f);
          before += font.length;
          const used = need.get(basename(f));
          if (!used) { await rm(f); continue; }
          const small = await subsetFont(font, String.fromCodePoint(...used), { targetFormat: "woff2" });
          after += small.length;
          await writeFile(f, small);
        }
        logger.info(`字体 ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB，${need.size} 个文件`);
      },
    },
  };
}
