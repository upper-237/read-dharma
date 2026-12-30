// 把普通 Markdown 整理成论文版式：章次、注释、文末书目、文字标记。
// 章目写进 frontmatter.toc，供目次和首页使用。
import { SKIP, visit } from "unist-util-visit";
import { split } from "./text.mjs";

const el = (tagName, properties, ...children) => ({ type: "element", tagName, properties, children: children.flat() });
const txt = (value) => ({ type: "text", value });
const textOf = (n) => (n.type === "text" ? n.value : (n.children ?? []).map(textOf).join(""));
const isEl = (n, name) => n?.type === "element" && n.tagName === name;
const CHAPTER = /^(引言|结论|结语|附录|问?[一二三四五六七八九十]+)[：、]\s*/;
const BIB = /^〔(\d+)〕/;

export default function rehypeArticle() {
  return (tree, file) => {
    const toc = [];

    // 注释：文末列表，注号加编号
    visit(tree, "element", (n, i, parent) => {
      if (isEl(n, "a") && n.properties.dataFootnoteRef !== undefined) {
        const no = textOf(n);
        n.properties = { className: ["ref"], href: `#n${no}`, dataN: no, ariaLabel: `注 ${no}` };
      }
      if (isEl(n, "section") && n.properties.dataFootnotes !== undefined) {
        const list = n.children.find((c) => isEl(c, "ol"));
        const items = list.children.filter((c) => isEl(c, "li"));
        items.forEach((li, k) => {
          const ps = li.children.filter((c) => c.type === "element");
          ps.forEach((p) => {
            p.children = p.children.filter((c) => c.properties?.dataFootnoteBackref === undefined);
          });
          li.properties = { id: `n${k + 1}` };
          li.children = ps.length === 1 && isEl(ps[0], "p") ? ps[0].children : ps;
        });
        const head = el("h2", { id: "notes" }, txt("注释"));
        parent.children.splice(i, 1, head, el("ol", { className: ["notes"] }, items));
      }
    });

    // 章题：拆出章次，冒号后优先换行
    visit(tree, "element", (n) => {
      if (!isEl(n, "h2")) return;
      const full = textOf(n);
      const m = full.match(CHAPTER);
      const id = n.properties.id === "notes" ? "notes" : `s${toc.length + 1}`;
      n.properties.id = id;
      const rest = m ? full.slice(m[0].length) : full;
      toc.push({ id, key: m?.[1] ?? "", title: rest });
      const plainText = n.children.length === 1 && n.children[0].type === "text";
      if (!plainText) return SKIP;
      const cut = rest.indexOf("：") + 1;
      n.children = cut && cut < rest.length
        ? [el("span", { className: ["phrase"] }, txt(rest.slice(0, cut))), el("span", { className: ["phrase"] }, txt(rest.slice(cut)))]
        : [txt(rest)];
      if (m) n.children.unshift(el("span", { className: ["chapter-no"] }, txt(m[1])));
      return SKIP;
    });

    // 书目：以〔编号〕开头的列表项
    const books = new Set();
    visit(tree, "element", (n) => {
      if (!isEl(n, "ul")) return;
      const items = n.children.filter((c) => isEl(c, "li"));
      if (!items.length || !items.every((li) => BIB.test(textOf(li).trim()))) return;
      n.properties.className = ["bibliography"];
      items.forEach((li) => {
        const no = textOf(li).trim().match(BIB)[1];
        li.properties.id = `b${no}`;
        books.add(no);
      });
      return SKIP;
    });

    // 表格放进可横向滚动的框
    visit(tree, "element", (n, i, parent) => {
      if (!isEl(n, "table") || parent.properties?.className?.includes("table-wrap")) return;
      parent.children[i] = el("div", { className: ["table-wrap"] }, n);
      return SKIP;
    });

    // 中文不用斜体
    visit(tree, "element", (n) => {
      if (isEl(n, "em") && /\p{Script=Han}/u.test(textOf(n)) && !/[A-Za-z]/.test(textOf(n))) n.properties.className = ["zh"];
    });

    // 文字：〔01、02〕链接到书目，西文和藏文加标记
    const mark = (s) =>
      split(s).map(({ text, kind }) =>
        kind ? el("span", { className: [kind], ...(kind === "bo" && { lang: "bo" }) }, txt(text)) : txt(text),
      );
    visit(tree, (n, i, parent) => {
      if (isEl(n, "code") || isEl(n, "pre") || (isEl(n, "a") && n.properties.className?.includes("ref"))) return SKIP;
      if (n.type !== "text" || !parent) return;
      const inBook = isEl(parent, "strong") && BIB.test(n.value);
      const out = [];
      for (const part of n.value.split(/(〔\d+(?:、\d+)*〕)/)) {
        const nos = /^〔\d/.test(part) ? part.slice(1, -1).split("、") : [];
        if (nos.length && !inBook && nos.every((x) => books.has(x))) {
          const links = nos.flatMap((x, k) => [...(k ? [txt("、")] : []), el("a", { href: `#b${x}` }, txt(x))]);
          out.push(el("span", { className: ["bib"] }, txt("〔"), links, txt("〕")));
        } else if (part) out.push(...mark(part));
      }
      parent.children.splice(i, 1, ...out);
      return [SKIP, i + out.length];
    });

    file.data.astro ??= {};
    file.data.astro.frontmatter ??= {};
    file.data.astro.frontmatter.toc = toc;
  };
}
