// 给梵藏转写、西文和藏文加标记，各用各的字体，也避免中文引号落到西文字体上。
const L = "A-Za-zÀ-ɏḀ-ỿ";
const RUN = new RegExp(
  `([“‘]?\\d*[${L}](?:[${L}0-9 \\-–,.:;’'()/]|[“”](?=[ ,.)]*[${L}]))*(?<=[${L}0-9.)])[”’]?|[${L}])` +
    `|([\\u0F00-\\u0FFF]+(?: ?[\\u0F00-\\u0FFF]+)*)`,
  "g",
);

/** 切成 [{ text, kind }]，kind 为 "la"、"bo" 或空。 */
export function split(text) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(RUN)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ text: m[0], kind: m[1] ? "la" : "bo" });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** 模板里的短文本（题目、摘要）转成 HTML。 */
export const mark = (text) =>
  split(text)
    .map(({ text: t, kind }) =>
      kind ? `<span class="${kind}"${kind === "bo" ? ' lang="bo"' : ""}>${esc(t)}</span>` : esc(t),
    )
    .join("");

/** 题目在冒号后优先换行。 */
export function title(text) {
  const i = text.indexOf("：") + 1;
  if (!i || i === text.length) return mark(text);
  return `<span class="phrase">${mark(text.slice(0, i))}</span><span class="phrase">${mark(text.slice(i))}</span>`;
}

/** 去掉变音符号并转小写，用于搜索。 */
export const plain = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
