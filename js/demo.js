"use strict";
const $ = (s) => document.getElementById(s),
  root = document.documentElement,
  app = $("dashboard"),
  nl = (n) => n.toLocaleString("en-US"),
  p2 = (n) => String(n).padStart(2, "0");
const paths = {
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  moon: "M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z",
  monitor: "M4 3h16q2 0 2 2v11H2V5q0-2 2-2ZM12 16v5m-4 0h8",
  eye: "M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  hide: "M3 3l18 18M9 5q8-2 13 7l-3 4M6 7l-4 5q6 10 15 6M9 10q-1 5 5 5",
  home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  server:
    "M4 3h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM4 14h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1ZM7 6.5h1m-1 11h1",
  topic: "M12 3 2 8l10 5 10-5-10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5",
  parts: "M3 5h18v14H3ZM9 5v14M15 5v14",
  group: "M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM1 21v-1q0-5 7-5t7 5v1M16 4q6 4 0 8m2 4q5 0 5 5",
  bell: "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0",
  star: "M10 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 2v6m-3-3h6",
  logout: "M10 4H4v16h6M9 12h13m-5-5 5 5-5 5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  panel: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM9 3v18",
  chev: "M6 9l6 6 6-6",
  right: "M9 6l6 6-6 6",
  check: "M4 12l5 5L20 6",
  x: "M6 6l12 12M6 18 18 6",
  refresh: "M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6",
  warn: "M11 4q1-2 2 0l9 15q1 2-2 2H4q-3 0-2-2ZM12 9v5m0 3v.2",
  bad: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v6m0 3v.3",
  ok: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6",
  disk: "M3 16l3-12h12l3 12v4H3ZM3 14h18M7 17h1",
  cpu: "M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  ram: "M2 6h20v12H2ZM6 10v4m4-4v4m4-4v4m4-4v4M6 18v2m6-2v2m6-2v2",
  menu: "M3 6h18M3 12h18M3 18h18",
};
const I = (key, cl = "") =>
  '<svg class="icon ' +
  cl +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[key] +
  '"/></svg>';
const B = (a, t, c = "btn", tip = "") =>
    '<button type="button" data-do="' +
    a +
    '" class="' +
    c +
    '" ' +
    (tip ? 'title="' + tip + '" aria-label="' + tip + '"' : "") +
    ">" +
    t +
    "</button>",
  ib = (a, k, t) => B(a, I(k), "ib", t);
const themes = { system: ["monitor", "跟随系统"], light: ["sun", "浅色"], dark: ["moon", "深色"] };
const clusters = [
  ["prod-kafka-01", 12, 286, 1848, 64, 42, 68, 76, 1],
  ["prod-kafka-02", 8, 172, 960, 42, 36, 56, 63, 0.65],
  ["staging-kafka", 3, 48, 192, 12, 19, 32, 28, 0.2],
];
const names = [
  "order-events",
  "user-activity",
  "payment-events",
  "gateway-logs",
  "inventory-sync",
  "notification",
  "search-events",
  "audit-log",
  "recommendation",
  "device-session",
  "billing-events",
  "product-updates",
];
const consumers = [
  "order-processor",
  "user-analytics",
  "payment-sync",
  "log-pipeline",
  "inventory-worker",
  "push-service",
  "search-indexer",
  "audit-archive",
  "recommend-rank",
  "session-worker",
  "billing-report",
  "product-cache",
];
let ci = 0,
  view = "home",
  range = 60,
  mode = 0,
  epoch = 0,
  at = Date.now(),
  auto = false,
  timer,
  toastTimer,
  hiddenSeries = -1,
  selected = null,
  query = "",
  filter = "all",
  page = 0,
  read = new Set(),
  prevFocus,
  menuFrom;
const C = () => clusters[ci],
  clock = (time = at, seconds = true) => new Date(time).toTimeString().slice(0, seconds ? 8 : 5);
const states = { bad: "严重", warn: "预警", ok: "正常" };
const status = (s, text = states[s], badge = true) =>
  '<span class="status ' + s + (badge ? " statebadge" : "") + '"><i class="dot"></i>' + text + "</span>";
const links = {
  home: ["home", "集群概览"],
  brokers: ["server", "Broker 节点"],
  topics: ["topic", "主题管理"],
  groups: ["group", "消费组"],
  partitions: ["parts", "分区详情"],
  alerts: ["bell", "告警中心"],
};
const ranges = { 15: "近 15 分钟", 60: "近 1 小时", 360: "近 6 小时", 1440: "近 24 小时" };
const indexed = (list, i) =>
  list[i % list.length] + (i >= list.length ? "-" + p2(Math.floor(i / list.length)) : "");
const numTopics = () => C()[2],
  np = (i) => Math.floor(C()[3] / numTopics()) + (i < C()[3] % numTopics() ? 1 : 0);
const lag = (i) =>
  Math.max(
    0,
    Math.round(
      ([28460, 12832, 4290, 860, 340, 148, 94, 62][i] ?? Math.max(0, 60 - i)) *
        [1, 0.42, 0.013][ci] *
        (1 + 0.018 * Math.sin(epoch * 0.85 + i) * Math.min(1, epoch)),
    ),
  );
const health = (i) => (lag(i) > 20000 ? "bad" : lag(i) > 10000 ? "warn" : "ok");
function alerts() {
  let items = [0, 1]
    .filter((i) => health(i) !== "ok")
    .map((i) => ({
      s: health(i),
      t: i ? "消费积压超过预警线" : "消费积压超过严重阈值",
      name: consumers[i],
      for: "groups",
      n: i,
      time: i ? 8 : 2,
    }));
  if (ci === 0)
    items.push({ s: "warn", t: "磁盘使用率超过 80%", name: "broker-03", for: "brokers", n: 2, time: 16 });
  return items.map((x, i) => ({ ...x, id: ci + "-" + i, index: i }));
}
const unread = () => alerts().filter((x) => !read.has(x.id)).length;
function resource(j, i) {
  let base = C()[j + 5];
  return (
    base +
    (i == null || (C()[1] % 2 === 1 && i === C()[1] - 1)
      ? 0
      : (i % 2 ? -1 : 1) * (j === 2 ? (i === 2 ? 7 : 2) : 3 + ((Math.floor(i / 2) + j) % 5)))
  );
}
function nav() {
  const item = (k) =>
    B(
      "nav:" + k,
      I(links[k][0]) +
        '<span class="txt">' +
        links[k][1] +
        "</span>" +
        (k === "alerts" && unread() ? '<span class="count">' + unread() + "</span>" : ""),
      "navitem" + (view === k ? " active" : ""),
      links[k][1],
    );
  $("nav").innerHTML =
    '<div class="section">监控</div>' +
    ["home", "brokers", "topics", "partitions", "groups"].map(item).join("") +
    '<div class="section">运维</div>' +
    item("alerts") +
    B("ai", I("star") + '<span class="txt">AI 诊断</span>', "navitem", "AI 诊断");
  $("railbottom").innerHTML = "";
}
function topbar() {
  $("top").innerHTML =
    '<div class="row">' +
    ib("fold", innerWidth <= 960 ? "menu" : "panel", "展开或折叠导航") +
    '<i class="sep"></i>' +
    B("cluster", I("server") + C()[0] + I("chev"), "cluster", "切换集群") +
    '</div><div class="tools">' +
    B("search", I("search") + "<span>搜索</span><kbd>⌘ K</kbd>", "searchbtn", "全局搜索") +
    '<i class="sep hide-sm"></i>' +
    B("nav:alerts", I("bell") + (unread() ? '<i class="notice"></i>' : ""), "ib", "告警中心") +
    "" +
    "</div>";
}
function spark(j) {
  const values = Array.from({ length: 28 }, (_, i) =>
    Math.round(
      24 -
        i * 0.39 +
        4 * Math.sin(i * 0.55 + j * 1.7) +
        3 * Math.cos(i * 1.75 + ci + j) +
        2 * Math.sin(i * 2.6 + j),
    ),
  );
  let path = values.map((v, i) => (i ? "L" : "M") + i * 4 + " " + v).join(" ");
  return (
    '<svg class="spark" viewBox="0 0 108 40" preserveAspectRatio="none"><defs><linearGradient id="s' +
    j +
    '" x2="0" y2="1"><stop stop-color="var(--blue)" stop-opacity=".16"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs><path d="' +
    path +
    'V40H0Z" fill="url(#s' +
    j +
    ')"/><path d="' +
    path +
    '" stroke="var(--blue)" stroke-width="1.7" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
  );
}
function stats() {
  const c = C(),
    a = alerts().filter((x) => x.for === "groups").length;
  return (
    '<div class="stats">' +
    [
      ["brokers", "在线 Broker", c[1] + " <span>/ " + c[1] + "</span>", status("ok", "全部在线", false)],
      ["topics", "主题总数", c[2], "Topic"],
      ["partitions", "分区总数", nl(c[3]), "离线分区 0"],
      [
        "groups",
        "消费组",
        c[4],
        a ? status("warn", a + " 个积压告警", false) : status("ok", "消费正常", false),
      ],
    ]
      .map(([k, title, val, sub], i) =>
        B(
          "nav:" + k,
          '<div class="row">' +
            I(links[k][0]) +
            title +
            '</div><div class="value">' +
            val +
            "</div><small>" +
            sub +
            "</small>" +
            spark(i),
          "card stat",
          links[k][1],
        ),
      )
      .join("") +
    "</div>"
  );
}
function resources() {
  return (
    '<section class="card pad resource"><div class="between ctitle"><h2>资源使用率</h2>' +
    B("nav:brokers", "查看节点" + I("right"), "textbtn") +
    '</div><div class="meters">' +
    ["CPU", "内存", "磁盘"]
      .map(
        (n, j) =>
          '<div><div class="between"><span class="row">' +
          I(["cpu", "ram", "disk"][j], "smicon") +
          n +
          "</span><b>" +
          resource(j) +
          '%</b></div><div class="meter"><i style="width:' +
          resource(j) +
          "%;background:" +
          (resource(j) >= 75 ? "var(--ref-orange)" : "var(--ink)") +
          '"></i></div></div>',
      )
      .join("") +
    "</div><footer>" +
    I("server") +
    "全部 " +
    C()[1] +
    " 个 Broker 的平均值</footer></section>"
  );
}
const write = [
  5.1, 5.7, 5.6, 6.7, 6.2, 7.4, 6.8, 7.3, 6.2, 5.4, 5.7, 5.3, 5.9, 7.2, 8.7, 8.4, 9.1, 8.5, 9.6, 9.3, 10.7,
  9.4, 8.2, 8.4, 7.8, 8.3, 7.2, 6.7, 7.1, 6.6, 7.8, 8.1, 9.4, 10.4, 10.1, 10.6, 11.9, 10.7, 11.1, 9.3, 8.9,
  9.4, 8.1, 8.3, 8.6, 9.7, 8.9, 9.1, 10.1, 10.4, 9.9, 11.2, 10.7, 12.1, 13.4, 12.4, 11.7, 11.9, 10.8, 11.3,
  12.48,
];
function chart() {
  if (!$("plot") || app.hidden) return;
  const plot = $("plot"),
    w = plot.clientWidth,
    h = plot.clientHeight,
    l = 40,
    r = w - 21,
    t = 12,
    b = h - 28,
    unit = mode ? "MB/s" : "万条/s",
    mult = mode ? 10 : 1,
    scale = C()[8],
    top = 16 * scale * mult;
  const vals = [0, 1].map((j) =>
    write.map((_, i) => {
      const base = write[(i + epoch + { 15: 9, 60: 0, 360: 18, 1440: 32 }[range] + ci * 4) % 61];
      return (
        (base * (j ? 0.71 + 0.055 * Math.sin((i + epoch) * 0.4) : 1) +
          (j ? 0.65 * Math.sin(i * 1.53) : 0) +
          (mode ? 0.76 * Math.sin(i * 0.8) : 0)) *
        mult *
        scale
      );
    }),
  );
  const x = (i) => l + ((r - l) * i) / 60,
    y = (v) => b - ((b - t) * v) / top,
    time = (i) => clock(at - (60 - i) * range * 1000, false),
    fmt = (v) => v.toFixed(mode ? 1 : 2);
  $("legend").innerHTML = ["写入", "读取"]
    .map((name, j) =>
      B(
        "line:" + j,
        "<i></i>" + name + " <b>" + fmt(vals[j][60]) + "</b> " + unit,
        hiddenSeries === j ? "off" : "",
        "显示或隐藏" + name,
      ),
    )
    .join("");
  let g =
    '<defs><linearGradient id="grad" x2="0" y2="1"><stop stop-color="var(--blue)" stop-opacity=".17"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs>';
  for (let k = 0; k <= 4; k++) {
    let v = (k * top) / 4;
    g +=
      '<path d="M' +
      l +
      " " +
      y(v) +
      "H" +
      r +
      '" stroke="var(--line)" stroke-dasharray="4 4"/><text x="' +
      (l - 10) +
      '" y="' +
      (y(v) + 4) +
      '" text-anchor="end">' +
      Number(v.toFixed(1)) +
      "</text>";
  }
  for (let i = 0; i <= 60; i += w < 465 ? 20 : 10)
    g += '<text x="' + x(i) + '" y="' + (h - 4) + '" text-anchor="middle">' + time(i) + "</text>";
  vals.forEach((points, j) => {
    if (hiddenSeries === j) return;
    let d = "M" + l + " " + y(points[0]);
    for (let i = 1; i <= 60; i++) {
      let mid = (x(i - 1) + x(i)) / 2;
      d +=
        "C" + mid + " " + y(points[i - 1]) + " " + mid + " " + y(points[i]) + " " + x(i) + " " + y(points[i]);
    }
    if (!j) g += '<path d="' + d + "V" + b + "H" + l + 'Z" fill="url(#grad)"/>';
    g +=
      '<path d="' +
      d +
      '" fill="none" stroke="' +
      (j ? "var(--dim)" : "var(--blue)") +
      '" stroke-width="' +
      (j ? "1.7" : "2.2") +
      '" ' +
      (j ? 'stroke-dasharray="5 4"' : "") +
      "/>";
  });
  plot.innerHTML =
    '<svg font-size="11" fill="var(--dim)" role="img" aria-label="写入和读取趋势">' +
    g +
    '<g id="cursor"></g></svg><div class="hoverbox" id="hover" hidden></div>';
  plot.onpointermove = plot.onpointerdown = (e) => {
    const i = Math.min(
        60,
        Math.max(0, Math.round(((e.clientX - plot.getBoundingClientRect().left - l) * 60) / (r - l))),
      ),
      xx = x(i);
    $("cursor").innerHTML =
      '<path stroke="var(--muted)" d="M' +
      xx +
      " " +
      t +
      "V" +
      b +
      '"/>' +
      vals
        .map((a, j) =>
          j === hiddenSeries
            ? ""
            : '<circle cx="' +
              xx +
              '" cy="' +
              y(a[i]) +
              '" r="4.5" fill="' +
              (j ? "var(--dim)" : "var(--blue)") +
              '" stroke="var(--surf)" stroke-width="2"/>',
        )
        .join("");
    const q = $("hover");
    q.hidden = false;
    q.innerHTML =
      "<b>" +
      time(i) +
      "</b>" +
      vals
        .map((a, j) =>
          j === hiddenSeries
            ? ""
            : "<div>" + (j ? "读取" : "写入") + "　" + fmt(a[i]) + " " + unit + "</div>",
        )
        .join("");
    q.style.left =
      Math.max(0, Math.min(w - q.offsetWidth, xx > w / 2 ? xx - q.offsetWidth - 11 : xx + 11)) + "px";
  };
  plot.onpointerleave = () => {
    $("cursor").innerHTML = "";
    $("hover").hidden = true;
  };
}
function traffic() {
  return (
    '<section class="card pad"><div class="between ctitle"><h2>消息吞吐趋势</h2><div class="switch">' +
    ["消息量", "流量"].map((s, i) => B("mode:" + i, s, i === mode ? "chosen" : "")).join("") +
    '</div></div><div class="legend" id="legend"></div><div class="plot" id="plot"></div></section>'
  );
}
const rightLink = (k) => B("nav:" + k, "查看全部" + I("right"), "textbtn");
function data(k, i) {
  const c = C(),
    id = "broker-" + p2(i + 1),
    topic = indexed(names, i),
    group = indexed(consumers, i);
  if (k === "brokers")
    return [
      id,
      Math.floor((c[3] * 3) / c[1]) + (i < (c[3] * 3) % c[1] ? 1 : 0),
      ...[0, 1, 2].map((j) => resource(j, i) + "%"),
      resource(2, i) >= 80 ? "warn" : "ok",
    ];
  if (k === "topics") return [topic, np(i), 3, "7 天", nl(Math.round((42000 * c[8]) / (i + 1))), "ok"];
  if (k === "groups") return [group, topic, Math.min(np(i), [4, 3, 6, 2][i % 4]), nl(lag(i)), health(i)];
  if (k === "alerts") {
    const a = alerts()[i];
    return [a.t, a.name, clock(at - a.time * 60000), read.has(a.id) ? "已读" : "未读", a.s];
  }
  let n = 0,
    u = i;
  while (u >= np(n)) {
    u -= np(n);
    n++;
  }
  return [
    indexed(names, n) + " / " + u,
    "broker-" + p2((i % c[1]) + 1),
    "3 / 3",
    nl(4381941 + 32983 * i),
    "ok",
  ];
}
const fields = {
  brokers: ["节点", "副本数", "CPU", "内存", "磁盘", "状态"],
  topics: ["主题", "分区数", "副本因子", "保留时长", "磁盘 (MB)", "状态"],
  groups: ["消费组", "主题", "成员数", "积压消息", "状态"],
  partitions: ["主题 / 分区", "Leader", "ISR / 副本", "末端偏移量", "状态"],
  alerts: ["告警", "关联对象", "触发时间", "阅读状态", "级别"],
};
function all(k) {
  return Array.from(
    {
      length: {
        brokers: C()[1],
        topics: C()[2],
        partitions: C()[3],
        groups: C()[4],
        alerts: alerts().length,
      }[k],
    },
    (_, i) => i,
  );
}
function table(k, list, mini = false) {
  if (!list.length)
    return (
      '<div class="empty">' +
      I(k === "alerts" ? "ok" : "search") +
      (k === "alerts" && !alerts().length ? "暂无告警" : "没有匹配的记录") +
      "</div>"
    );
  function cells(a, tag, head = false) {
    return a
      .map((z, j) =>
        mini && j === 2
          ? ""
          : "<" +
            tag +
            ' class="' +
            (mini && j === 1 ? "hide-mid " : "") +
            (k === "groups" && j === 3 ? "num" : "") +
            '">' +
            (head || j !== a.length - 1 ? z : status(z)) +
            "</" +
            tag +
            ">",
      )
      .join("");
  }
  return (
    '<div class="scroll"><table><thead><tr>' +
    cells(fields[k], "th", true) +
    "</tr></thead><tbody>" +
    list
      .map(
        (i) => '<tr tabindex="0" data-do="detail:' + k + ":" + i + '">' + cells(data(k, i), "td") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function overview() {
  return (
    stats() +
    '<div class="grid">' +
    traffic() +
    resources() +
    '<section class="card"><div class="between titlepad"><h2>消费积压 Top 5</h2>' +
    rightLink("groups") +
    "</div>" +
    table(
      "groups",
      all("groups")
        .sort((a, b) => lag(b) - lag(a))
        .slice(0, 5),
      true,
    ) +
    '</section><section class="card"><div class="between titlepad"><h2>最新告警</h2>' +
    rightLink("alerts") +
    "</div>" +
    (alerts()
      .map((a) =>
        B(
          "detail:alerts:" + a.index,
          '<div class="name"><span class="' +
            a.s +
            '">' +
            I(a.s) +
            "</span>" +
            a.t +
            '</div><div class="between"><span>' +
            a.name +
            "</span><span>" +
            a.time +
            " 分钟前</span></div>",
          "feed",
        ),
      )
      .join("") || '<div class="empty">' + I("ok") + "当前没有告警</div>") +
    "</section></div>"
  );
}
function refreshList() {
  const keys = all(view).filter((i) => {
    let a = data(view, i);
    return (
      (filter === "all" || a.at(-1) === filter) &&
      a.slice(0, -1).join(" ").toLowerCase().includes(query.trim().toLowerCase())
    );
  });
  const max = Math.max(1, Math.ceil(keys.length / 12));
  page = Math.min(max - 1, Math.max(0, page));
  $("records").innerHTML =
    table(view, keys.slice(page * 12, page * 12 + 12)) +
    '<div class="between tabletools"><small>共 ' +
    nl(keys.length) +
    ' 条</small><div class="tools">' +
    B("prev", "上一页") +
    (page + 1) +
    " / " +
    max +
    B("next", "下一页") +
    "</div></div>";
  $("records").querySelector("[data-do=prev]").disabled = !page;
  $("records").querySelector("[data-do=next]").disabled = page >= max - 1;
}
function render() {
  nav();
  topbar();
  const home = view === "home";
  $("content").innerHTML =
    '<div class="between pagehead"><div class="heading"><h1>' +
    links[view][1] +
    '</h1><span class="pill">演示数据</span></div><div class="ctrl"><small class="pagetime">' +
    clock() +
    " 更新</small>" +
    (home ? B("range", I("clock") + ranges[range] + I("chev"), "btn", "趋势时间范围") : "") +
    B("refresh", I("refresh"), "btn", "立即刷新") +
    B("auto", auto ? '<i class="dot live"></i> 30s' : "自动刷新", "btn hide-sm", "切换每 30 秒自动刷新") +
    "</div></div>" +
    (home
      ? overview()
      : '<section class="card"><div class="between tabletools"><input type="search" id="find" aria-label="搜索列表" placeholder="搜索' +
        links[view][1] +
        '">' +
        (["groups", "brokers", "alerts"].includes(view)
          ? '<select id="filter" aria-label="状态"><option value="all">全部状态</option>' +
            ["bad", "warn", "ok"]
              .map((k) => '<option value="' + k + '">' + states[k] + "</option>")
              .join("") +
            "</select>"
          : "") +
        (view === "alerts" ? B("mark", "全部已读") : "") +
        '</div><div id="records"></div></section>');
  if (home) chart();
  else {
    $("find").value = query;
    $("find").oninput = () => {
      query = $("find").value;
      page = 0;
      refreshList();
    };
    if ($("filter")) {
      $("filter").value = filter;
      $("filter").onchange = () => {
        filter = $("filter").value;
        page = 0;
        refreshList();
      };
    }
    refreshList();
  }
}
function toast(s) {
  clearTimeout(toastTimer);
  $("toast").textContent = s;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 1900);
}
function closeNav() {
  app.classList.remove("open");
  $("navback").hidden = true;
}
function closeSheet() {
  if (!$("overlay").hidden) {
    $("overlay").hidden = true;
    document.body.style.overflow = "";
    prevFocus?.focus?.({ preventScroll: true });
  }
}
function go(k) {
  view = k;
  filter = "all";
  query = "";
  page = 0;
  closeNav();
  closeSheet();
  render();
  window.scrollTo(0, 0);
}
function sheet(title, html) {
  if ($("overlay").hidden) prevFocus = document.activeElement;
  closeNav();
  $("overlay").hidden = false;
  document.body.style.overflow = "hidden";
  $("sheet").innerHTML =
    '<header class="between"><h2 id="sheettitle">' +
    title +
    "</h2>" +
    ib("close", "x", "关闭") +
    "</header>" +
    html;
  $("sheet").scrollTop = 0;
  $("sheet").querySelector("button").focus();
}
function info(a, b) {
  return '<div class="detail"><span>' + a + "</span><b>" + b + "</b></div>";
}
function detail(k, i) {
  const a = data(k, i),
    s = a.at(-1);
  if (k === "alerts") {
    const obj = alerts()[i];
    read.add(obj.id);
    a[3] = "已读";
    render();
  }
  let html =
      '<div class="between">' +
      status(s) +
      "<small>" +
      C()[0] +
      "</small></div><h3>" +
      a[0] +
      "</h3>" +
      a
        .slice(1, -1)
        .map((v, j) => info(fields[k][j + 1], v))
        .join(""),
    more = "";
  if (k === "groups") {
    let n = np(i),
      part = Array.from({ length: n }, (_, u) =>
        info("分区 " + u, nl(Math.floor(lag(i) / n) + (u < lag(i) % n ? 1 : 0)) + " 条"),
      ).join("");
    more = B("detail:topics:" + i, "查看关联主题", "solid") + "<h3>各分区积压</h3>" + part;
  }
  if (k === "brokers") more = info("节点 ID", i + 1) + info("运行状态", "在线") + info("磁盘告警阈值", "80%");
  if (k === "topics") more = info("清理策略", "delete") + B("topicparts:" + i, "查看主题分区", "solid");
  if (k === "alerts") {
    const ob = alerts()[i];
    more =
      info("当前值", ob.for === "groups" ? nl(lag(ob.n)) + " 条" : resource(2, ob.n) + "%") +
      info(
        "触发条件",
        ob.for === "groups"
          ? "积压超过 " + (s === "bad" ? "20,000" : "10,000") + " 条"
          : "磁盘使用率达到 80%",
      ) +
      B("detail:" + ob.for + ":" + ob.n, "查看关联对象", "solid") +
      B("ai", "查看 AI 诊断示例", "textbtn");
  }
  sheet(
    {
      brokers: "节点详情",
      groups: "消费组详情",
      alerts: "告警详情",
      topics: "主题详情",
      partitions: "分区详情",
    }[k],
    html + more,
  );
}
function search() {
  sheet(
    "全局搜索",
    '<input type="search" id="q" placeholder="搜索主题、节点或消费组" aria-label="全局搜索" style="width:100%"><div id="matches"></div>',
  );
  const q = $("q");
  q.oninput = () => {
    let found = "";
    for (let k of ["topics", "groups", "brokers"]) {
      const matches = all(k).filter((i) =>
        data(k, i)[0].toLowerCase().includes(q.value.trim().toLowerCase()),
      );
      found +=
        "<h3>" +
        links[k][1] +
        " · " +
        matches.length +
        "</h3>" +
        matches
          .slice(0, 4)
          .map((i) =>
            B("detail:" + k + ":" + i, I(links[k][0]) + data(k, i)[0] + "<small>查看</small>", "result"),
          )
          .join("") +
        (matches.length > 4 ? B("more:" + k, "显示全部 " + matches.length + " 条", "textbtn") : "");
    }
    $("matches").innerHTML = found;
  };
  q.oninput();
  q.focus();
}
function ai() {
  const a = alerts(),
    n = a.filter((o) => o.for === "groups").length;
  sheet(
    "AI 诊断",
    '<div class="between"><b>' +
      C()[0] +
      '</b><span class="pill">模拟分析</span></div><div class="summary"><b class="row">' +
      I("star") +
      (n ? "优先排查消费速度" : "集群状态正常") +
      "</b><p>" +
      (!n
        ? "所有 Broker 均在线，没有消费组超过积压阈值。可继续观察读取速度与写入速度的变化。"
        : "检测到 " +
          n +
          " 个消费组积压，order-processor 积压最高，当前为 " +
          nl(lag(0)) +
          " 条。建议先核对消费速率、下游写入耗时与最近的发布记录。") +
      "</p></div>" +
      a
        .map(
          (o) =>
            "<h3>" +
            o.name +
            "</h3><p>" +
            (o.for === "groups"
              ? "比较各分区积压量。若各分区同步增长，检查消费实例负载和下游服务延迟。若只有个别分区增长，检查热点键分布。"
              : "当前使用率为 83%，高于集群平均水平。检查日志保留周期和副本分布，确认是否需要扩容。") +
            "</p>" +
            B("detail:" + o.for + ":" + o.n, "查看详情" + I("right"), "textbtn"),
        )
        .join("") +
      "<h3>分析范围</h3><p>基于当前演示快照生成的规则示例，未连接模型或真实集群。</p>",
  );
}
function openMenu(el, list) {
  const m = $("menu");
  if (!m.hidden && menuFrom === el) {
    m.hidden = true;
    return;
  }
  menuFrom = el;
  m.innerHTML = list
    .map(([cmd, icon, label, chosen]) =>
      B(cmd, (icon ? I(icon) : "") + label + (chosen ? I("check", "last") : ""), "option"),
    )
    .join("");
  m.hidden = false;
  let r = el.getBoundingClientRect();
  m.style.left = Math.max(7, Math.min(innerWidth - m.offsetWidth - 8, r.left)) + "px";
  m.style.top =
    (r.bottom + m.offsetHeight + 8 > innerHeight ? Math.max(8, r.top - m.offsetHeight - 5) : r.bottom + 6) +
    "px";
}
function tick() {
  epoch++;
  at = Date.now();
  if (view === "home") render();
  else {
    const t = document.querySelector(".pagetime");
    if (t) t.textContent = clock() + " 更新";
    refreshList();
  }
}
function setAuto(on) {
  auto = on;
  clearInterval(timer);
  if (on)
    timer = setInterval(() => {
      if ($("overlay").hidden && $("menu").hidden && !document.hidden) tick();
    }, 30000);
}
function perform(el) {
  const [cmd, v, j] = el.dataset.do.split(":");
  if (!["theme", "cluster", "range"].includes(cmd)) $("menu").hidden = true;
  switch (cmd) {
    case "cluster":
      openMenu(
        el,
        clusters.map((c, i) => ["ci:" + i, "server", c[0], ci === i]),
      );
      break;
    case "ci":
      ci = +v;
      epoch = 0;
      at = Date.now();
      go(view);
      break;
    case "range":
      openMenu(
        el,
        Object.entries(ranges).map(([k, x]) => ["time:" + k, "clock", x, +k === range]),
      );
      break;
    case "time":
      range = +v;
      render();
      break;
    case "fold":
      if (innerWidth <= 960) $("navback").hidden = !app.classList.toggle("open");
      else {
        app.classList.toggle("fold");
        chart();
      }
      break;
    case "refresh":
      tick();
      toast("已刷新演示数据");
      break;
    case "auto":
      setAuto(!auto);
      render();
      toast(auto ? "每 30 秒刷新一次" : "已暂停自动刷新");
      break;
    case "nav":
      go(v);
      break;
    case "mode":
      mode = +v;
      render();
      break;
    case "line":
      hiddenSeries = hiddenSeries === +v ? -1 : +v;
      chart();
      break;
    case "detail":
      detail(v, +j);
      break;
    case "search":
      search();
      break;
    case "more": {
      let q = $("q").value;
      go(v);
      $("find").value = q;
      $("find").oninput();
      break;
    }
    case "topicparts":
      go("partitions");
      $("find").value = indexed(names, +v) + " /";
      $("find").oninput();
      break;
    case "prev":
    case "next":
      page += cmd === "prev" ? -1 : 1;
      refreshList();
      window.scrollTo(0, 0);
      break;
    case "mark":
      alerts().forEach((a) => read.add(a.id));
      render();
      toast("告警已标为已读");
      break;
    case "ai":
      ai();
      break;
    case "close":
      closeSheet();
      break;
  }
}
document.addEventListener("click", (e) => {
  if (e.target === $("overlay")) closeSheet();
  const el = e.target.closest("[data-do]");
  if (el) perform(el);
  else $("menu").hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!$("menu").hidden) $("menu").hidden = true;
    else if (!$("overlay").hidden) closeSheet();
    else closeNav();
  }
  if (!app.hidden && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("menu").hidden = true;
    search();
  }
  if (e.target.matches("tr[data-do]") && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    perform(e.target);
  }
  if (e.key === "Tab" && !$("overlay").hidden) {
    let a = $("sheet").querySelectorAll("button,input");
    if (e.shiftKey && e.target === a[0]) {
      e.preventDefault();
      a[a.length - 1].focus();
    } else if (!e.shiftKey && e.target === a[a.length - 1]) {
      e.preventDefault();
      a[0].focus();
    }
  }
});
window.addEventListener("resize", () => {
  $("menu").hidden = true;
  if (innerWidth > 960) closeNav();
  topbar();
  chart();
});
window.addEventListener("scroll", () => ($("menu").hidden = true));

// 只接收父页面发来的主题与演示场景。
window.addEventListener("message", (e) => {
  if (e.source !== parent || !e.data) return;
  if (e.data.theme) root.dataset.theme = e.data.theme;
  if (e.data.route) {
    setAuto(false);
    ci = 0;
    epoch = 0;
    at = Date.now();
    mode = 0;
    range = 60;
    hiddenSeries = -1;
    app.classList.remove("fold");
    root.toggleAttribute("mini", e.data.route === "mini");
    go("home");
    if (e.data.route === "ai") ai();
    if (e.data.route === "lag") detail("groups", 0);
    if (e.data.route === "cluster") go("brokers");
    if (e.data.route === "alerts") detail("alerts", 0);
  }
});
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" && $("overlay").hidden && $("menu").hidden && !app.classList.contains("open"))
      parent.postMessage("exit-efak", "*");
  },
  true,
);
root.setAttribute("mini", "");
render();
