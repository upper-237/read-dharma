// 访问统计：向 GoatCounter 报一次访问。不用官方脚本，因为它会把网址参数一起发出去，里面有读者的搜索词。
const endpoint = document.body.dataset.analytics;
const skipped = () => { try { return localStorage.getItem("skipgc") === "t"; } catch { return false; } };

// 站长不想统计自己：在网址末尾加 #toggle-goatcounter 打开一次，再打开一次恢复
if (location.hash === "#toggle-goatcounter") {
  const skip = !skipped();
  try {
    skip ? localStorage.setItem("skipgc", "t") : localStorage.removeItem("skipgc");
    alert(skip ? "这个浏览器的访问不再计入统计。" : "这个浏览器的访问恢复计入统计。");
  } catch {
    alert("浏览器禁止了本地存储，设置没有保存。");
  }
}

const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);

function count() {
  // 站外来源只取网址主体，站内跳转不发
  let from = "";
  try {
    const ref = new URL(document.referrer);
    if (ref.origin !== location.origin) from = ref.origin + ref.pathname;
  } catch { /* 没有来源 */ }
  const data = new URLSearchParams({ p: location.pathname, t: document.title, s: screen.width, rnd: Math.random().toString(36).slice(2, 7) });
  if (from) data.set("r", from);
  navigator.sendBeacon?.(`${endpoint}?${data}`);
}

if (endpoint && !local && !navigator.webdriver && !skipped()) {
  // 后台打开的标签页，等读者真正看到时才算
  if (document.visibilityState === "visible") count();
  else {
    document.addEventListener("visibilitychange", function seen() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", seen);
      count();
    });
  }
}
