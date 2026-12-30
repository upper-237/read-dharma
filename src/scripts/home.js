// 首页：标签多选、搜索。条件写进网址，可以直接分享。
(() => {
  const cards = [...document.querySelectorAll(".card")];
  const months = [...document.querySelectorAll(".month")];
  const boxes = [...document.querySelectorAll(".filter input")];
  const input = document.querySelector(".search input");
  const clear = document.querySelectorAll(".clear");
  const none = document.querySelector(".no-results");
  const count = document.querySelector(".result-count");
  // 去掉变音符号，输入 dharmakirti 也能找到 Dharmakīrti
  const plain = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  let full = {};

  const params = new URLSearchParams(location.search);
  const picked = (params.get("t") || "").split(",");
  boxes.forEach((b) => (b.checked = picked.includes(b.value)));
  input.value = params.get("q") || "";

  function run() {
    const tags = boxes.filter((b) => b.checked).map((b) => b.value);
    const words = plain(input.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach((c) => {
      const text = full[c.dataset.slug] || plain(c.textContent);
      const ok = (!tags.length || tags.some((t) => c.dataset.t.split(" ").includes(t))) && words.every((w) => text.includes(w));
      c.hidden = !ok;
      if (ok) shown++;
      const links = [...c.querySelectorAll(".matched-chapters li")];
      links.forEach((li) => (li.hidden = !tags.includes(li.dataset.t)));
      const list = c.querySelector(".matched-chapters");
      if (list) list.hidden = links.every((li) => li.hidden);
    });
    months.forEach((m) => {
      const n = m.querySelectorAll(".card:not([hidden])").length;
      m.hidden = !n;
      m.querySelector("h2 span").textContent = `${n} 篇`;
    });
    const active = tags.length || words.length;
    none.hidden = shown > 0;
    clear.forEach((b) => (b.hidden = !active));
    count.textContent = active ? `找到 ${shown} 篇文章` : "";
    const q = new URLSearchParams();
    if (tags.length) q.set("t", tags.join(","));
    if (words.length) q.set("q", input.value.trim());
    history.replaceState(null, "", (q.size ? "?" + q.toString().replaceAll("%2C", ",") : location.pathname) + location.hash);
  }

  boxes.forEach((b) => b.addEventListener("change", run));
  input.addEventListener("input", run);
  input.form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
  clear.forEach((b) => b.addEventListener("click", () => {
    boxes.forEach((x) => (x.checked = false));
    input.value = "";
    run();
  }));

  const box = document.querySelector(".filter");
  const narrow = matchMedia("(max-width: 860px)");
  const fold = () => (box.open = !narrow.matches || boxes.some((b) => b.checked));
  narrow.addEventListener("change", fold);
  fold();
  box.querySelector("summary").addEventListener("click", (e) => { if (!narrow.matches) e.preventDefault(); });

  run();
  fetch(document.querySelector(".home").dataset.index).then((r) => r.json()).then((d) => { full = d; if (input.value) run(); }).catch(() => {});
})();
