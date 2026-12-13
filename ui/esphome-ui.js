// Shared web page for jcamm3 ESPHome devices, loaded by web_server js_include (common/web_ui.yaml).
// Based on the VictronMPPT-ESPHOME web page by KinDR007 (dev branch, web/victron-ui.js), MIT License,
// Copyright (c) 2021 KinDR007 -- see victron/LICENSE-KinDR007. Same look and layout, made generic:
//   - Hero card: a drawing for the device kind, a state chip, and the first sorting group that has
//     measurements, shown as big tiles with charts (a "%" value becomes a ring gauge).
//   - One card per web_server sorting group, in sorting_weight order, with controls.
//   - Firmware update, then folded groups (sorting_weight >= FOLD_WEIGHT, e.g. Test), then the log.
// The device kind comes from `esphome: comment: "ui:<kind> ..."`: tank, cold, heat, air, pump,
// water, sound or device (the default). The rest of the comment is the subtitle in the header.
// Talks to the ESPHome web_server v3 backend: GET /events (SSE), POST /<domain>/<name>/<action>.

const $ = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const HIST = 180;
const HERO_MAX = 4;
const FOLD_WEIGHT = 90; // groups at or above this sorting_weight are folded cards after Firmware update
const LONG_TEXT = 32; // characters: a longer text value goes on its own line

// Device drawings: plain shapes in the shared palette
const box = (body) =>
  `<svg class="dev" viewBox="0 0 220 170" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7ad1"/><stop offset="1" stop-color="#1b4f93"/></linearGradient></defs>${body}</svg>`;
const SVG = {
  tank: box(
    `<rect x="36" y="20" width="148" height="128" rx="16" fill="#1b293d" stroke="#2f7ad1" stroke-width="3"/><clipPath id="tc"><rect x="38" y="22" width="144" height="124" rx="14"/></clipPath><g clip-path="url(#tc)"><path class="fill" d="M30 84q18-8 36 0t36 0t36 0t36 0t36 0V220H30z" fill="url(#g)" opacity=".9"/></g>${[48, 72, 96, 120].map((y) => `<path d="M164 ${y}h14" stroke="#5d7088" stroke-width="2"/>`).join("")}<rect x="96" y="8" width="28" height="14" rx="3" fill="#24364d"/><path d="M110 148v14" stroke="#5d7088" stroke-width="5"/>`,
  ),
  cold: box(
    `<rect x="54" y="12" width="112" height="146" rx="12" fill="url(#g)"/><path d="M54 66h112" stroke="#0d2240" stroke-width="3"/><rect x="146" y="30" width="6" height="24" rx="3" fill="#c9d3df"/><rect x="146" y="80" width="6" height="34" rx="3" fill="#c9d3df"/><g stroke="#8cc2f5" stroke-width="3" stroke-linecap="round"><path d="M100 90v44M81 101l38 22M81 123l38-22"/><path d="M100 90l-6 6M100 90l6 6M100 134l-6-6M100 134l6-6"/></g>`,
  ),
  heat: box(
    `<rect x="30" y="40" width="160" height="104" rx="12" fill="url(#g)"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${46 + i * 28}" y="56" width="16" height="72" rx="4" fill="#0d2240"/>`).join("")}<g stroke="#f5a623" stroke-width="3" fill="none" stroke-linecap="round">${[70, 110, 150].map((x) => `<path d="M${x} 30q-8-8 0-16t0-16"/>`).join("")}</g>`,
  ),
  air: box(
    `<circle cx="110" cy="85" r="64" fill="#1b293d" stroke="url(#g)" stroke-width="8"/><g fill="#3d8fe0">${[0, 72, 144, 216, 288].map((a) => `<path d="M110 85q-6-34 18-44q10 18-18 44z" transform="rotate(${a} 110 85)"/>`).join("")}</g><circle cx="110" cy="85" r="10" fill="#c9d3df"/>`,
  ),
  pump: box(
    `<rect x="18" y="98" width="184" height="18" rx="4" fill="#24364d"/><circle cx="96" cy="88" r="46" fill="url(#g)"/><circle cx="96" cy="88" r="18" fill="#0d2240"/><circle cx="96" cy="88" r="6" fill="#3ec46d"/><rect x="132" y="70" width="58" height="36" rx="8" fill="#1b4f93"/><rect x="92" y="16" width="16" height="30" rx="3" fill="#24364d"/><path d="M30 140h160" stroke="#5d7088" stroke-width="4"/>`,
  ),
  water: box(
    `<path d="M110 18c26 36 46 60 46 86a46 46 0 0 1-92 0c0-26 20-50 46-86z" fill="url(#g)"/><path d="M88 110a24 24 0 0 0 22 22" stroke="#8cc2f5" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  ),
  sound: box(
    `<path d="M40 66h28l38-30v98l-38-30H40z" fill="url(#g)"/><g stroke="#3d8fe0" stroke-width="6" fill="none" stroke-linecap="round"><path d="M128 64q14 21 0 42"/><path d="M146 48q28 37 0 74"/><path d="M164 32q42 53 0 106"/></g>`,
  ),
  device: box(
    `<rect x="40" y="24" width="140" height="116" rx="14" fill="url(#g)"/><rect x="58" y="44" width="104" height="44" rx="6" fill="#0d2240"/><rect x="66" y="54" width="54" height="7" rx="3.5" fill="#3d8fe0"/><rect x="66" y="68" width="34" height="7" rx="3.5" fill="#3ec46d"/><circle cx="76" cy="114" r="7" fill="#0d2240"/><circle cx="76" cy="114" r="3" fill="#3ec46d"/><circle cx="100" cy="114" r="7" fill="#0d2240"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${60 + i * 20} 140v14" stroke="#c9d3df" stroke-width="4"/>`).join("")}`,
  ),
};
// Accent colour for each kind's hero tiles (CSS classes c-*)
const KIND_COLOR = { tank: "blue", cold: "cold", heat: "solar", air: "blue", pump: "bat", water: "blue", sound: "ac", device: "blue" };

const ents = new Map();
const groups = new Map(); // sorting group name -> weight, sent once after connecting
const foldOpen = new Set(); // folded groups the user has opened (kept across rebuilds)
let cfg = { title: document.title || "ESPHome" };
let built = false;
let rebuild = 0;

const CTRL = ["switch", "light", "fan", "select", "number", "button"];
const w = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const isMeasure = (e) => e.domain === "sensor" && e.uom;

function kind() {
  const m = /\bui:(\w+)/.exec(cfg.comment || "");
  return m && SVG[m[1]] ? m[1] : "device";
}
// Header subtitle: the comment without its ui:/victron: token
const subtitle = () => (cfg.comment || "").replace(/\b(ui|victron):\w+\s*/g, "").trim();

function fmt(e) {
  if (e.domain === "sensor" || e.domain === "number") {
    const v = Number(e.value);
    if (e.value == null || Number.isNaN(v) || e.state === "NA") return null;
    // Durations in seconds (uptime): 3d 4h, 4h 05m, 5m
    if (e.uom === "s" && v >= 60) {
      const d = Math.floor(v / 86400);
      const h = Math.floor((v % 86400) / 3600);
      const m = Math.floor((v % 3600) / 60);
      return [d ? `${d}d ${h}h` : h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`, ""];
    }
    if (e.uom === "min" && Math.abs(v) >= 60) {
      const m = Math.round(Math.abs(v));
      return [`${v < 0 ? "-" : ""}${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}`, "min"];
    }
    const num = (e.state || "").replace(/[^\d.,-].*$/, "").trim() || String(v);
    return [num, e.uom || ""];
  }
  if (e.domain === "binary_sensor") return e.value == null ? null : [e.value ? "On" : "Off", ""];
  return e.state ? [e.state, ""] : null;
}

function spark(e, svg) {
  const h = e.hist;
  if (!svg || h.length < 2) return;
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of h) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (hi - lo < 1e-9) {
    svg.innerHTML = "";
    return;
  }
  const n = h.length - 1;
  let d = "";
  h.forEach((v, i) => (d += `${i ? "L" : "M"}${((i / n) * 100).toFixed(1)} ${(30 - ((v - lo) / (hi - lo)) * 26).toFixed(1)}`));
  svg.innerHTML = `<path d="${d}L100 32L0 32Z" fill="var(--c,var(--blue))" opacity=".18"/><path d="${d}" fill="none" stroke="var(--c,var(--blue))" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`;
}
const sparkSvg = (cls) => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 100 32");
  s.setAttribute("preserveAspectRatio", "none");
  if (cls) s.setAttribute("class", cls);
  return s;
};

function metric(e, color) {
  const m = $("div", `m c-${color}`);
  m.innerHTML = `<div class="l">${esc(e.name)}</div><div class="v"></div>`;
  const svg = sparkSvg();
  m.append(svg);
  e.ui.push({ v: m.children[1], svg });
  return m;
}

function gauge(e, color) {
  const g = $("div", `gauge c-${color}`);
  g.innerHTML = `<svg viewBox="0 0 120 120" width="150" height="150"><circle cx="60" cy="60" r="50" fill="none" stroke="#24364d" stroke-width="10"/><circle class="arc" cx="60" cy="60" r="50" fill="none" stroke="var(--c,var(--blue))" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 314" transform="rotate(-90 60 60)"/><text class="t" x="60" y="66" font-size="24" text-anchor="middle">–</text><text x="60" y="84" font-size="9" fill="#8da0b8" text-anchor="middle">${esc(e.name)}</text></svg>`;
  e.ui.push({ gauge: g });
  return g;
}

function post(e, action, q) {
  const path = e.nameId.split("/").map(encodeURIComponent).join("/");
  // A failed command shows the state of the device again instead of the new value
  const restore = () => paint(e);
  fetch(`/${path}/${action}${q ? `?${q}` : ""}`, { method: "POST", body: "" })
    .then((r) => {
      if (!r.ok) restore();
    })
    .catch(restore);
}

function control(e) {
  const box = $("div", "c");
  if (["switch", "light", "fan"].includes(e.domain)) {
    box.className = "tg";
    box.innerHTML = '<input type="checkbox"><i></i>';
    const i = box.firstChild;
    i.setAttribute("aria-label", e.name);
    i.onchange = () => post(e, i.checked ? "turn_on" : "turn_off");
    e.ui.push({ check: i });
  } else if (e.domain === "select") {
    const s = $("select");
    s.setAttribute("aria-label", e.name);
    s.append(new Option("–", "", true, true));
    s.firstChild.disabled = true;
    for (const o of e.opts || []) s.append(new Option(o, o));
    s.onchange = () => post(e, "set", `option=${encodeURIComponent(s.value)}`);
    e.ui.push({ sel: s });
    return s;
  } else if (e.domain === "number") {
    box.className = "stp";
    const step = Number(e.step) || 1;
    const decimals = (String(e.step || "1").split(".")[1] || "").length;
    const inp = $("input");
    Object.assign(inp, { type: "number", min: e.min, max: e.max, step });
    inp.setAttribute("aria-label", e.name);
    // Only a valid number is written; an empty or rejected input shows the device value again
    const current = () => (inp.value === "" ? Number.NaN : Number(inp.value));
    const send = (v) => {
      if (!Number.isFinite(v)) {
        inp.value = fmt(e) ? Number(e.value) : "";
        return;
      }
      const c = Math.min(Number(e.max), Math.max(Number(e.min), v)).toFixed(decimals);
      inp.value = c;
      post(e, "set", `value=${c}`);
    };
    const minus = $("button", null, "−");
    const plus = $("button", null, "+");
    minus.setAttribute("aria-label", `Decrease ${e.name}`);
    plus.setAttribute("aria-label", `Increase ${e.name}`);
    minus.onclick = () => send(current() - step);
    plus.onclick = () => send(current() + step);
    inp.onchange = () => send(current());
    box.append(minus, inp, plus);
    if (e.uom) box.append($("span", "u", esc(e.uom)));
    e.ui.push({ num: inp });
  } else if (e.domain === "button") {
    const b = $("button", null, "Run");
    b.setAttribute("aria-label", e.name);
    b.onclick = () => post(e, "press");
    return b;
  }
  return box;
}

// Allowed range of a number setting, e.g. "Range 35–45 °F", shown in small text under its name
// so a value that stops at a limit is clearly a set limit.
const rangeText = (e) => {
  if (e.domain !== "number" || e.min == null || e.max == null) return "";
  return `Range ${Number(e.min)}–${Number(e.max)}${e.uom ? ` ${e.uom}` : ""}`;
};

function row(e) {
  const r = $("div", "row");
  const n = $("div", "n", esc(e.name));
  const range = rangeText(e);
  if (range) n.append($("span", null, esc(range)));
  r.append(n);
  if (e.domain === "text_sensor") r.classList.add("txt");
  if (CTRL.includes(e.domain)) {
    r.append(control(e));
  } else {
    if (isMeasure(e)) {
      const svg = sparkSvg("spark");
      r.append(svg);
      e.ui.push({ svg });
    }
    const v = $("div", "val");
    r.append(v);
    e.ui.push({ v });
  }
  return r;
}

function card(title, rows, cls) {
  const c = $("section", `card ${cls || ""}`);
  c.append($("h2", null, esc(title)));
  for (const r of rows) c.append(r);
  return c;
}

// A group drawn like Firmware update and Log: closed until its title is clicked.
function foldCard(title, rows) {
  const c = $("section", "card fold");
  const d = $("details");
  d.append($("summary", null, esc(title)));
  for (const r of rows) d.append(r);
  d.open = foldOpen.has(title);
  d.addEventListener("toggle", () => (d.open ? foldOpen.add(title) : foldOpen.delete(title)));
  c.append(d);
  return c;
}

function otaCard() {
  const c = $("section", "card ota");
  c.innerHTML =
    '<details><summary>Firmware update</summary><form method="POST" action="/update" enctype="multipart/form-data"><input type="file" name="update" accept=".bin,application/octet-stream" aria-label="Firmware file"><button type="submit">Update</button></form></details>';
  const form = c.querySelector("form");
  form.onsubmit = (ev) => {
    if (!form.update.files.length) ev.preventDefault();
  };
  return c;
}

function build() {
  built = true;
  const k = kind();
  const color = KIND_COLOR[k];
  for (const e of ents.values()) e.ui = [];
  const used = new Set();
  const main = $("main");
  const all = [...ents.values()];

  // Groups in sorting_weight order; entities without a group fall back to the standard cards
  const byGroup = new Map();
  for (const e of all) {
    if (!e.group) continue;
    if (!byGroup.has(e.group)) byGroup.set(e.group, []);
    byGroup.get(e.group).push(e);
  }
  const sorted = [...byGroup.keys()].sort((a, b) => w(groups.get(a)) - w(groups.get(b)));
  for (const g of sorted) byGroup.get(g).sort((a, b) => w(a.weight) - w(b.weight));
  const folded = sorted.filter((g) => w(groups.get(g)) >= FOLD_WEIGHT);
  const order = sorted.filter((g) => !folded.includes(g));

  // Hero: drawing, state chip, and the first group with measurements as tiles
  const hero = $("section", "card wide hero");
  hero.innerHTML = SVG[k];
  const right = $("div");
  const heroGroup = order.find((g) => byGroup.get(g).some(isMeasure));
  const pool = heroGroup ? byGroup.get(heroGroup) : all;
  const isState = (e) => e.domain === "text_sensor" && /state|status|mode/.test(e.name.toLowerCase());
  const stateEnt = pool.find(isState) || all.find(isState);
  if (stateEnt) {
    const chip = $("div", "state");
    stateEnt.ui.push({ v: chip, chip: true });
    right.append(chip);
    used.add(stateEnt);
  }
  const metrics = $("div", "metrics");
  const tiles = pool.filter(isMeasure).slice(0, HERO_MAX);
  const pct = tiles.find((e) => e.uom === "%");
  if (pct) metrics.append(gauge(pct, color));
  for (const e of tiles) {
    if (e !== pct) metrics.append(metric(e, color));
    used.add(e);
  }
  if (!tiles.length) hero.classList.add("bare");
  right.append(metrics);
  hero.append(right);
  main.append(hero);

  for (const g of order) {
    const list = byGroup.get(g).filter((e) => !used.has(e));
    for (const e of list) used.add(e);
    if (list.length) main.append(card(g, list.map(row)));
  }
  // Folded groups claim their entities now, so they don't land in the "Other" cards
  const foldLists = folded.map((g) => {
    const list = byGroup.get(g).filter((e) => !used.has(e));
    for (const e of list) used.add(e);
    return [g, list];
  });
  const rest = all.filter((e) => !used.has(e));
  const isCtrl = (e) => CTRL.includes(e.domain);
  const live = rest.filter((e) => !isCtrl(e) && e.cat !== 2);
  const ctrl = rest.filter((e) => isCtrl(e) && e.cat !== 2);
  const diag = rest.filter((e) => e.cat === 2);
  if (live.length) main.append(card("Other readings", live.map(row)));
  if (ctrl.length) main.append(card("Other controls", ctrl.map(row)));
  if (diag.length) main.append(card("Other diagnostics", diag.map(row)));

  if (cfg.ota) main.append(otaCard());
  for (const [g, list] of foldLists) if (list.length) main.append(foldCard(g, list.map(row)));
  const logCard = $("section", "card wide");
  logCard.innerHTML = '<details><summary>Log</summary><div id="log"></div></details>';
  // A rebuild keeps the log and whether it is open
  const oldLog = document.getElementById("log");
  if (oldLog) {
    logCard.querySelector("#log").replaceWith(oldLog);
    logCard.firstChild.open = oldLog.parentElement.open;
  }
  if (cfg.log !== false) main.append(logCard);

  const header = $("header");
  header.innerHTML = `<span class="dot"></span><h1>${esc(cfg.title)}</h1><span class="sub">${esc(subtitle())}</span>`;
  const footer = $("footer", null, "esphome-common");
  document.body.replaceChildren(header, main, footer);
  document.title = cfg.title;
  for (const e of ents.values()) paint(e);
  setConn(connected);
}

function paint(e) {
  const f = fmt(e);
  for (const u of e.ui || []) {
    if (u.v) {
      if (u.chip) {
        u.v.textContent = f ? f[0] : "Unknown";
      } else {
        u.v.innerHTML = f ? `${esc(f[0])}${f[1] ? `<small>${esc(f[1])}</small>` : ""}` : '<span class="na">–</span>';
        if (e.domain === "binary_sensor") u.v.classList.toggle("on", !!e.value);
        // Long text (a summary or message) gets its own full-width line under the name
        if (e.domain === "text_sensor") u.v.parentElement.classList.toggle("long", (f ? f[0] : "").length > LONG_TEXT);
      }
    }
    if (u.svg) spark(e, u.svg);
    if (u.check) u.check.checked = !!e.value;
    if (u.sel) {
      u.sel.value = e.state || "";
      if (u.sel.selectedIndex < 0) u.sel.selectedIndex = 0;
    }
    if (u.num && document.activeElement !== u.num) u.num.value = f ? Number(e.value) : "";
    if (u.gauge) {
      const v = Math.max(0, Math.min(100, Number(e.value) || 0));
      u.gauge.querySelector(".arc").setAttribute("stroke-dasharray", `${(v / 100) * 314} 314`);
      u.gauge.querySelector(".t").textContent = f ? `${f[0]}%` : "–";
      // The tank drawing follows the level
      const water = document.querySelector(".hero .fill");
      if (water) water.setAttribute("transform", `translate(0 ${((50 - v) * 1.24).toFixed(1)})`);
    }
  }
}

let connected = false;
function setConn(on) {
  connected = on;
  const d = document.querySelector(".dot");
  if (d) d.classList.toggle("on", on);
}

function onState(ev) {
  const d = JSON.parse(ev.data);
  const key = d.name_id || d.id;
  let e = ents.get(key);
  if (!e) {
    if (!d.domain) return;
    e = { nameId: key, domain: d.domain, name: d.name, hist: [], ui: [] };
    ents.set(key, e);
    if (built) {
      clearTimeout(rebuild);
      rebuild = setTimeout(build, 300);
    }
  }
  // After a reconnect the backend sends every entity again with its details
  const resent = d.domain && e.hist.length > 0;
  if (d.domain) {
    Object.assign(e, { uom: d.uom, cat: d.entity_category, opts: d.option, min: d.min_value, max: d.max_value, step: d.step, group: d.sorting_group, weight: d.sorting_weight });
  }
  e.value = d.value;
  e.state = d.state;
  const v = Number(d.value);
  if (e.domain === "sensor" && !resent && !Number.isNaN(v) && d.value !== null) {
    e.hist.push(v);
    if (e.hist.length > HIST) e.hist.shift();
  }
  if (built) paint(e);
}

function onLog(ev) {
  const box = document.getElementById("log");
  if (!box) return;
  // biome-ignore lint: strip ANSI colours
  const t = ev.data.replace(/\x1b\[[\d;]*m/g, "");
  const line = $("div", /\[E\]/.test(t) ? "e" : /\[W\]/.test(t) ? "w" : "", esc(t));
  // Follow new lines only while the view is at the end
  const atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
  box.append(line);
  while (box.childElementCount > 200) box.firstChild.remove();
  if (atEnd) box.scrollTop = box.scrollHeight;
}

function connect() {
  const es = new EventSource("/events");
  es.addEventListener("ping", (ev) => {
    if (ev.data) Object.assign(cfg, JSON.parse(ev.data));
    setConn(true);
  });
  es.addEventListener("sorting_group", (ev) => {
    const g = JSON.parse(ev.data);
    groups.set(g.name, g.sorting_weight);
  });
  es.addEventListener("state", onState);
  es.addEventListener("log", onLog);
  es.onopen = () => setConn(true);
  es.onerror = () => {
    setConn(false);
    // EventSource gives up after an HTTP error (e.g. no free socket): try again later
    if (es.readyState === EventSource.CLOSED) setTimeout(connect, 5000);
  };
}

// Phone layout and the white house tab icon, as on ESPHome's stock page
// (the page web_server serves has an empty icon link and no viewport tag)
function head() {
  if (!document.querySelector("meta[name=viewport]")) {
    const m = $("meta");
    m.name = "viewport";
    m.content = "width=device-width, initial-scale=1";
    document.head.append(m);
  }
  let icon = document.querySelector("link[rel~='icon']");
  if (!icon) {
    icon = $("link");
    icon.rel = "icon";
    document.head.append(icon);
  }
  icon.href =
    'data:image/svg+xml,<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg"><style>path{stroke-width:1;fill:black;stroke:black;stroke-linecap:round;stroke-linejoin:round}@media (prefers-color-scheme:dark){path{fill:white;stroke:white}}</style><path d="M1.3 18H5v10h21.8V18h3.7l-3.7-3.7V7.8h-2.4V12l-8.7-8.7L1.3 18Z"/></svg>';
}

head();
connect();
// The backend sends every entity once with its details right after connecting
setTimeout(() => {
  if (!built) build();
}, 700);
