// 留言：快滚动到文末时才载入 Twikoo，不拖慢正文。
const section = document.querySelector(".comments");
const box = section.querySelector(".comments-box");

async function load() {
  const status = box.querySelector(".comments-status");
  try {
    // 先确认留言服务可用，连不上时给出说明，不留一个坏掉的输入框
    const probe = await fetch(section.dataset.server, { signal: AbortSignal.timeout(15000) });
    if (!probe.ok) throw new Error(`HTTP ${probe.status}`);
    const { default: twikoo } = await import("twikoo");
    const root = document.createElement("div");
    root.id = "twikoo";
    box.replaceChildren(root);
    await twikoo.init({ envId: section.dataset.server, el: root, path: section.dataset.path, lang: "zh-CN" });
  } catch (error) {
    console.warn("留言载入失败", error);
    const again = Object.assign(document.createElement("button"), { type: "button", className: "clear", textContent: "重试" });
    again.addEventListener("click", () => {
      box.innerHTML = '<p class="meta comments-status">正在载入留言……</p>';
      load();
    });
    const note = status ?? Object.assign(document.createElement("p"), { className: "meta comments-status" });
    note.textContent = "留言暂时载入不了，不影响阅读正文。";
    box.replaceChildren(note, again);
  }
}

new IntersectionObserver(
  (entries, observer) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    load();
  },
  { rootMargin: "600px" },
).observe(section);
