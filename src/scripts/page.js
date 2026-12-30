// 文章页交互：字号、旁注、目次高亮。没有脚本时，注号仍可跳到文末注释。
(() => {
  const root = document.documentElement;
  const text = document.querySelector(".prose");
  const side = document.querySelector(".sidenotes");
  const refs = [...text.querySelectorAll(".ref")];
  const noteOf = (ref) => document.getElementById("n" + ref.dataset.n);

  // 旁注：每个注号一条，先收成三行，点开看全文
  const seen = new Set();
  const items = refs.map((ref) => {
    const el = document.createElement("div");
    el.className = seen.has(ref.dataset.n) ? "sidenote again" : "sidenote"; // 重复引用只留一行
    seen.add(ref.dataset.n);
    el.innerHTML = `<span class="no">${ref.dataset.n}</span><span class="note-text">${noteOf(ref).innerHTML}</span>`;
    el.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
    el.addEventListener("click", (e) => {
      if (!e.target.closest("a")) toggle(ref);
    });
    side.append(el);
    return { ref, el };
  });

  const wide = () => getComputedStyle(side).display !== "none";

  // 注号多在段末，旁注从所在段落的段首排起，放不下再往下顺延
  function place() {
    if (!wide()) return;
    const top = side.getBoundingClientRect().top;
    let floor = 0;
    items
      .map(({ ref, el }) => [el, ref.closest("p, li").getBoundingClientRect().top - top + 6, el.offsetHeight + 12])
      .forEach(([el, want, size]) => {
        const at = Math.max(want, floor);
        el.style.top = at + "px";
        floor = at + size;
      });
  }

  function closeAll() {
    text.querySelectorAll(".inline-note").forEach((n) => n.remove());
    items.forEach(({ ref, el }) => {
      ref.classList.remove("on");
      el.classList.remove("on");
    });
  }

  function toggle(ref) {
    const item = items.find((i) => i.ref === ref);
    const open = ref.classList.contains("on");
    closeAll();
    if (!open) {
      ref.classList.add("on");
      item.el.classList.add("on");
      if (!wide()) {
        const box = document.createElement("div");
        box.className = "inline-note";
        box.innerHTML = noteOf(ref).innerHTML;
        ref.closest("p").after(box);
      }
    }
    place();
  }

  refs.forEach((ref) =>
    ref.addEventListener("click", (e) => {
      e.preventDefault();
      toggle(ref);
    })
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeAll(); place(); }
  });

  // 字号
  const buttons = [...document.querySelectorAll(".size-toggle button")];
  function setSize(size) {
    root.dataset.size = size;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === size)));
    try { localStorage.setItem("text-size", size); } catch {}
    place();
  }
  buttons.forEach((b) => b.addEventListener("click", () => setSize(b.dataset.size)));
  setSize(root.dataset.size || "m");

  // 目次
  const toc = document.querySelector(".toc");
  const narrow = matchMedia("(max-width: 1240px)");
  const fold = () => (toc.open = !narrow.matches);
  narrow.addEventListener("change", fold);
  fold();
  toc.querySelector("summary").addEventListener("click", (e) => {
    if (!narrow.matches) e.preventDefault();
  });
  const links = [...toc.querySelectorAll("a")];
  const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
  function mark() {
    let k = 0;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.3) k = i; });
    links.forEach((a, i) => (i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }
  addEventListener("scroll", mark, { passive: true });
  mark();

  // 回到顶部：往下读过一屏才出现
  const up = document.querySelector(".to-top");
  const showUp = () => up.classList.toggle("visible", scrollY > innerHeight);
  addEventListener("scroll", showUp, { passive: true });
  up.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.querySelector(".name").focus({ preventScroll: true });
  });
  showUp();

  new ResizeObserver(place).observe(text);
  document.fonts.ready.then(place);
})();
