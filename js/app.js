/* App: screens (home → category → plan → player), plan editing and the workout timer. */
(function () {
  "use strict";
  const { CATEGORIES, EXERCISES, PLANS, WEEK } = window.HIIT_DATA;
  const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
  const CAT = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const app = $("#app"), sheetHost = $("#sheet");

  /* ---------- icons ---------- */
  const I = (d, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra || ""}>${d}</svg>`;
  const ICON = {
    back: I('<path d="m15 5-7 7 7 7"/>'), close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    play: I('<path d="M7 4.5v15l13-7.5-13-7.5Z" fill="currentColor"/>'), pause: I('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
    next: I('<path d="M5 5v14l10-7L5 5Z" fill="currentColor"/><path d="M19 5v14"/>'), prev: I('<path d="M19 5v14L9 12l10-7Z" fill="currentColor"/><path d="M5 5v14"/>'),
    sound: I('<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    mute: I('<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'),
    info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'), check: I('<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="2.6"/>'),
    up: I('<path d="m6 14 6-6 6 6"/>'), down: I('<path d="m6 10 6 6 6-6"/>'), chev: I('<path d="m9 5 7 7-7 7"/>'),
    trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    clock: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'), repeat: I('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'),
    list: I('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
    install: I('<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14"/>'), copy: I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>'),
    edit: I('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>'), voice: I('<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    brand: I('<path d="M7 4h10M5 8h14M7 20h10M5 16h14"/><path d="M9 4v16M15 4v16"/>', 'stroke-width="2.5"')
  };
  const CAT_IMG = { hiit: "jump-squats", weights: "barbell-squat" };

  /* ---------- storage ---------- */
  const KEY = "hiit-pro-v1";
  const DEFAULTS = { voice: true, voiceVol: 100, fx: true, fxVol: 80, tick: "all", countdown: 5, prep: 10, halfway: true, explain: true, vibrate: true, wake: true };
  let store = { plans: {}, settings: {}, history: [] };
  try { const raw = JSON.parse(localStorage.getItem(KEY) || "null"); if (raw && typeof raw === "object") store = Object.assign(store, raw); } catch (e) { /* fresh start */ }
  store.settings = Object.assign({}, DEFAULTS, store.settings);
  // Sections were cut down to Weight Training and HIIT: drop saved edits of removed plans, refile own plans.
  Object.keys(store.plans).forEach(id => { const p = store.plans[id]; const def = PLANS.find(x => x.id === id); if (!p || (!p.custom && (!def || (p.v || 1) !== (def.v || 1)))) delete store.plans[id]; else if (!CAT[p.cat]) p.cat = "hiit"; });
  const S = store.settings;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { toast("Could not save on this device"); } };
  const syncSound = () => Sound.configure({ voice: S.voice, voiceVol: S.voiceVol / 100, fx: S.fx, fxVol: S.fxVol / 100 });
  syncSound();

  const cleanPlan = p => { p.items = (p.items || []).filter(it => EX[it.ex]); return p; };
  const getPlan = id => { const p = store.plans[id] || PLANS.find(x => x.id === id); return p ? cleanPlan(p) : null; };
  const plansFor = cat => PLANS.filter(p => p.cat === cat).map(p => getPlan(p.id))
    .concat(Object.values(store.plans).filter(p => p.custom && p.cat === cat).map(cleanPlan));
  function editPlan(id, fn) { const p = clone(getPlan(id)); fn(p); if (!p.custom) p.edited = true; store.plans[id] = p; save(); }

  /* ---------- time maths ---------- */
  const fmt = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const fmtClock = s => { s = Math.max(0, Math.ceil(s)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const fmtMin = s => (s < 60 ? `${Math.round(s)} sec` : `${Math.round(s / 60)} min`);
  const SEC_PER_REP = 3;
  const estimate = st => (st.dur != null ? st.dur : st.item.reps * SEC_PER_REP);

  function buildSteps(plan, prep) {
    const steps = [], work = [];
    const rounds = Math.max(1, plan.rounds || 1);
    for (let r = 1; r <= rounds; r++) plan.items.forEach((item, idx) => {
      const sets = Math.max(1, item.sets || 1);
      for (let s = 1; s <= sets; s++) work.push({ kind: "work", item, idx, ex: EX[item.ex], round: r, set: s, sets, dur: item.mode === "reps" ? null : item.work });
    });
    work.forEach((w, n) => {
      w.n = n; steps.push(w);
      const nx = work[n + 1];
      if (!nx) return;
      const rest = nx.round !== w.round && plan.roundRest > 0 ? plan.roundRest : w.item.rest;
      if (rest > 0) steps.push({ kind: "rest", dur: rest, ex: nx.ex, item: nx.item, idx: nx.idx, round: w.round, after: w, upcoming: nx });
    });
    if (prep > 0 && work.length) steps.unshift({ kind: "prep", dur: prep, ex: work[0].ex, item: work[0].item, idx: 0, round: 1, upcoming: work[0] });
    return { steps, work };
  }
  const planSeconds = plan => buildSteps(plan, 0).steps.reduce((a, s) => a + estimate(s), 0);
  const repTxt = it => (it.lo && it.lo < it.reps ? `${it.lo}–${it.reps}` : String(it.reps));
  const itemSummary = it => {
    const w = it.mode === "reps" ? `${repTxt(it)} reps` : `${it.work} sec`;
    return `${it.sets > 1 ? it.sets + " × " : ""}${w}${it.kg ? " · " + it.kg + " kg" : ""}${it.rest ? " · rest " + it.rest + " sec" : ""}`;
  };

  /* ---------- small UI helpers ---------- */
  let figs = [];
  const killFigs = root => { figs = figs.filter(f => { if (!root || root.contains(f.host)) { f.c.destroy(); return false; } return true; }); };
  const mountFigs = root => $$("[data-fig]", root).forEach(host => figs.push({ host, c: Figure.mount(host, host.dataset.fig, host.classList.contains("thumb") ? { fps: 24 } : null) }));
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1900); }
  const vibrate = p => { if (S.vibrate && navigator.vibrate) navigator.vibrate(p); };
  const go = hash => { if (location.hash === hash) route(); else location.hash = hash; };
  const topbar = (backHref, title, right) => `<header class="top">
    ${backHref ? `<a class="icon-btn" href="${backHref}" aria-label="Back">${ICON.back}</a>` : `<div class="brand"><span class="brand-mark">${ICON.brand}</span>HIIT TIMER</div>`}
    ${title ? `<div class="top-title">${esc(title)}</div>` : ""}
    <div class="top-actions">${right || ""}<button class="icon-btn" data-act="settings" aria-label="Settings">${ICON.gear}</button></div></header>`;
  const stepper = (label, field, value, unit, idx) => `<div class="stepper"><span class="st-label">${label}</span><div class="st-ctl">
      <button data-act="step" data-field="${field}" data-d="-1" ${idx != null ? `data-i="${idx}"` : ""} aria-label="Decrease ${label}">${ICON.minus}</button>
      <button class="st-val" data-act="type" data-field="${field}" ${idx != null ? `data-i="${idx}"` : ""} title="Tap to type a value"><b>${value}</b>${unit ? `<small>${unit}</small>` : ""}</button>
      <button data-act="step" data-field="${field}" data-d="1" ${idx != null ? `data-i="${idx}"` : ""} aria-label="Increase ${label}">${ICON.plus}</button></div></div>`;
  const FIELD = {
    work: { step: 5, min: 5, max: 900, name: "Work seconds" }, reps: { step: 1, min: 1, max: 200, name: "Reps" }, sets: { step: 1, min: 1, max: 12, name: "Sets" },
    rest: { step: 5, min: 0, max: 600, name: "Rest seconds" }, kg: { step: 2.5, min: 0, max: 500, name: "Weight (kg)" },
    rounds: { step: 1, min: 1, max: 20, name: "Rounds" }, roundRest: { step: 5, min: 0, max: 600, name: "Rest between rounds (seconds)" },
    allWork: { step: 5, min: 5, max: 900, name: "Work seconds for every exercise" }, allRest: { step: 5, min: 0, max: 600, name: "Rest seconds for every exercise" }
  };

  /* ---------- HOME ---------- */
  function weekStats() {
    const now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).getTime();
    const wk = store.history.filter(h => h.t >= start);
    return { count: wk.length, mins: Math.round(wk.reduce((a, h) => a + h.secs, 0) / 60), total: store.history.length };
  }
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function weekCard() {
    const now = new Date(), today = now.getDay();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((today + 6) % 7)).getTime();
    const short = p => (!p ? "Rest" : p.cat === "weights" ? p.name.split(/[ ·]/)[0] : CAT[p.cat].name);
    const chips = [1, 2, 3, 4, 5, 6, 0].map((d, i) => {
      const p = WEEK[d] && getPlan(WEEK[d]), from = monday + i * 864e5;
      const done = store.history.some(h => h.t >= from && h.t < from + 864e5);
      const cls = `day${d === today ? " today" : ""}${done ? " done" : ""}${p ? "" : " rest"}`;
      const inner = `<small>${DAYS[d].slice(0, 3)}</small><i>${done ? ICON.check : ""}</i><b>${short(p)}</b>`;
      return p ? `<a class="${cls}" href="#/p/${p.id}" style="--c:${CAT[p.cat].color}" aria-label="${DAYS[d]}: ${esc(p.name)}">${inner}</a>` : `<span class="${cls}" aria-label="${DAYS[d]}: rest day">${inner}</span>`;
    }).join("");
    const tp = WEEK[today] && getPlan(WEEK[today]);
    const todayRow = tp
      ? `<a class="today-row" href="#/p/${tp.id}" style="--c:${CAT[tp.cat].color}">${thumb(EX[tp.items[0].ex], "lg")}
          <span class="item-txt"><small class="eyebrow">Today · ${DAYS[today]}</small><b>${esc(tp.name)}</b><small>${fmtMin(planSeconds(tp))} · ${tp.items.length} exercises</small></span><span class="cat-go">${ICON.chev}</span></a>`
      : `<div class="today-row"><span class="thumb lg fin">${ICON.check}</span><span class="item-txt"><small class="eyebrow">Today · ${DAYS[today]}</small><b>Rest day</b><small>Walk, stretch and sleep well. Muscles grow today.</small></span></div>`;
    return `<section class="card glass week"><div class="section-head"><div class="section-title">Your week</div><span class="pill">4 gym · 2 HIIT · 1 rest</span></div>
      <div class="days">${chips}</div>${todayRow}</section>`;
  }
  function viewHome() {
    const st = weekStats(), last = store.history[store.history.length - 1], lastPlan = last && getPlan(last.plan);
    app.innerHTML = `<main class="page">${topbar(null, "", `<button class="icon-btn" data-act="library" aria-label="Exercise library">${ICON.list}</button><button class="icon-btn install" id="install" data-act="install" aria-label="Install app" hidden>${ICON.install}</button>`)}
      <section class="hello"><div class="eyebrow">Your training</div><h1>What are we<br>training today?</h1>
        <p class="sub">Follow your week, or pick any plan below.</p></section>
      ${weekCard()}
      <section class="cats">${CATEGORIES.map(c => `<a class="cat glass" href="#/c/${c.id}" style="--c:${c.color}">
        <div class="cat-fig"><img src="images/thumb/${CAT_IMG[c.id]}.webp" alt="" decoding="async"></div>
        <div class="cat-txt"><div class="eyebrow">${c.tag}</div><h2>${c.name}</h2><p>${c.blurb}</p>
        <span class="pill">${plansFor(c.id).length} plans</span></div><span class="cat-go">${ICON.chev}</span></a>`).join("")}</section>
      <section class="strip">
        <div class="stat glass"><div class="stat-label">This week</div><div class="stat-value">${st.count}<small> workouts</small></div></div>
        <div class="stat glass"><div class="stat-label">Active time</div><div class="stat-value">${st.mins}<small> min</small></div></div>
        <div class="stat glass"><div class="stat-label">All time</div><div class="stat-value">${st.total}<small> done</small></div></div>
      </section>
      ${lastPlan ? `<a class="again glass" href="#/p/${lastPlan.id}" style="--c:${CAT[lastPlan.cat].color}"><span class="again-ic">${ICON.repeat}</span><span><small>Last workout</small><b>${esc(lastPlan.name)}</b></span><span class="cat-go">${ICON.chev}</span></a>` : ""}
    </main>`;
    if (deferredInstall) $("#install").hidden = false;
  }

  /* ---------- CATEGORY ---------- */
  function viewCategory(catId) {
    const c = CAT[catId]; if (!c) return go("#/");
    const plans = plansFor(catId);
    app.innerHTML = `<main class="page" style="--c:${c.color}">${topbar("#/", "")}
      <section class="hello"><div class="eyebrow">${c.tag}</div><h1>${c.name}</h1><p class="sub">${c.blurb}</p></section>
      <section class="plans">${plans.map(p => `<a class="plan glass" href="#/p/${p.id}">
          <div class="plan-thumbs">${p.items.slice(0, 3).map(it => `${thumb(EX[it.ex])}`).join("")}</div>
          <div class="plan-txt"><h2>${esc(p.name)}${p.custom ? '<span class="tag">Custom</span>' : p.edited ? '<span class="tag">Edited</span>' : ""}</h2><p>${esc(p.sub || "")}</p>
          <div class="meta"><span>${ICON.clock}${fmtMin(planSeconds(p))}</span><span>${p.items.length} exercises</span>${p.rounds > 1 ? `<span>${p.rounds} rounds</span>` : ""}</div></div>
          <span class="cat-go">${ICON.chev}</span></a>`).join("")}
        <button class="plan plan-new" data-act="new-plan" data-cat="${catId}">${ICON.plus}<span>Create your own plan</span></button>
      </section></main>`;
  }

  /* ---------- PLAN ---------- */
  let openItem = -1;
  function viewPlan(id) {
    const p = getPlan(id); if (!p) return go("#/");
    const c = CAT[p.cat], timed = p.items.filter(it => it.mode !== "reps");
    const uniform = (arr, f) => (arr.length && arr.every(it => it[f] === arr[0][f]) ? arr[0][f] : "–");
    app.innerHTML = `<main class="page plan-page" style="--c:${c.color}" data-plan="${esc(id)}">${topbar("#/c/" + p.cat, c.name)}
      <section class="hello"><div class="eyebrow">${c.tag}</div><h1>${esc(p.name)}</h1><p class="sub">${esc(p.sub || "")}</p>
        <div class="meta big"><span>${ICON.clock}${fmt(planSeconds(p) + S.prep)}</span><span>${p.items.length} exercises</span><span>${p.rounds} round${p.rounds > 1 ? "s" : ""}</span></div>
        <div class="plan-actions">
          <button class="chip" data-act="rename">${ICON.edit}Rename</button>
          <button class="chip" data-act="duplicate">${ICON.copy}Duplicate</button>
          ${p.custom ? `<button class="chip danger" data-act="delete-plan">${ICON.trash}Delete</button>` : p.edited ? `<button class="chip" data-act="reset-plan">${ICON.repeat}Reset to original</button>` : ""}
        </div></section>
      <div class="plan-grid">
        <section class="card glass globals"><div class="section-title">Session settings</div>
          ${stepper("Rounds", "rounds", p.rounds, "")}
          ${stepper("Round rest", "roundRest", p.roundRest, "sec")}
          ${timed.length > 1 ? stepper("All work times", "allWork", uniform(timed, "work"), "sec") : ""}
          ${p.items.length > 1 ? stepper("All rests", "allRest", uniform(p.items, "rest"), "sec") : ""}
          <p class="footnote">Tap an exercise to change its time, reps, sets, rest or weight. Tap any number to type an exact value.</p>
        </section>
        <section class="card glass"><div class="section-head"><div class="section-title">Exercises</div><span class="pill">in order</span></div>
          <ol class="items">${p.items.map((it, i) => itemRow(p, it, i)).join("") || '<li class="empty">No exercises yet — add your first one below.</li>'}</ol>
          <button class="add" data-act="add-ex">${ICON.plus}Add exercise</button>
        </section>
      </div>
      <div class="start-bar"><button class="btn primary big" data-act="start" ${p.items.length ? "" : "disabled"}>${ICON.play}Start workout<small>${fmt(planSeconds(p) + S.prep)}</small></button></div>
    </main>`;
  }
  function itemRow(p, it, i) {
    const e = EX[it.ex], open = i === openItem;
    return `<li class="item ${open ? "open" : ""}">
      <button class="item-main" data-act="toggle" data-i="${i}" aria-expanded="${open}"><span class="num">${i + 1}</span>${thumb(e)}
        <span class="item-txt"><b>${esc(e.name)}</b><small>${itemSummary(it)}</small></span><span class="chev">${ICON.down}</span></button>
      ${open ? `<div class="editor">
        <div class="seg" role="group" aria-label="Count by"><button data-act="mode" data-i="${i}" data-v="time" class="${it.mode !== "reps" ? "on" : ""}">Timed</button><button data-act="mode" data-i="${i}" data-v="reps" class="${it.mode === "reps" ? "on" : ""}">Reps</button></div>
        <div class="fields">
          ${it.mode === "reps" ? stepper("Reps", "reps", it.reps, "", i) : stepper("Work", "work", it.work, "sec", i)}
          ${stepper("Sets", "sets", it.sets, "", i)}
          ${stepper("Rest after", "rest", it.rest, "sec", i)}
          ${stepper("Weight", "kg", it.kg || 0, "kg", i)}
        </div>
        <div class="row-actions"><button class="chip" data-act="howto" data-ex="${e.id}">${ICON.info}How to do it</button><span class="grow"></span>
          <button class="icon-btn sm" data-act="move" data-i="${i}" data-d="-1" aria-label="Move up" ${i === 0 ? "disabled" : ""}>${ICON.up}</button>
          <button class="icon-btn sm" data-act="move" data-i="${i}" data-d="1" aria-label="Move down" ${i === p.items.length - 1 ? "disabled" : ""}>${ICON.down}</button>
          <button class="icon-btn sm danger" data-act="remove" data-i="${i}" aria-label="Remove exercise">${ICON.trash}</button></div>
      </div>` : ""}</li>`;
  }
  function applyStep(planId, field, idx, value, delta) {
    const f = FIELD[field];
    const fix = v => clamp(Math.round(v / (f.step < 1 ? 0.5 : 1)) * (f.step < 1 ? 0.5 : 1), f.min, f.max);
    editPlan(planId, p => {
      const upd = cur => fix(value != null ? value : cur + delta * f.step);
      if (field === "rounds" || field === "roundRest") p[field] = upd(p[field] || 0);
      else if (field === "allWork") p.items.forEach(it => { if (it.mode !== "reps") it.work = fix(value != null ? value : it.work + delta * f.step); });
      else if (field === "allRest") p.items.forEach(it => { it.rest = fix(value != null ? value : it.rest + delta * f.step); });
      else if (p.items[idx]) p.items[idx][field] = upd(p.items[idx][field] || 0);
    });
  }

  /* ---------- sheets ---------- */
  let sheetOnClose = null;
  function openSheet(title, html, cls, onClose) {
    closeSheet(true);
    sheetOnClose = onClose || null;
    sheetHost.innerHTML = `<div class="sheet-back" data-act="close-sheet"></div><div class="sheet glass ${cls || ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="sheet-head"><h2>${esc(title)}</h2><button class="icon-btn" data-act="close-sheet" aria-label="Close">${ICON.close}</button></header><div class="sheet-body">${html}</div></div>`;
    sheetHost.hidden = false; document.body.classList.add("has-sheet");
    mountFigs(sheetHost);
  }
  function closeSheet(silent) {
    if (sheetHost.hidden) return;
    killFigs(sheetHost); Sound.stopVoice();
    sheetHost.hidden = true; sheetHost.innerHTML = ""; document.body.classList.remove("has-sheet");
    const cb = sheetOnClose; sheetOnClose = null; if (cb && !silent) cb();
  }
  // Realistic model: two aligned frames (start, end) cross-faded in a loop, working muscles lit.
  const MODELS = new Set(window.EX_MODELS || []);
  const modelHTML = e => `<span class="model" role="img" aria-label="${esc(e.name)}: correct form, start to end, working muscles highlighted"><img src="images/model/${e.id}-a.webp" alt="" decoding="async"><img class="m-b" src="images/model/${e.id}-b.webp" alt="" decoding="async"></span>`;
  const thumb = (e, cls) => MODELS.has(e.id) ? `<span class="thumb ph${cls ? " " + cls : ""}"><img src="images/thumb/${e.id}.webp" alt="" width="160" height="160" loading="lazy" decoding="async"></span>` : `<span class="thumb${cls ? " " + cls : ""}" data-fig="${e.anim}"></span>`;
  function sheetExercise(exId, onClose) {
    const e = EX[exId]; if (!e) return;
    openSheet(CAT[e.cat].name + (e.equip ? " · " + e.equip : ""), `<div class="ex-sheet" style="--c:${CAT[e.cat].color}">
      <div class="ex-media">
        ${MODELS.has(e.id) ? `<div class="ex-model">${modelHTML(e)}</div>` : `<div class="ex-fig" data-fig="${e.anim}"></div>`}</div>
      <div class="ex-info"><h2>${esc(e.name)}</h2><p class="lead">${esc(e.desc)}</p>
        <button class="btn voice-btn" data-act="speak" data-ex="${e.id}">${ICON.voice}Listen to the coach</button>
        <div class="section-title">Muscles worked</div>
        <figure class="mm"><img src="images/muscles/${e.id}.webp" width="760" height="672" alt="Front and back of the body with the muscles used in ${esc(e.name)} highlighted" loading="lazy" decoding="async">
          <figcaption><span>Front</span><span>Back</span></figcaption>
          <div class="mm-key"><span><i></i>Main muscle</span><span><i class="k2"></i>Also working</span></div></figure>
        <div class="chips">${e.muscles.map((m, i) => `<span class="pill${i ? "" : " on"}">${esc(m)}</span>`).join("")}</div>
        <div class="section-title">How to do it</div><ol class="steps">${e.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
        <div class="tip"><b>Coach tip</b>${esc(e.tip)}</div></div></div>`, "wide", onClose);
  }
  function sheetPicker(title, onPick, startCat) {
    let cat = startCat || "all", q = "";
    const draw = () => {
      const list = EXERCISES.filter(e => (cat === "all" || e.cat === cat) && (!q || e.name.toLowerCase().includes(q)));
      $("#pickList").innerHTML = list.map(e => `<button class="pick" data-pick="${e.id}">${thumb(e)}<span class="item-txt"><b>${esc(e.name)}</b><small>${esc(e.muscles.slice(0, 3).join(" · "))}</small></span><span class="pill" style="--c:${CAT[e.cat].color}">${CAT[e.cat].name}</span></button>`).join("") || '<p class="empty">Nothing matches that search.</p>';
      killFigs($("#pickList")); mountFigs($("#pickList"));
      $$("#pickTabs button").forEach(b => b.classList.toggle("on", b.dataset.cat === cat));
    };
    openSheet(title, `<input id="pickQ" class="search" type="search" placeholder="Search exercises" aria-label="Search exercises">
      <div class="seg scroll" id="pickTabs"><button data-cat="all">All</button>${CATEGORIES.map(c => `<button data-cat="${c.id}">${c.name}</button>`).join("")}</div>
      <div class="pick-list" id="pickList"></div>`, "tall");
    draw();
    $("#pickQ").oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
    $("#pickTabs").onclick = e => { const b = e.target.closest("button"); if (b) { cat = b.dataset.cat; draw(); } };
    $("#pickList").onclick = e => { const b = e.target.closest("[data-pick]"); if (b) onPick(b.dataset.pick); };
  }
  function sheetSettings() {
    const tog = (k, label, hint) => `<label class="set-row"><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ""}</span><input type="checkbox" data-set="${k}" ${S[k] ? "checked" : ""}><i class="switch"></i></label>`;
    const sel = (k, label, opts) => `<div class="set-row"><span><b>${label}</b></span><div class="seg sm">${opts.map(([v, t]) => `<button data-setv="${k}" data-v="${v}" class="${String(S[k]) === String(v) ? "on" : ""}">${t}</button>`).join("")}</div></div>`;
    const rng = (k, label) => `<div class="set-row col"><span><b>${label}</b><em id="rv-${k}">${S[k]}%</em></span><input type="range" min="0" max="150" step="5" value="${S[k]}" data-range="${k}" aria-label="${label}"></div>`;
    openSheet("Timer & voice settings", `<div class="set-group"><div class="section-title">Coach voice</div>
        ${tog("voice", "Voice coach", "Announces each exercise, what's next, and counts you down")}
        ${tog("explain", "Explain each move", "Coach describes the next exercise during longer rests")}
        ${tog("halfway", "Halfway &amp; 10-second calls")}
        ${rng("voiceVol", "Voice volume")}
        <button class="btn" data-act="test-voice">${ICON.voice}Test voice</button></div>
      <div class="set-group"><div class="section-title">Timer sounds</div>
        ${tog("fx", "Beeps &amp; ticks")}
        ${sel("tick", "Tick-tock", [["all", "Every second"], ["last10", "Last 10 s"], ["off", "Off"]])}
        ${sel("countdown", "Count down the last", [[5, "5 s"], [3, "3 s"], [0, "Off"]])}
        ${rng("fxVol", "Sound volume")}</div>
      <div class="set-group"><div class="section-title">Workout</div>
        ${sel("prep", "Get-ready time", [[5, "5 s"], [10, "10 s"], [20, "20 s"], [0, "None"]])}
        ${tog("vibrate", "Vibration", "On phones that support it")}
        ${tog("wake", "Keep screen on")}</div>`, "tall", () => { if (!P) route(); });
    sheetHost.onchange = e => { const k = e.target.dataset.set; if (k) { S[k] = e.target.checked; save(); syncSound(); } };
    sheetHost.oninput = e => { const k = e.target.dataset.range; if (k) { S[k] = Number(e.target.value); $("#rv-" + k).textContent = S[k] + "%"; save(); syncSound(); } };
  }

  /* ---------- PLAYER ---------- */
  let P = null;
  const cue = (k, t) => ({ k, t });
  const nameCue = e => cue("name-" + e.id, e.name);
  const NUM = ["", "one", "two", "three", "four", "five"];

  function viewPlayer(id) {
    const plan = getPlan(id); if (!plan || !plan.items.length) return go("#/");
    const built = buildSteps(plan, S.prep), c = CAT[plan.cat];
    P = { plan, steps: built.steps, work: built.work, i: 0, running: false, started: false, finished: false, dur: 0, remaining: 0, endsAt: 0, lastSec: -1,
      stepStart: 0, activeMs: 0, lastNow: 0, raf: 0, timer: 0, explained: new Set(), total: built.steps.reduce((a, s) => a + estimate(s), 0), fig: null, wake: null };
    app.innerHTML = `<div class="player" id="player" style="--c:${c.color}">
      <header class="p-top"><button class="icon-btn" data-act="p-close" aria-label="End workout">${ICON.close}</button>
        <div class="p-title"><b>${esc(plan.name)}</b><small id="pMeta"></small></div>
        <button class="icon-btn" data-act="p-info" aria-label="How to do this exercise">${ICON.info}</button>
        <button class="icon-btn" data-act="p-sound" id="pSound" aria-label="Toggle sound">${S.voice || S.fx ? ICON.sound : ICON.mute}</button></header>
      <div class="p-body"><div class="p-main">
        <div class="ringwrap"><svg class="ring" viewBox="0 0 100 100"><circle class="ring-bg" cx="50" cy="50" r="46"/><circle class="ring-fg" id="pRing" cx="50" cy="50" r="46" pathLength="100"/></svg>
          <div class="p-fig" id="pFig"></div><div class="p-model" id="pModel" hidden></div></div>
        <div class="p-phase" id="pPhase"></div><h2 class="p-name" id="pName"></h2>
        <div class="p-timer" id="pTimer" role="timer"></div><div class="p-sub" id="pSub"></div>
        <div class="p-prog"><div class="bar"><i id="pFill"></i></div><div class="p-prog-meta"><span id="pElapsed">0:00</span><span id="pTotal">${fmt(P.total)}</span></div></div>
        <div class="p-controls"><button class="control" data-act="p-prev" aria-label="Previous">${ICON.prev}</button>
          <button class="control primary" data-act="p-main" id="pMain"></button>
          <button class="control" data-act="p-next" aria-label="Skip">${ICON.next}</button></div>
        <button class="chip p-more" id="pMore" data-act="p-more" hidden>${ICON.plus}15 seconds rest</button>
      </div><aside class="p-side">
        <div class="nextcard glass" id="pNext"></div>
        <div class="card glass p-listcard"><div class="section-head"><div class="section-title">Session map</div><span class="pill">${P.work.length} sets</span></div><ol class="p-list" id="pList">${P.work.map(w => `<li data-n="${w.n}"><span class="num">${plan.rounds > 1 ? w.round + "." : ""}${w.idx + 1}</span><b>${esc(w.ex.name)}</b><small>${w.sets > 1 ? `Set ${w.set} of ${w.sets} · ` : ""}${w.dur != null ? w.dur + " sec" : repTxt(w.item) + " reps"}</small></li>`).join("")}</ol></div>
      </aside></div>
      <div class="p-done" id="pDone" hidden></div></div>`;
    P.fig = Figure.mount($("#pFig"), P.steps[0].ex.anim);
    enterStep(0, true);
    if (autoStart) { autoStart = false; playerStart(); }
  }
  let autoStart = false;

  function preloadVoice() {
    const keys = ["five", "four", "three", "two", "one", "start", "rest", "get-ready", "halfway", "ten-left", "next-up", "first-up", "complete", "round-2", "round-3", "round-4", "round-5", "final-round", "last-set", "set-complete", "paused", "lets-go"];
    P.plan.items.forEach(it => { keys.push("name-" + it.ex); if (S.explain) keys.push("desc-" + it.ex); });
    Sound.preload(keys);
  }
  async function wakeOn() { try { if (S.wake && navigator.wakeLock && !P.wake) { P.wake = await navigator.wakeLock.request("screen"); P.wake.addEventListener("release", () => { if (P) P.wake = null; }); } } catch (e) { /* not allowed */ } }
  function wakeOff() { if (P && P.wake) { P.wake.release().catch(() => {}); P.wake = null; } }

  function playerStart() {
    Sound.unlock(); preloadVoice();
    P.started = true; P.running = true;
    const now = performance.now();
    P.endsAt = now + P.remaining * 1000; P.stepStart = now - (P.up || 0) * 1000; P.lastNow = now;
    wakeOn(); announce(P.steps[P.i]);
    clearInterval(P.timer); P.timer = setInterval(logic, 200);
    cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(frame);
    paintStatic();
  }
  function playerPause(quiet) {
    if (!P || !P.running) return;
    const now = performance.now();
    P.running = false; P.remaining = Math.max(0, (P.endsAt - now) / 1000); P.up = (now - P.stepStart) / 1000;
    clearInterval(P.timer); cancelAnimationFrame(P.raf);
    Sound.stopVoice(); if (!quiet) Sound.say([cue("paused", "Paused")]);
    wakeOff(); paintStatic(); paint();
  }
  function playerResume() {
    if (!P || P.running || P.finished) return;
    if (!P.started) return playerStart();
    Sound.unlock();
    const now = performance.now();
    P.running = true; P.endsAt = now + P.remaining * 1000; P.stepStart = now - (P.up || 0) * 1000; P.lastNow = now;
    Sound.say([cue("lets-go", "Let's go")], { interrupt: true });
    wakeOn(); clearInterval(P.timer); P.timer = setInterval(logic, 200); cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(frame);
    paintStatic();
  }

  /* voice + sound when a step begins */
  function announce(st) {
    const prev = P.steps[P.i - 1];
    if (st.kind === "prep") {
      const parts = [cue("get-ready", "Get ready"), cue("first-up", "First up"), nameCue(st.ex)];
      if (S.explain && st.dur >= 18) { parts.push(cue("desc-" + st.ex.id, st.ex.say)); P.explained.add(st.ex.id); }
      Sound.say(parts, { interrupt: true });
    } else if (st.kind === "work") {
      Sound.beep("go"); vibrate([80, 40, 160]);
      const parts = [];
      if (!prev || prev.kind === "work") parts.push(nameCue(st.ex));
      parts.push(cue("start", "Start"));
      Sound.say(parts, { interrupt: true });
    } else {
      const w = st.after, nx = st.upcoming, parts = [];
      Sound.beep(w.dur == null ? "set" : "rest"); vibrate([60, 40, 60]);
      parts.push(cue("rest", "Rest"));
      if (nx.round !== w.round) parts.push(nx.round === P.plan.rounds ? cue("final-round", "Final round") : cue("round-" + nx.round, "Round " + nx.round));
      if (nx.ex !== w.ex || nx.round !== w.round) {
        parts.push(cue("next-up", "Next up"), nameCue(nx.ex));
        if (S.explain && st.dur >= 18 && !P.explained.has(nx.ex.id)) { parts.push(cue("desc-" + nx.ex.id, nx.ex.say)); }
        P.explained.add(nx.ex.id);
      } else if (nx.sets > 1 && nx.set === nx.sets) parts.push(cue("last-set", "Last set"));
      Sound.say(parts, { interrupt: true });
    }
  }
  function onSecond(sec, st) {
    if (S.countdown && sec <= S.countdown) {
      Sound.beep("count"); vibrate(25);
      if (NUM[sec]) Sound.say([cue(NUM[sec], String(sec))], { interrupt: true });
      return;
    }
    if (S.tick === "all" || (S.tick === "last10" && sec <= 10)) Sound.tick(sec);
    if (st.kind === "work" && S.halfway && !Sound.speaking()) {
      if (P.dur >= 30 && sec === Math.floor(P.dur / 2)) Sound.say([cue("halfway", "Halfway there")]);
      else if (P.dur >= 45 && sec === 10) Sound.say([cue("ten-left", "Ten seconds left")]);
    }
  }
  function enterStep(i, silent, base) {
    const st = P.steps[i], now = performance.now();
    P.i = i; P.dur = st.dur; P.remaining = st.dur || 0; P.up = 0;
    P.endsAt = (base || now) + (st.dur || 0) * 1000; P.stepStart = base || now; P.lastSec = st.dur;
    if (st.kind === "work") P.explained.add(st.ex.id);
    if (!silent) announce(st);
    paintStatic(); paint();
  }
  function finish() {
    P.running = false; P.finished = true;
    clearInterval(P.timer); cancelAnimationFrame(P.raf); wakeOff();
    Sound.beep("complete"); vibrate([120, 80, 120, 80, 300]);
    setTimeout(() => Sound.say([cue("complete", "Workout complete. Great job!")], { interrupt: true }), 700);
    const secs = Math.round(P.activeMs / 1000);
    if (secs >= 30) store.history.push({ t: Date.now(), plan: P.plan.id, name: P.plan.name, cat: P.plan.cat, secs });
    if (store.history.length > 400) store.history = store.history.slice(-400);
    save();
    const d = $("#pDone"); d.hidden = false;
    d.innerHTML = `<div class="done-card glass"><div class="done-ic">${ICON.check}</div><div class="eyebrow">Workout complete</div><h2>Great job!</h2><p class="sub">${esc(P.plan.name)}</p>
      <div class="strip"><div class="stat"><div class="stat-label">Time</div><div class="stat-value">${fmt(secs)}</div></div><div class="stat"><div class="stat-label">Sets done</div><div class="stat-value">${P.work.length}</div></div><div class="stat"><div class="stat-label">This week</div><div class="stat-value">${weekStats().count}</div></div></div>
      <div class="done-actions"><button class="btn" data-act="p-again">${ICON.repeat}Do it again</button><button class="btn primary" data-act="p-exit">Done</button></div></div>`;
    paintStatic();
  }
  function advance(base) { if (P.i >= P.steps.length - 1) finish(); else enterStep(P.i + 1, false, base); }
  /* timing logic — safe to call as often as we like (interval + animation frame) */
  function logic() {
    if (!P || !P.running) return;
    const now = performance.now();
    P.activeMs += Math.min(1500, now - P.lastNow); P.lastNow = now;
    let guard = 0;
    while (P.running && P.steps[P.i].dur != null && guard++ < 50) {
      const rem = (P.endsAt - now) / 1000;
      if (rem <= 0) { advance(P.endsAt); continue; }
      const sec = Math.ceil(rem);
      if (sec !== P.lastSec) { P.lastSec = sec; if (sec < P.dur) onSecond(sec, P.steps[P.i]); }
      P.remaining = rem; break;
    }
    if (P.running && P.steps[P.i].dur == null) P.up = (now - P.stepStart) / 1000;
  }
  function frame() { if (!P || !P.running) return; logic(); paint(); P.raf = requestAnimationFrame(frame); }

  function paint() {
    if (!P || P.finished) return;
    const st = P.steps[P.i], timed = st.dur != null;
    const frac = timed ? 1 - P.remaining / (P.dur || 1) : 1;
    $("#pRing").style.strokeDashoffset = String(100 - clamp(frac, 0, 1) * 100);
    const tt = timed ? fmtClock(P.remaining) : `${repTxt(st.item)}<small>reps</small>`;
    if (tt !== P.shown) { P.shown = tt; $("#pTimer").innerHTML = tt; }
    if (!timed) $("#pSub").textContent = subText(st) + ` · ${fmt(P.up || 0)}`;
    let done = 0; for (let k = 0; k < P.i; k++) done += estimate(P.steps[k]);
    done += estimate(st) * clamp(timed ? frac : (P.up || 0) / estimate(st), 0, 1);
    $("#pFill").style.width = clamp(done / P.total * 100, 0, 100) + "%";
    $("#pElapsed").textContent = fmt(P.activeMs / 1000);
    $("#player").classList.toggle("last", timed && P.running && P.remaining <= (S.countdown || 3));
  }
  const subText = st => [st.sets > 1 ? `Set ${st.set} of ${st.sets}` : "", st.item.kg ? `${st.item.kg} kg` : "", P.plan.rounds > 1 ? `Round ${st.round} of ${P.plan.rounds}` : ""].filter(Boolean).join(" · ");
  function paintStatic() {
    if (!P) return;
    const st = P.steps[P.i], el = $("#player"), isWork = st.kind === "work";
    el.className = `player phase-${st.kind}${P.running ? " running" : ""}${st.dur == null ? " reps" : ""}`;
    $("#pPhase").textContent = !P.started ? "Ready" : !P.running && !P.finished ? "Paused" : st.kind === "prep" ? "Get ready · first up" : isWork ? "Work" : "Rest · next up";
    $("#pName").textContent = st.ex.name;
    if (st.dur != null) $("#pSub").textContent = isWork ? subText(st) : subText(st.upcoming) || "Breathe and get set";
    const cur = isWork ? st : st.upcoming;
    $("#pMeta").textContent = `${P.plan.rounds > 1 ? `Round ${cur.round} of ${P.plan.rounds} · ` : ""}Exercise ${cur.idx + 1} of ${P.plan.items.length}`;
    P.fig.set(st.ex.anim); P.fig.speed(isWork && P.running ? 1 : 0.6); P.fig.play();
    const pm = $("#pModel"), hasModel = MODELS.has(st.ex.id);
    if (pm.dataset.ex !== (hasModel ? st.ex.id : "")) { pm.dataset.ex = hasModel ? st.ex.id : ""; pm.innerHTML = hasModel ? modelHTML(st.ex) : ""; }
    pm.hidden = !hasModel; $("#pFig").style.visibility = hasModel ? "hidden" : "";
    $("#pMain").innerHTML = P.running ? (st.dur == null ? `${ICON.check}<span>Done</span>` : `${ICON.pause}<span>Pause</span>`) : `${ICON.play}<span>${P.started ? "Resume" : "Start"}</span>`;
    $("#pMore").hidden = isWork || !P.started;
    $("#pSound").innerHTML = S.voice || S.fx ? ICON.sound : ICON.mute;
    /* "next" card: the exercise after the one on screen */
    const after = P.work[cur.n + 1];
    $("#pNext").innerHTML = after ? `${thumb(after.ex, "lg")}<span class="item-txt"><small>${isWork ? "Next" : "Then"}</small><b>${esc(after.ex.name)}</b><small>${after.sets > 1 ? `Set ${after.set} of ${after.sets} · ` : ""}${after.dur != null ? after.dur + " sec" : repTxt(after.item) + " reps"}${after.round !== cur.round ? ` · Round ${after.round}` : ""}</small></span>`
      : `<span class="thumb lg fin">${ICON.check}</span><span class="item-txt"><small>${isWork ? "Next" : "Then"}</small><b>Finish</b><small>Last one — give it everything</small></span>`;
    if (P.nextFig) P.nextFig.destroy();
    const nf = after && $("#pNext .thumb[data-fig]"); P.nextFig = nf ? Figure.mount(nf, after.ex.anim, { fps: 24 }) : null;
    $$("#pList li").forEach(li => { const n = Number(li.dataset.n); li.classList.toggle("active", n === cur.n); li.classList.toggle("done", n < cur.n); });
    const act = $("#pList li.active"); if (act && act.offsetParent) { const box = $("#pList"); box.scrollTop = act.offsetTop - box.offsetTop - box.clientHeight / 2 + act.clientHeight / 2; }
  }
  function playerJump(dir) {
    if (!P || P.finished) return;
    Sound.unlock();
    const elapsed = P.dur != null ? P.dur - P.remaining : P.up || 0;
    let i = P.i;
    if (dir > 0) { if (i >= P.steps.length - 1) return finish(); i++; }
    else if (elapsed < 3 && i > 0) { i--; if (P.steps[i].kind === "rest" && i > 0) i--; }
    const was = P.running;
    enterStep(i, !was);
    if (!was) { P.remaining = P.steps[i].dur || 0; }
  }
  function teardown() {
    if (!P) return;
    clearInterval(P.timer); cancelAnimationFrame(P.raf); wakeOff(); Sound.stopVoice(); if (P.fig) P.fig.destroy(); if (P.nextFig) P.nextFig.destroy();
    P = null;
  }

  /* ---------- routing ---------- */
  function route() {
    const h = location.hash || "#/", m = h.match(/^#\/(c|p|play)\/(.+)$/);
    teardown(); killFigs(); closeSheet(true);
    if (m && m[1] === "c") viewCategory(decodeURIComponent(m[2]));
    else if (m && m[1] === "p") viewPlan(decodeURIComponent(m[2]));
    else if (m && m[1] === "play") viewPlayer(decodeURIComponent(m[2]));
    else viewHome();
    mountFigs(app);
    if (!m || m[1] !== "p") openItem = -1;
    if (route.last !== h.split("?")[0]) window.scrollTo(0, 0);
    route.last = h;
  }
  const rerender = () => { const y = window.scrollY; route(); window.scrollTo(0, y); };

  /* ---------- actions ---------- */
  let deferredInstall = null;
  const planId = () => { const el = $(".plan-page"); return el ? el.dataset.plan : null; };
  const newId = () => "custom-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const ACT = {
    settings: () => sheetSettings(),
    library: () => sheetPicker("Exercise library", id => sheetExercise(id, () => ACT.library())),
    "close-sheet": () => closeSheet(),
    install: async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; const b = $("#install"); if (b) b.hidden = true; },
    "test-voice": () => { Sound.unlock(); Sound.say([cue("get-ready", "Get ready"), cue("three", "3"), cue("two", "2"), cue("one", "1"), cue("start", "Start")], { interrupt: true }); },
    speak: b => { Sound.unlock(); const e = EX[b.dataset.ex]; const was = S.voice; if (!was) Sound.configure({ voice: true }); Sound.say([cue("desc-" + e.id, e.say)], { interrupt: true }); if (!was) toast("Voice coach is off in settings — playing this once"); },
    howto: b => sheetExercise(b.dataset.ex),
    toggle: b => { const i = Number(b.dataset.i); openItem = openItem === i ? -1 : i; rerender(); },
    step: b => { applyStep(planId(), b.dataset.field, Number(b.dataset.i), null, Number(b.dataset.d)); rerender(); },
    type: b => {
      const f = FIELD[b.dataset.field], v = window.prompt(f.name + ` (${f.min}–${f.max})`, b.querySelector("b").textContent.replace("–", ""));
      if (v === null || v.trim() === "" || isNaN(Number(v))) return;
      applyStep(planId(), b.dataset.field, Number(b.dataset.i), Number(v), 0); rerender();
    },
    mode: b => { editPlan(planId(), p => { p.items[Number(b.dataset.i)].mode = b.dataset.v; }); rerender(); },
    move: b => { const i = Number(b.dataset.i), d = Number(b.dataset.d); editPlan(planId(), p => { const [it] = p.items.splice(i, 1); p.items.splice(i + d, 0, it); }); openItem = i + d; rerender(); },
    remove: b => { editPlan(planId(), p => { p.items.splice(Number(b.dataset.i), 1); }); openItem = -1; rerender(); },
    "add-ex": () => { const id = planId(), plan = getPlan(id); sheetPicker("Add an exercise", exId => {
      editPlan(id, p => { const last = p.items[p.items.length - 1], w = plan.cat === "weights";
        p.items.push(last ? Object.assign(clone(last), { ex: exId, kg: 0 }) : { ex: exId, mode: w ? "reps" : "time", work: 40, reps: 12, sets: w ? 3 : 1, rest: w ? 60 : 20, kg: 0 }); });
      closeSheet(true); openItem = getPlan(id).items.length - 1; rerender(); toast(EX[exId].name + " added");
    }, plan.cat); },
    rename: () => { const id = planId(), p = getPlan(id), v = window.prompt("Plan name", p.name); if (v && v.trim()) { editPlan(id, x => { x.name = v.trim().slice(0, 40); }); rerender(); } },
    duplicate: () => { const p = clone(getPlan(planId())); p.id = newId(); p.custom = true; delete p.edited; p.name = (p.name + " copy").slice(0, 40); p.sub = "My custom plan"; store.plans[p.id] = p; save(); openItem = -1; go("#/p/" + p.id); toast("Copy created — edit it freely"); },
    "reset-plan": () => { if (window.confirm("Reset this plan to its original exercises and times?")) { delete store.plans[planId()]; save(); openItem = -1; rerender(); } },
    "delete-plan": () => { const p = getPlan(planId()); if (window.confirm(`Delete "${p.name}"? This cannot be undone.`)) { delete store.plans[p.id]; save(); go("#/c/" + p.cat); } },
    "new-plan": b => { const cat = b.dataset.cat, w = cat === "weights", v = window.prompt("Name your plan", "My " + CAT[cat].name + " plan"); if (!v || !v.trim()) return;
      const p = { id: newId(), cat, custom: true, name: v.trim().slice(0, 40), sub: "My custom plan", rounds: w ? 1 : 2, roundRest: w ? 0 : 30, items: [] }; store.plans[p.id] = p; save(); go("#/p/" + p.id); },
    start: () => { Sound.unlock(); autoStart = true; go("#/play/" + encodeURIComponent(planId())); },
    "p-main": () => { if (!P || P.finished) return; if (!P.running) return playerResume(); if (P.steps[P.i].dur == null) { Sound.say([cue("set-complete", "Set complete")], { interrupt: true }); return advance(); } playerPause(); },
    "p-next": () => playerJump(1), "p-prev": () => playerJump(-1),
    "p-more": () => { if (!P) return; if (P.running) P.endsAt += 15000; else P.remaining += 15; P.dur += 15; P.total += 15; $("#pTotal").textContent = fmt(P.total); logic(); paint(); toast("+15 seconds"); },
    "p-sound": () => { const on = !(S.voice || S.fx); S.voice = on; S.fx = on; save(); syncSound(); paintStatic(); toast(on ? "Sound on" : "Sound muted"); },
    "p-info": () => { if (!P) return; const was = P.running; playerPause(true); sheetExercise(P.steps[P.i].ex.id, () => { if (was && P) playerResume(); }); },
    "p-close": () => { if (!P) return; if (P.started && !P.finished && !window.confirm("End this workout?")) return; go("#/p/" + P.plan.id); },
    "p-exit": () => go("#/"), "p-again": () => { autoStart = true; route(); }
  };
  document.addEventListener("click", e => {
    const sv = e.target.closest("[data-setv]");
    if (sv) { const k = sv.dataset.setv, v = sv.dataset.v; S[k] = isNaN(Number(v)) ? v : Number(v); save(); $$(`[data-setv="${k}"]`).forEach(b => b.classList.toggle("on", b === sv)); return; }
    const b = e.target.closest("[data-act]");
    if (b && ACT[b.dataset.act] && !b.disabled) { e.preventDefault(); ACT[b.dataset.act](b); }
  });
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && !sheetHost.hidden) return closeSheet();
    if (!P || !sheetHost.hidden || e.target.matches("input,textarea")) return;
    if (e.code === "Space") { e.preventDefault(); ACT["p-main"](); }
    else if (e.key === "ArrowRight") playerJump(1);
    else if (e.key === "ArrowLeft") playerJump(-1);
  });
  window.addEventListener("hashchange", route);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && P && P.running) { wakeOn(); logic(); paint(); } });
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstall = e; const b = $("#install"); if (b) b.hidden = false; });
  window.addEventListener("appinstalled", () => { deferredInstall = null; toast("App installed"); });

  route();
  if ("serviceWorker" in navigator && location.protocol !== "file:") window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
    /* keep the coach voice available offline */
    const warm = () => { if (window.caches && window.VOICE_CLIPS) caches.open("hiit-voice-v1").then(c => c.addAll(window.VOICE_CLIPS.map(k => `audio/voice/${k}.mp3`))).catch(() => {}); };
    (window.requestIdleCallback || (f => setTimeout(f, 4000)))(warm);
  });
})();
