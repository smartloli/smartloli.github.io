const $ = (s) => document.getElementById(s),
  all = (s) => [...document.querySelectorAll(s)],
  root = document.documentElement,
  frame = document.querySelector("iframe"),
  box = $("showcase");
const paths = {
  world: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M19 5 5 19",
  monitor: "M4 3h16q2 0 2 2v11H2V5q0-2 2-2ZM12 16v5m-4 0h8",
  moon: "M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  stars: "M10 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 1v6m-3-3h6",
  play: "M5 4Q5 2 7 3L20 11Q21.5 12 20 13L7 21Q5 22 5 20Z",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  pulse: "M1 12h6l4-9 4 18 3-9h5",
  warning: "M11 4q1-2 2 0l9 15q1 2-2 2H4q-3 0-2-2ZM12 9v5m0 3v.2",
  terminal: "M3 5l7 7-7 7m10 0h8",
  book: "M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  copy: "M9 9h12v12H9ZM5 15H3V3h12v2",
  people: "M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM1 21v-1q0-5 7-5t7 5v1M16 4q6 4 0 8m2 4q5 0 5 5",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
  (k === "play" ? "currentColor" : "none") +
  '" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  paths[k] +
  '"/></svg>';
all("i[data-i]").forEach((i) => (i.outerHTML = icon(i.dataset.i)));
const get = (k) => {
    try {
      return localStorage.getItem("portal-" + k);
    } catch {}
  },
  save = (k, v) => {
    try {
      localStorage.setItem("portal-" + k, v);
    } catch {}
  };
let lang = get("lang") === "en" ? "en" : "zh-CN",
  theme = ["light", "dark"].includes(get("theme")) ? get("theme") : "system",
  expanded = false,
  lastFocus,
  scrollTopY = 0;
const tell = (route) => frame.contentWindow.postMessage({ theme, route }, "*");
function appearance() {
  root.lang = lang;
  root.dataset.theme = theme;
  document.title =
    lang === "en" ? "EFAK v6.0.0 — Kafka monitoring with AI" : "EFAK v6.0.0 — Kafka 智能监控与诊断";
  $("appearance").innerHTML = icon(theme === "system" ? "monitor" : theme === "light" ? "sun" : "moon");
  $("appearance").title =
    lang === "en"
      ? "Theme · " + theme
      : "切换主题 · " + { dark: "深色", light: "浅色", system: "跟随系统" }[theme];
  $("appearance").setAttribute("aria-label", $("appearance").title);
  all("#picker button[data-theme]").forEach((b) => b.setAttribute("aria-checked", b.dataset.theme === theme));
  tell();
}
function menus(a = false, b = false) {
  $("picker").hidden = !a;
  $("appearance").setAttribute("aria-expanded", a);
  $("nav").classList.toggle("open", b);
  $("mobile").setAttribute("aria-expanded", b);
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#appearance")) menus($("picker").hidden);
  else if (e.target.closest("#mobile")) menus(false, !$("nav").classList.contains("open"));
  else menus();
});
$("locale").onclick = () => {
  lang = lang === "en" ? "zh-CN" : "en";
  save("lang", lang);
  appearance();
};
all("#picker button[data-theme]").forEach(
  (b) =>
    (b.onclick = () => {
      theme = b.dataset.theme;
      save("theme", theme);
      appearance();
    }),
);
$("changelog").onclick = () => $("news").showModal();
$("dismiss").onclick = () => $("news").close();
$("news").onclick = (e) => {
  if (e.target === $("news")) $("news").close();
};
// 粒子背景在离开视口或用户暂停时停止绘制。
function particleStream() {
  const canvas = $("stream"),
    ctx = canvas.getContext("2d"),
    motion = $("motion");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"),
    dark = matchMedia("(prefers-color-scheme: dark)");
  const tau = 2 * Math.PI,
    { sin, cos, min, max } = Math;
  let elapsed = 0,
    raf = 0,
    last = 0,
    visible = true,
    w,
    h,
    extent,
    mid,
    amplitude,
    rows,
    cols,
    ink,
    small;
  let preference = get("motion") || "auto";
  const paused = () => preference === "off" || (preference === "auto" && reduce.matches);
  function label() {
    motion.innerHTML =
      (paused()
        ? icon("play")
        : '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>') +
      (paused()
        ? "<zh>播放粒子动画</zh><en>Play particles</en>"
        : "<zh>暂停粒子动画</zh><en>Pause particles</en>");
  }
  let seed = 3926;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spray = Array.from({ length: 300 }, () => [random(), random(), random(), random(), random()]);
  function measure() {
    const rect = canvas.getBoundingClientRect(),
      actions = document.querySelector(".actions").getBoundingClientRect();
    const d = min(2, devicePixelRatio || 1, Math.sqrt(3200000 / max(1, rect.width * rect.height)));
    w = rect.width;
    h = rect.height;
    small = w < 760;
    if (!w || !h) return;
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    extent = w * 0.478;
    mid = actions.top - rect.top + actions.height * 0.5 + (small ? 53 : 24);
    amplitude = small ? min(w * 0.118, 63) : min(163, w * 0.106);
    rows = small ? 23 : 40;
    cols = Math.ceil(min(162, extent / (small ? 4.3 : 5.5)));
    ink = getComputedStyle(canvas).color;
    draw();
  }
  const clip = (v) => min(1, max(0, v));
  function draw() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    const t = elapsed,
      px = small ? 0.77 : 1;
    const fade = small ? 0.37 : 0.28;
    for (let side = 0; side < 2; side++) {
      const phase = (side ? 1.5 : 0.1) + sin(t * 0.42 + side) * 0.48;
      const y0 = mid + (side ? -1 : 1) * amplitude * 0.032;
      const lane = (u, v) =>
        y0 +
        amplitude *
          ((0.41 + v * 0.16) * sin(7.9 * u - 2.1 * v + phase - 1.33) +
            (v - 0.5) * (0.9 + 0.33 * cos(6.9 * u + t * 0.52 + side)) +
            0.16 * cos(11 * u + v * 3 + t * 0.6 + side) +
            0.54 * u);
      for (let j = 0; j < rows; j++) {
        const v = j / (rows - 1),
          speed = 0.029 + 0.009 * sin(v * 3.5 + side),
          offset = (j * 0.117 + t * speed * cols) % 1;
        const opacity = (0.77 - 0.52 * v + 0.1 * cos(v * 9 + t * 0.53)) * (small ? 0.88 : 1);
        const rad = px * (1.2 - 0.53 * v + 0.13 * cos(j * 0.35 + t * 0.44));
        for (let i = 0; i < cols; i++) {
          const u = (i + offset) / cols;
          const x = side ? w - extent * u : extent * u,
            y = lane(u, v);
          let alpha =
            opacity * (1 - clip((u - fade) / (1 - fade)) ** 1.06) * clip((x + 3) / 5) * clip((w + 3 - x) / 5);
          if (y < mid - 29) alpha *= 1 - clip((u - 0.28) * 6) * clip((mid - y - 29) / 46);
          if (alpha < 0.025) continue;
          const r = rad * (0.87 + 0.18 * sin(u * 13 + v * 4 - t * 1.3));
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, tau);
          ctx.fill();
        }
      }
      for (let i = side; i < (small ? 108 : 300); i += 2) {
        const [a, b, c, e, f] = spray[i],
          u = (a + t * (0.022 + e * 0.054)) % 1;
        const x = side ? w - u * extent : u * extent;
        const y = lane(u, b) + amplitude * ((c - 0.5) * 1.55 + 0.16 * sin(t * 0.73 + a * 26));
        const alpha =
          (1 - clip((u - 0.26) * 6) * clip((mid - y - 29) / 46)) *
          clip((0.72 - u) * 2) *
          (0.15 + 0.46 * f) *
          (0.65 + 0.35 * sin(t * 1.3 + e * 20));
        if (alpha < 0.02) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, px * (0.55 + e * 1.35), 0, tau);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  function frameAt(now) {
    if (!last || now - last >= 1000 / 30 - 1) {
      if (last) elapsed += min(65, now - last) * 0.001;
      draw();
      last = now;
    }
    raf = requestAnimationFrame(frameAt);
  }
  function sync() {
    cancelAnimationFrame(raf);
    last = 0;
    label();
    if (!visible || document.hidden || expanded || $("news").open) return;
    measure();
    if (!paused()) raf = requestAnimationFrame(frameAt);
  }
  motion.onclick = () => {
    preference = paused() ? "on" : "off";
    save("motion", preference);
    sync();
  };
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener("change", () => {
    preference = "auto";
    save("motion", "auto");
    sync();
  });
  dark.addEventListener("change", sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["lang", "data-theme"] });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(sync).observe($("news"), { attributes: true, attributeFilter: ["open"] });
  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(sync);
    resizeObserver.observe(canvas);
    resizeObserver.observe(document.querySelector(".lead"));
  } else window.addEventListener("resize", sync);
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    }).observe(canvas);
  sync();
}
particleStream();

// 预览按比例缩放，展开后由控制台自行适配屏幕。
function resize() {
  let mobile = box.clientWidth < 600,
    width = mobile ? 416 : 1160,
    zoom = box.clientWidth / width;
  if (expanded) {
    box.style.height = "";
    frame.style.cssText = "";
    return;
  }
  let height = mobile ? 635 : 535;
  box.style.height = height * zoom + "px";
  frame.style.cssText = "width:" + width + "px;height:" + height + "px;transform:scale(" + zoom + ")";
}
let demoRoute = "mini";
function launch(route) {
  demoRoute = route;
  scrollTopY = window.scrollY;
  lastFocus = document.activeElement;
  expanded = true;
  box.classList.add("expanded");
  document.body.classList.add("playing");
  for (const el of document.querySelectorAll(".lead,main>section,footer,.caption")) el.inert = true;
  frame.tabIndex = 0;
  resize();
  tell(route);
  $("exit").focus({ preventScroll: true });
}
function exit() {
  if (!expanded) return;
  expanded = false;
  document.body.classList.remove("playing");
  box.classList.remove("expanded");
  for (const el of document.querySelectorAll(".lead,main>section,footer,.caption")) el.inert = false;
  frame.tabIndex = -1;
  resize();
  tell("mini");
  lastFocus?.focus({ preventScroll: true });
  window.scrollTo({ top: scrollTopY, behavior: "instant" });
}
$("exit").onclick = exit;
addEventListener("message", (e) => {
  if (e.source === frame.contentWindow && e.data === "exit-efak") exit();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    exit();
    menus();
  }
});
all("[data-open]").forEach((b) => (b.onclick = () => launch(b.dataset.open)));
addEventListener("resize", resize);
// 等待沙盒内的演示页面加载后，同步主题和预览状态。
frame.onload = () => {
  resize();
  tell(expanded ? demoRoute : "mini");
};
// 本地文件已由浏览器隔离，允许加载同目录的演示资源。
if (location.protocol === "file:") frame.sandbox.add("allow-same-origin");
frame.src = "demo.html";
appearance();
resize();
// 使用与控制台一致的快照，条形长度按当前指标的上限换算。
function exampleRow(name, value, width) {
  return (
    '<div class="minirow">' +
    name +
    "<b>" +
    value +
    '</b><div><i style="width:' +
    width +
    '%"></i></div></div>'
  );
}
$("memory").innerHTML = sample.brokers
  .map((b, i) => exampleRow("broker-0" + (i + 1), b.memory + "%", b.memory))
  .join("");
$("lags").innerHTML = sample.groups
  .filter((g) => g.topic === "orders.created")
  .map((g) => exampleRow(g.name, g.lag.toLocaleString("en-US"), (g.lag / sample.groups[0].lag) * 100))
  .join("");
const folds = all(".fold");
function focusFeature(i) {
  folds.forEach((f, j) => {
    f.classList.toggle("on", i === j);
    f.firstElementChild.setAttribute("aria-expanded", i === j);
    all(".scene")[j].hidden = i !== j;
  });
}
folds.forEach((f, i) => (f.firstElementChild.onclick = () => focusFeature(i)));
focusFeature(0);
const tabs = all(".tabs button");
// 各安装方式分别维护命令，避免把旧版仓库的启动方式用于新版安装包。
const commands = {
  run: "bash efak-ai-6.0.0.run",
  tar: "tar -xzf efak-ai-6.0.0.tar.gz\ncd efak-ai-6.0.0\n./install.sh",
  local: "./install.sh --local",
  build: "bash build-package.sh",
};
function install(i) {
  const panel = tabs[i].dataset.panel;
  tabs.forEach((b, j) => {
    b.tabIndex = i === j ? 0 : -1;
    b.setAttribute("aria-selected", i === j);
    $(b.dataset.panel).hidden = i !== j;
  });
  $("commands").hidden = panel === "archive";
  $("cmd").textContent = commands[panel] || "";
  clearTimeout(to);
  $("copy").innerHTML = normal;
}
const normal = $("copy").innerHTML;
let to;
tabs.forEach((b, i) => (b.onclick = () => install(i)));
// 点击下载后同步切换命令，避免复制另一种安装包的步骤。
all("[data-package]").forEach((link) => {
  link.addEventListener("click", () =>
    install(tabs.findIndex((tab) => tab.dataset.panel === link.dataset.package)),
  );
});
install(0);
all('a[href="#download"]').forEach((a) => (a.onclick = () => install(0)));
$("start").addEventListener("click", () => $("news").close());
// 键盘用户可用方向键切换安装方式。
document.querySelector(".tabs").onkeydown = (e) => {
  const next = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!next) return;
  e.preventDefault();
  const i = (tabs.indexOf(e.target) + next + tabs.length) % tabs.length;
  install(i);
  tabs[i].focus();
};
function revealAuthor() {
  if (location.hash === "#about") document.querySelector("#about details").open = true;
}
addEventListener("hashchange", revealAuthor);
revealAuthor();
$("copy").onclick = async () => {
  const txt = $("cmd").textContent;
  try {
    await navigator.clipboard.writeText(txt);
  } catch {
    let a = document.createElement("textarea");
    a.value = txt;
    document.body.append(a);
    a.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    a.remove();
    if (!ok) {
      prompt(lang === "en" ? "Copy commands" : "复制命令", txt);
      return;
    }
  }
  $("copy").textContent = lang === "en" ? "Copied" : "已复制";
  clearTimeout(to);
  to = setTimeout(() => ($("copy").innerHTML = normal), 1800);
};
all('a[href^="http"]').forEach((a) => {
  a.target = "_blank";
  a.rel = "noopener noreferrer";
});
