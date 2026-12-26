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
const clusters = [sample.cluster, "验证集群"];
const { topics, groups, brokers } = sample;
const names = topics.map((t) => t.name);
const np = (i) => topics[i].partitions;
const groupTopic = (i) => names.indexOf(groups[i].topic);
const sum = (items, fn) => items.reduce((total, item, i) => total + fn(item, i), 0);
const partitions = sum(topics, (t) => t.partitions);
const average = (key) => Number((sum(brokers, (b) => b[key]) / brokers.length).toFixed(2));
const dimensions = { messages: "消息数量", size: "消息容量", read: "读取速率", write: "写入速率" };
let dimension = "messages",
  ticket = null;
let ci = 0,
  view = "home",
  range = 60,
  epoch = 0,
  at = Date.now(),
  auto = false,
  timer,
  toastTimer,
  hiddenSeries = -1,
  query = "",
  filter = "all",
  page = 0,
  read = new Set(),
  prevFocus,
  menuFrom;
const clusterName = () => clusters[ci],
  clock = (time = at, seconds = true) => new Date(time).toTimeString().slice(0, seconds ? 8 : 5);
const states = { bad: "严重", warn: "预警", ok: "正常" };
const status = (s, text = states[s], badge = true) =>
  '<span class="status ' + s + (badge ? " statebadge" : "") + '"><i class="dot"></i>' + text + "</span>";
const links = {
  home: ["home", "仪表盘"],
  brokers: ["server", "集群概览"],
  topics: ["topic", "主题管理"],
  groups: ["group", "消费者组"],
  partitions: ["parts", "分区详情"],
  performance: ["monitor", "性能监控"],
  alerts: ["bell", "系统告警"],
};
const ranges = { 60: "1 小时", 1440: "24 小时", 4320: "3 天", 10080: "7 天" };
// 模拟下一次采集。总延迟按偏移量计算，读写请求耗时单独用毫秒展示。
const lag = (i) => groups[i].lag + (i === 0 ? Math.round(120 * Math.sin(epoch * 0.8)) : 0);
const rate = (value, total) => ((100 * value) / total).toFixed(2) + "%";
const health = (i) => (lag(i) > 2000 ? "warn" : "ok");
function alerts() {
  if (ci) return [];
  return [
    { id: "lag", s: "warn", t: "消费积压超过预警线", name: groups[0].name, for: "groups", n: 0, time: 2 },
  ];
}
const unread = () => alerts().filter((a) => !read.has(a.id)).length;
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
    ["home", "brokers", "topics", "groups", "performance", "partitions"].map(item).join("") +
    '<div class="section">运维</div>' +
    item("alerts") +
    B("ai", I("star") + '<span class="txt">AI 助手</span>', "navitem", "AI 助手");
  $("railbottom").innerHTML = "";
}
function topbar() {
  $("top").innerHTML =
    '<div class="row">' +
    ib("fold", innerWidth <= 960 ? "menu" : "panel", "展开或折叠导航") +
    '<i class="sep"></i>' +
    B("cluster", I("server") + clusterName() + I("chev"), "cluster", "切换集群") +
    '</div><div class="tools">' +
    B("search", I("search") + "<span>搜索</span><kbd>⌘ K</kbd>", "searchbtn", "全局搜索") +
    '<i class="sep hide-sm"></i>' +
    B("nav:alerts", I("bell") + (unread() ? '<i class="notice"></i>' : ""), "ib", "告警中心") +
    "" +
    "</div>";
}
function stats() {
  const cards = [
    [
      "brokers",
      "在线 Broker",
      brokers.length + " <span>/ " + brokers.length + "</span>",
      status("ok", "健康", false),
    ],
    ["topics", "主题总数", topics.length, "写入吞吐 4.7千 msg/s"],
    ["partitions", "分区总数", partitions, "每主题平均 " + (partitions / topics.length).toFixed(1) + " 个"],
    ["groups", "消费组", groups.length, "消费速率 0.00 条/s"],
  ];
  return (
    '<div class="stats">' +
    cards
      .map(([k, title, val, sub]) =>
        B(
          "nav:" + k,
          '<div class="between"><div class="value">' +
            val +
            "</div>" +
            I(links[k][0]) +
            '</div><div class="row">' +
            title +
            "</div><small>" +
            sub +
            "</small>",
          "card stat",
          links[k][1],
        ),
      )
      .join("") +
    "</div>"
  );
}
function resources() {
  const metrics = [
    ["cpu", "平均 CPU", average("cpu")],
    ["ram", "平均内存", average("memory")],
    ["server", "节点在线率", 100],
  ];
  return (
    '<section class="card pad resource"><div class="between ctitle"><h2>资源使用率</h2>' +
    B("nav:brokers", "查看节点" + I("right"), "textbtn") +
    '</div><div class="meters">' +
    metrics
      .map(
        ([icon, title, v]) =>
          '<div><div class="between"><span class="row">' +
          I(icon, "smicon") +
          title +
          "</span><b>" +
          v +
          '%</b></div><div class="meter"><i style="width:' +
          v +
          '%;background:var(--ink)"></i></div></div>',
      )
      .join("") +
    "</div><footer>" +
    I("clock") +
    "运行时间 21 天 0 小时</footer></section>"
  );
}
// 时间窗口共用同一个最新采样点，长周期横轴显示日期。
function chart() {
  if (!$("plot") || app.hidden) return;
  const plot = $("plot"),
    w = plot.clientWidth,
    h = plot.clientHeight,
    l = 32,
    r = w - 23,
    t = 12,
    b = h - 28,
    flow = view === "performance",
    unit = flow ? "MB/s" : "ms",
    top = flow ? 8 : 12;
  const vals = [0, 1].map((j) =>
    Array.from({ length: 61 }, (_, i) => {
      const phase = (i - 60) * Math.log2(range / 60 + 1) * 0.28 + epoch * 0.24;
      if (flow)
        return sum(topics, (item) => item[j ? "read" : "write"]) + Math.sin(phase + j * Math.PI) * 1.2;
      return j ? 9 + Math.cos(phase * 0.55) : 5 + Math.sin(phase);
    }),
  );
  const x = (i) => l + ((r - l) * i) / 60,
    y = (v) => b - ((b - t) * v) / top,
    time = (i, full = false) => {
      const stamp = at - (60 - i) * range * 1000,
        d = new Date(stamp);
      const date = p2(d.getMonth() + 1) + "/" + p2(d.getDate());
      if (full) return date + " " + clock(stamp, false);
      return range > 1440 ? date : clock(stamp, false);
    },
    fmt = (v) => Number(v.toFixed(2));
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
  for (let i = 0; i <= 60; i += range === 4320 || w < 465 ? 20 : 10)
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
      time(i, true) +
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
function switches(items, current, cmd) {
  return (
    '<div class="switch">' +
    Object.entries(items)
      .map(([key, title]) => B(cmd + ":" + key, title, key === String(current) ? "chosen" : ""))
      .join("") +
    "</div>"
  );
}
function traffic() {
  return (
    '<section class="card pad"><div class="between ctitle"><h2>' +
    (view === "performance" ? "消息流量趋势" : "消息读写耗时趋势") +
    "</h2>" +
    switches(ranges, range, "time") +
    '</div><div class="legend" id="legend"></div><div class="plot" id="plot"></div></section>'
  );
}
function data(k, i) {
  if (k === "brokers")
    return [
      "broker-" + p2(i + 1),
      "192.0.2." + (11 + i),
      9092,
      brokers[i].cpu + "%",
      brokers[i].memory + "%",
      "ok",
    ];
  if (k === "topics") {
    const t = topics[i];
    return [t.name, t.partitions, 3, t.days + " 天", t.size + " GB", "ok"];
  }
  if (k === "groups")
    return [
      groups[i].name,
      groups[i].topic,
      nl(lag(i)),
      rate(lag(i), topics[groupTopic(i)].messages),
      health(i),
    ];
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
  return [names[n] + " / " + u, "broker-" + p2((i % brokers.length) + 1), "3 / 3", nl(offset(n, u)), "ok"];
}
// 将总偏移量和积压分配给各分区，余数逐个分摊，保证明细之和等于总数。
const share = (total, n, i) => Math.floor(total / n) + Number(i < total % n);
const offset = (t, i) => share(topics[t].messages, np(t), i);
const fields = {
  brokers: ["节点", "主机地址", "端口", "CPU 使用率", "内存使用率", "状态"],
  topics: ["主题", "分区数", "副本数", "保留时间", "容量", "状态"],
  groups: ["消费组", "主题", "总延迟 (条)", "延迟率", "状态"],
  partitions: ["主题 / 分区", "Leader", "ISR / 副本", "末端偏移量", "状态"],
  alerts: ["告警", "关联对象", "触发时间", "阅读状态", "级别"],
};
function all(k) {
  const length = ci
    ? 0
    : {
        brokers: brokers.length,
        topics: topics.length,
        partitions,
        groups: groups.length,
        alerts: alerts().length,
      }[k];
  return Array.from({ length }, (_, i) => i);
}
const groupState = (s) => (s === "warn" ? "缓慢" : "活跃");
function table(k, list) {
  if (!list.length)
    return (
      '<div class="empty">' +
      I(k === "alerts" ? "ok" : "search") +
      (k === "alerts" && !alerts().length ? "暂无告警" : "没有匹配的记录") +
      "</div>"
    );
  function cells(a, tag, head = false) {
    return a
      .map((z, j) => {
        const value = head || j !== a.length - 1 ? z : status(z, k === "groups" ? groupState(z) : states[z]);
        return "<" + tag + ">" + value + "</" + tag + ">";
      })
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
function ranking() {
  const sorted = all("topics")
    .sort((a, b) => topics[b][dimension] - topics[a][dimension])
    .slice(0, 10);
  return (
    '<section class="card ranking"><div class="between titlepad"><h2>主题性能 Top 10</h2>' +
    switches(dimensions, dimension, "rank") +
    '</div><div class="scroll"><table><thead><tr>' +
    ["排名", "主题名称", dimensions[dimension], "数据倾斜", "分区数", "副本数", "状态"]
      .map((title) => "<th>" + title + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    sorted
      .map((id, i) => {
        const t = topics[id],
          v = t[dimension];
        const text =
          dimension === "messages"
            ? nl(v) + " 条"
            : dimension === "size"
              ? v + " GB"
              : v.toFixed(2) + " MB/s";
        return (
          '<tr tabindex="0" data-do="detail:topics:' +
          id +
          '"><td>' +
          (i + 1) +
          "</td><td>" +
          t.name +
          "</td><td>" +
          text +
          "</td><td>正常 (0%)</td><td>" +
          t.partitions +
          "</td><td>3</td><td>" +
          status("ok", "活跃") +
          "</td></tr>"
        );
      })
      .join("") +
    "</tbody></table></div></section>"
  );
}
function overview() {
  // 与消费者组接口一致，按各组日志末端偏移量之和计算积压占比。
  const lagRate = rate(
    sum(groups, (_, i) => lag(i)),
    sum(groups, (_, i) => topics[groupTopic(i)].messages),
  );
  return (
    stats() +
    '<div class="grid">' +
    traffic() +
    resources() +
    ranking() +
    '<section class="card pad"><div class="between ctitle"><h2>主题状态</h2>' +
    B("nav:topics", "查看主题" + I("right"), "textbtn") +
    "</div>" +
    info("主题总数", topics.length) +
    info("活跃 / 空闲", topics.length + " / 0") +
    info("活跃占比", "100%") +
    info("主题容量", sum(topics, (t) => t.size).toFixed(1) + " GB") +
    info("消费积压率", lagRate) +
    B("compare", "对比订单消费组" + I("right"), "textbtn") +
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
    (home ? "集群概览" : links[view][1]) +
    '</h1><span class="pill">演示数据</span></div><div class="ctrl"><small class="pagetime">' +
    clock() +
    " 更新</small>" +
    B("refresh", I("refresh"), "btn", "立即刷新") +
    B("auto", auto ? '<i class="dot live"></i> 30s' : "自动刷新", "btn hide-sm", "切换每 30 秒自动刷新") +
    "</div></div>" +
    (ci
      ? '<section class="card empty">验证集群暂无在线 Broker，尚未采集指标。' +
        B("ci:0", "切回生产集群", "btn") +
        "</section>"
      : view === "performance"
        ? traffic()
        : home
          ? overview()
          : '<section class="card"><div class="between tabletools"><input type="search" id="find" aria-label="搜索列表" placeholder="搜索' +
            links[view][1] +
            '">' +
            (["groups", "brokers", "alerts"].includes(view)
              ? '<select id="filter" aria-label="状态"><option value="all">全部状态</option>' +
                (view === "groups" ? ["warn", "ok"] : ["bad", "warn", "ok"])
                  .map(
                    (k) =>
                      '<option value="' +
                      k +
                      '">' +
                      (view === "groups" ? groupState(k) : states[k]) +
                      "</option>",
                  )
                  .join("") +
                "</select>"
              : "") +
            (view === "alerts" ? B("mark", "全部已读") : "") +
            '</div><div id="records"></div></section>');
  if (ci) return;
  if (home || view === "performance") chart();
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
      status(s, k === "groups" ? groupState(s) : states[s]) +
      "<small>" +
      clusterName() +
      "</small></div><h3>" +
      a[0] +
      "</h3>" +
      a
        .slice(1, -1)
        .map((v, j) => info(fields[k][j + 1], v))
        .join(""),
    more = "";
  if (k === "groups") {
    const topic = groupTopic(i),
      n = np(topic);
    // 展示各分区的日志末端和已提交偏移量，二者之差为积压量。
    const rows = Array.from({ length: n }, (_, u) => {
      const end = offset(topic, u),
        pending = share(lag(i), n, u);
      return (
        "<tr><td>" +
        u +
        "</td><td>" +
        nl(end - pending) +
        "</td><td>" +
        nl(end) +
        "</td><td>" +
        nl(pending) +
        "</td></tr>"
      );
    }).join("");
    more =
      B("detail:topics:" + topic, "查看关联主题", "solid") +
      (topic === 0 ? B("ai", "AI 排查建议", "textbtn") : "") +
      '<h3>各分区积压</h3><div class="scroll"><table class="offsets"><thead><tr><th>分区</th><th>已提交</th><th>日志末端</th><th>积压 (条)</th></tr></thead><tbody>' +
      rows +
      "</tbody></table></div>";
  }
  if (k === "brokers")
    more =
      info("运行状态", "在线") +
      info("运行时间", "21 天 0 小时") +
      B("nav:performance", "查看流量趋势", "solid");
  if (k === "topics") {
    more =
      info("清理策略", "delete") +
      B("topicparts:" + i, "查看主题分区", "solid") +
      (i === 0 ? B("expand", ticket ? "查看变更工单" : "申请增加分区", "btn") : "") +
      "<h3>关联消费组</h3>" +
      (all("groups")
        .filter((g) => groupTopic(g) === i)
        .map((g) =>
          B("detail:groups:" + g, groups[g].name + " · 积压 " + nl(lag(g)) + " 条" + I("right"), "result"),
        )
        .join("") || "<p>没有关联消费组</p>");
  }
  if (k === "alerts")
    more =
      info("当前值", nl(lag(0)) + " 条") +
      info("模拟触发条件", "积压超过 2,000 条") +
      B("detail:groups:0", "查看关联消费组", "solid") +
      B("ai", "查看 AI 助手示例", "textbtn");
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
        data(k, i)
          .slice(0, k === "groups" ? 2 : 1)
          .join(" ")
          .toLowerCase()
          .includes(q.value.trim().toLowerCase()),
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
// 使用固定问题和当前快照演示只读排查，不发送模型请求。
function ai(question = "lag") {
  if (ci) {
    sheet("AI 助手", "<p>验证集群还没有采集数据，请先检查 Broker 连接与采集任务。</p>");
    return;
  }
  const answers = {
    lag: [
      "仓库为何迟迟没有收到订单？",
      "orders.created 的 warehouse-sync 积压 " +
        nl(lag(0)) +
        " 条，order-indexer 只积压 " +
        lag(1) +
        " 条。优先检查仓库同步实例和下游写入耗时。",
      B("compare", "对比两个消费组", "solid"),
    ],
    parts: [
      "有热点分区吗？",
      "warehouse-sync 的 12 个分区各积压约 " +
        Math.round(lag(0) / 12) +
        " 条，分布接近。继续对照下一次采集结果，确认积压是否持续增加。",
      B("detail:groups:0", "检查分区偏移量", "solid"),
    ],
    expand: [
      "需要增加分区吗？",
      "先确认消费并行度受分区数限制，并检查下游写入能力。增加分区可能改变消息键的分区映射。申请后须由另一位管理员审批。",
      B("detail:topics:0", "查看订单主题", "solid"),
    ],
  };
  const [title, answer, action] = answers[question];
  sheet(
    "AI 助手",
    '<div class="between"><b>' +
      clusterName() +
      '</b><span class="pill">模拟分析</span></div><div class="summary"><b>' +
      title +
      "</b><p>" +
      answer +
      "</p>" +
      action +
      "</div><h3>继续提问</h3>" +
      Object.entries(answers)
        .filter(([key]) => key !== question)
        .map(([key, [label]]) => B("ai:" + key, label + I("right"), "result"))
        .join("") +
      "<p>仅使用演示数据，未连接模型或 Kafka 集群。</p>",
  );
}
// 工单只保存在本次演示中，待审批期间主题分区数保持不变。
function expansion() {
  const title = "<h3>orders.created</h3>" + info("当前分区数", np(0));
  if (ticket) {
    sheet(
      "变更工单",
      title +
        info("目标分区数", ticket.count) +
        info("状态", "待审批") +
        '<p id="reason"></p><p>等待另一位管理员审批。演示不会修改实际集群。</p>' +
        B("detail:topics:0", "返回主题", "solid"),
    );
    $("reason").textContent = ticket.reason;
    return;
  }
  sheet(
    "申请增加分区",
    title +
      '<form id="request"><label>目标分区总数<input required type="number" min="13" value="18" name="count"></label><label>申请原因<input required maxlength="120" name="reason" placeholder="请说明扩分区的原因"></label><p>分区只能增加，按键分区的消息可能改变顺序。</p><button class="solid" type="button" id="apply">模拟提交工单</button></form>',
  );
  // 只执行本地校验，保持 iframe 禁止对外提交表单。
  $("apply").onclick = () => {
    if (!$("request").reportValidity()) return;
    const form = new FormData($("request")),
      reason = form.get("reason").trim();
    if (!reason) {
      toast("请填写申请原因");
      return;
    }
    ticket = { count: Number(form.get("count")), reason };
    expansion();
  };
}
function compare() {
  go("groups");
  $("find").value = names[0];
  $("find").oninput();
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
  if (ci || view === "home" || view === "performance") render();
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
  if (cmd !== "cluster") $("menu").hidden = true;
  switch (cmd) {
    case "cluster":
      openMenu(
        el,
        clusters.map((c, i) => ["ci:" + i, "server", c, ci === i]),
      );
      break;
    case "ci":
      ci = +v;
      epoch = 0;
      at = Date.now();
      go(view);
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
    case "rank":
      dimension = v;
      document.querySelector(".ranking").outerHTML = ranking();
      break;
    case "compare":
      compare();
      break;
    case "expand":
      expansion();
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
      $("find").value = names[+v] + " /";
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
      ai(v);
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
    // 重新进入演示时清除上一轮的临时提示和菜单。
    clearTimeout(toastTimer);
    $("toast").hidden = $("menu").hidden = true;
    setAuto(false);
    ci = 0;
    epoch = 0;
    at = Date.now();
    dimension = "messages";
    ticket = null;
    read.clear();
    range = 60;
    hiddenSeries = -1;
    app.classList.remove("fold");
    root.toggleAttribute("mini", e.data.route === "mini");
    go("home");
    if (e.data.route === "ai") ai();
    if (e.data.route === "lag") compare();
    if (e.data.route === "cluster") go("brokers");
    if (e.data.route === "orders") detail("topics", 0);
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
