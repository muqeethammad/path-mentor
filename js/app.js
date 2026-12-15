/* Path Mentor web – screens and router (hash routing, no build step needed) */
(() => {
const $ = s => document.querySelector(s);
const app = $('#app'); const api = PM.api; const E = PM.engine;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = x => Math.round(x * 100) + '%';
const occ = id => PM.OCCUPATIONS.find(o => o.id === id);
const go = h => { location.hash = h; };
const T = k => (PM.I18N[(api.me() || {}).lang || 'en'] || PM.I18N.en)[k] || PM.I18N.en[k] || k;
const ICON = {
  dashboard: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', assessment: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5', profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  matches: 'M12 2l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 9l6-1z', roadmap: 'M4 6h10M4 12h16M4 18h8M18 4v4M22 16v4', today: 'M4 5h16v16H4zM4 9h16M9 3v4M15 3v4M8 14l2 2 5-5',
  bridge: 'M3 17c3-6 15-6 18 0M3 17v3M21 17v3M8 13v7M16 13v7', progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2', mentor: 'M4 5h16v11H8l-4 4z', settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-2V4h-4v2L9 8 7 7l-2 4 2 1v0'
};
const icon = k => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[k]}"/></svg>`;
const NAV = ['dashboard', 'assessment', 'profile', 'matches', 'roadmap', 'today', 'bridge', 'progress', 'mentor', 'settings'];
const BOTTOM = ['dashboard', 'matches', 'roadmap', 'today', 'mentor'];

function modal(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(bg); const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  onMount && onMount(bg, close); return close;
}
function tipOn(e, html) { const t = $('#tip'); t.innerHTML = html; t.style.display = 'block'; t.style.left = (e.clientX + 12) + 'px'; t.style.top = (e.clientY + 12) + 'px'; }
function tipOff() { $('#tip').style.display = 'none'; }
window.PMtip = { on: tipOn, off: tipOff };

/* ---------------- public pages ---------------- */
function pubTop() {
  return `<header class="pub-top"><a class="brand" href="#/"><span class="logo">PM</span>Path Mentor</a>
  <div class="row"><a class="btn btn2 btn-sm" href="#/login">Log in</a><a class="btn btn-sm" href="#/register">Get started</a></div></header>`;
}
function landing() {
  app.innerHTML = pubTop() + `
  <section class="hero"><div>
    <h1>Find a direction that fits you — and take the first step today.</h1>
    <p>Path Mentor combines a personality assessment (OCEAN) and an interest assessment (RIASEC) with your skills and education to suggest careers worth exploring. It then turns your chosen direction into small weekly milestones and daily tasks, and adapts as your interests grow and change.</p>
    <div class="row" style="justify-content:flex-start;margin-top:18px"><a class="btn" href="#/register">Create free account</a><a class="btn btn2" href="#/login">I already have an account</a></div>
    <p class="small" style="margin-top:14px">For students from Class 8 onwards · Mobile app and website · English and Urdu</p>
  </div>
  <div class="mock"><div class="card"><div class="row"><b>1. Data Scientist</b><span class="tag">0.82</span></div><div class="muted small">Why: strong Investigative interest, high Openness, existing maths skills.</div>
  ${[['Interests', 88], ['Skills', 62], ['Personality', 79], ['Education', 100]].map(([k, v]) => `<div class="row small muted"><span>${k}</span><span>${v}%</span></div><div class="bar"><b style="width:${v}%"></b></div>`).join('')}</div>
  <div class="card" style="margin:0"><div class="typ">Practice · 35 min</div><b>Clean a school results CSV</b><div class="muted small">Done when: the cleaned file has no blanks.</div></div><div class="wm" style="margin-top:8px">Illustrative example</div></div></section>
  <section class="section"><h2>How Path Mentor works</h2><div class="grid g4">
  ${[['Discover yourself', 'Answer short personality and interest questionnaires and tell us your skills, class and stream.'],
     ['See matching careers', 'Get ranked careers with a clear breakdown of why each one fits — interests, skills, personality and education.'],
     ['Follow a roadmap', 'Pick a target and receive weekly milestones and daily 15–45 minute tasks that fit your available time.'],
     ['Adapt as you grow', 'Your task ratings update the plan. If your interests change, Path Mentor suggests bridge careers that keep your skills.']]
     .map(([h, p], i) => `<div class="card"><div class="step-n">${i + 1}</div><h3>${h}</h3><p class="muted small">${p}</p></div>`).join('')}
  </div></section>
  <section class="section" style="padding-top:0"><div class="grid g3">
   <div class="card"><h3>Guidance, not decisions</h3><p class="muted small">Recommendations are suggestions to explore. You always choose your target, and you can change it at any time.</p></div>
   <div class="card"><h3>Transparent scores</h3><p class="muted small">Every match shows how much each factor contributed, so you and your parents can see the reasoning.</p></div>
   <div class="card"><h3>Safe for students</h3><p class="muted small">Guardian consent for under-18 users, data you can export or delete, and an AI mentor with safety rules.</p></div>
  </div></section>
  <footer class="footer">Path Mentor · Final Year Project FYP-203 · Department of CS &amp; IT, The University of Lahore</footer>`;
}
function login() {
  app.innerHTML = pubTop() + `<div class="auth"><div class="card"><h1>Welcome back</h1><p class="muted">Log in to continue your roadmap.</p>
  <form id="f"><label>Email</label><input type="email" name="email" required autocomplete="email"><label>Password</label><input type="password" name="pw" required autocomplete="current-password">
  <div id="err" class="alert" style="display:none"></div><button class="btn btn-block">Log in</button></form>
  <p class="small" style="margin-top:12px">New here? <a href="#/register">Create an account</a></p></div></div>`;
  $('#f').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try { await api.login(f.get('email'), f.get('pw')); go('#/dashboard'); } catch (x) { $('#err').style.display = 'block'; $('#err').textContent = x.message; } };
}
function register() {
  app.innerHTML = pubTop() + `<div class="auth" style="max-width:560px"><div class="card"><h1>Create your account</h1><p class="muted">It takes about a minute. You can change these details later.</p>
  <form id="f">
   <label>Full name</label><input type="text" name="name" required>
   <label>Email</label><input type="email" name="email" required autocomplete="email">
   <label>Password (at least 8 characters)</label><input type="password" name="password" minlength="8" required autocomplete="new-password">
   <div class="grid g2"><div><label>Date of birth</label><input type="date" name="dob" required></div>
   <div><label>Current level</label><select name="band">${Object.entries(PM.BANDS).map(([k, v]) => `<option value="${k}" ${k === 'college' ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
   <div class="grid g2"><div><label>Stream / field</label><select name="stream">${Object.keys(PM.STREAMS).map(s => `<option>${s}</option>`).join('')}</select></div>
   <div><label>Hours per week for Path Mentor</label><input type="number" name="hours" min="1" max="20" value="6" required></div></div>
   <label>Study days per week</label><select name="days">${[3, 4, 5, 6, 7].map(d => `<option ${d === 5 ? 'selected' : ''}>${d}</option>`).join('')}</select>
   <div id="g" style="display:none"><label>Parent or guardian email (required under 18)</label><input type="email" name="guardian"><p class="tiny">We send them a consent request. Assessment results stay private until they approve.</p></div>
   <div id="err" class="alert" style="display:none"></div>
   <button class="btn btn-block">Create account</button></form>
   <p class="small" style="margin-top:12px">Already registered? <a href="#/login">Log in</a></p></div></div>`;
  const f = $('#f'); const chk = () => { const d = f.dob.value; const age = d ? (Date.now() - new Date(d)) / 3.15576e10 : 99; $('#g').style.display = age < 18 ? 'block' : 'none'; f.guardian.required = age < 18; };
  f.dob.oninput = chk;
  f.onsubmit = async e => { e.preventDefault();
    try { await api.register(Object.fromEntries(new FormData(f))); go('#/assessment'); } catch (x) { $('#err').style.display = 'block'; $('#err').textContent = x.message; } };
}

/* ---------------- app shell ---------------- */
function shell(key, title, body, sub = '') {
  const u = api.me(); const L = PM.I18N[u.lang || 'en'];
  document.documentElement.dir = L.dir; document.documentElement.lang = u.lang || 'en';
  app.innerHTML = `<div class="shell"><aside class="side"><a class="brand" href="#/dashboard"><span class="logo">PM</span>Path Mentor</a>
   <nav>${NAV.map(k => `<a href="#/${k}" class="${k === key ? 'on' : ''}">${icon(k)}${T(k)}</a>`).join('')}</nav></aside>
   <div class="main"><header class="top"><div><h2 style="margin:0">${esc(title)}</h2>${sub ? `<div class="tiny">${sub}</div>` : ''}</div>
   <div class="who"><select id="lang" aria-label="${T('language')}">${Object.keys(PM.I18N).map(l => `<option value="${l}" ${l === (u.lang || 'en') ? 'selected' : ''}>${l === 'en' ? 'English' : 'اردو'}</option>`).join('')}</select>
   <span class="av" title="${esc(u.name)}">${esc(u.name.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><button class="link small" id="out">${T('logout')}</button></div></header>
   <main class="page">${body}</main></div></div>
   <nav class="bottom-nav">${BOTTOM.map(k => `<a href="#/${k}" class="${k === key ? 'on' : ''}">${icon(k)}${T(k)}</a>`).join('')}</nav>
   ${api.MODE === 'demo' ? '<div class="demo">Demo mode · data stored in this browser</div>' : ''}`;
  $('#lang').onchange = e => { api.update({ lang: e.target.value }); route(); };
  $('#out').onclick = () => { api.logout(); go('#/'); };
}
const needAssessment = () => `<div class="card"><h3>Complete your assessment first</h3><p class="muted">Your matches, roadmap and tasks are based on your personality, interests and skills.</p><a class="btn" href="#/assessment">Start assessment</a></div>`;
const needTarget = () => `<div class="card"><h3>Choose a target career</h3><p class="muted">Open your career matches and press “Set as target” on the career you want to explore.</p><a class="btn" href="#/matches">View career matches</a></div>`;
const streak = u => { const days = new Set(u.activeDays || []); let s = 0; const d = new Date(); if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while (days.has(d.toDateString())) { s++; d.setDate(d.getDate() - 1); } return s; };

/* ---------------- dashboard ---------------- */
function dashboard() {
  const u = api.me(); let b = '';
  b += `<div class="hero-band"><h1 style="font-size:24px">Assalam-o-Alaikum, ${esc(u.name.split(' ')[0])}</h1><p class="muted" style="margin:0">${esc(PM.BANDS[u.band])} · ${esc(u.stream)} · ${u.weeklyHours} hrs/week</p></div>`;
  if (u.consent === 'pending') b += `<div class="alert">Guardian consent is pending. We sent a request to <b>${esc(u.guardian)}</b>. Until it is approved, your results are visible only to you. <button class="link" id="appr">Simulate approval (demo)</button></div>`;
  if (u.drift) b += `<div class="alert info"><b>Your interests may be changing.</b> Your recent ratings favour ${esc(PM.CLUSTERS[u.drift.to])}. You can keep your roadmap, add exploration tasks, or look at bridge careers. <a href="#/bridge">See New Directions</a></div>`;
  if (!u.ocean) { shell('dashboard', T('dashboard'), b + needAssessment()); bind(); return; }
  const rec = api.recommendations(); const t0 = u.band === 'school' ? null : rec.top[0];
  const open = (u.tasks || []).filter(t => !t.completed);
  const wk = u.roadmap ? u.roadmap.weeks[u.week] : null;
  b += `<div class="grid g4">
   <div class="card"><div class="tiny">Holland code</div><h2>${E.hollandCode(u.riasec)}</h2><a class="small" href="#/profile">View profile</a></div>
   <div class="card"><div class="tiny">Top match</div><h3>${t0 ? esc(t0.occ.name) : esc(PM.CLUSTERS[rec.clusters[0].cluster])}</h3><span class="tag">${(t0 ? t0.score : rec.clusters[0].score).toFixed(2)}</span></div>
   <div class="card"><div class="tiny">Tasks left this week</div><h2>${u.tasks ? open.length : '–'}</h2><a class="small" href="#/today">Open Today</a></div>
   <div class="card"><div class="tiny">Streak</div><h2>${streak(u)} day${streak(u) === 1 ? '' : 's'}</h2><span class="tiny">days with a completed task</span></div></div>`;
  if (!u.roadmap) b += needTarget();
  else b += `<div class="grid g2"><div class="card"><div class="tiny">This week · Week ${wk.n} of ${u.roadmap.weeks.length}</div><h3>${esc(wk.title)}</h3><p class="muted small">Milestone: ${esc(wk.outcome)}</p><a class="btn btn-sm" href="#/roadmap">Open roadmap</a></div>
   <div class="card"><div class="tiny">Next task</div>${open[0] ? `<div class="typ">${open[0].type} · ${open[0].minutes} min</div><h3>${esc(open[0].title)}</h3><a class="btn btn-sm" href="#/today">Start</a>` : '<p>All tasks done for this week. Finish the week on the Roadmap page.</p>'}</div></div>`;
  shell('dashboard', T('dashboard'), b); bind();
  function bind() { const a = $('#appr'); if (a) a.onclick = () => { api.approveConsent(); route(); }; }
}

/* ---------------- assessment ---------------- */
let A = null;
function assessment() {
  const u = api.me();
  if (!A) A = { step: 0, page: 0, ocean: { ...(u.answers?.ocean || {}) }, riasec: { ...(u.answers?.riasec || {}) }, skills: { ...(u.skills || {}) }, prefer: [...(u.prefer || [])], avoid: [...(u.avoid || [])] };
  const steps = ['Personality', 'Interests', 'Skills', 'Preferences'];
  const per = 5; let body = `<div class="steps">${steps.map((s, i) => `<div class="${i <= A.step ? 'on' : ''}" title="${s}"></div>`).join('')}</div>`;
  const likert = (items, ans, scale) => items.map(it => `<div class="q"><div><b>${esc(it.text)}</b></div><div class="lk" role="radiogroup">${scale.map((s, i) =>
    `<button type="button" data-q="${it.id}" data-v="${i + 1}" class="${ans[it.id] === i + 1 ? 'sel' : ''}" aria-pressed="${ans[it.id] === i + 1}">${s}</button>`).join('')}</div></div>`).join('');
  let items, ans, scale, pages;
  if (A.step === 0 || A.step === 1) {
    items = A.step === 0 ? PM.OCEAN_ITEMS : PM.RIASEC_ITEMS; ans = A.step === 0 ? A.ocean : A.riasec; scale = A.step === 0 ? PM.OCEAN_SCALE : PM.RIASEC_SCALE;
    pages = Math.ceil(items.length / per); const pg = items.slice(A.page * per, A.page * per + per);
    const done = items.filter(i => ans[i.id]).length;
    body += `<div class="card"><div class="row"><h3>${A.step === 0 ? 'Part 1 · How accurately does each statement describe you?' : 'Part 2 · How much would you like doing these activities?'}</h3><span class="chip">${done}/${items.length}</span></div>
     <div class="bar"><b style="width:${100 * done / items.length}%"></b></div>${likert(pg, ans, scale)}
     <p class="tiny">${A.step === 0 ? 'Items from the Mini-IPIP (public domain). There are no right or wrong answers.' : 'Sample interest activities used in the web demo. The full interest profiler is served by the Path Mentor backend.'}</p></div>
     <div class="row"><button class="btn btn2" id="back" ${A.step === 0 && A.page === 0 ? 'disabled' : ''}>Back</button><span class="tiny">Page ${A.page + 1} of ${pages}</span><button class="btn" id="next" ${pg.every(i => ans[i.id]) ? '' : 'disabled'}>Next</button></div>`;
  } else if (A.step === 2) {
    const L = ['None', 'Beginner', 'Basic', 'Good', 'Strong'];
    body += `<div class="card"><h3>Part 3 · Your current skills</h3><p class="muted small">Rate yourself honestly — this only changes where your roadmap starts.</p>
     ${Object.entries(PM.SKILLS).map(([k, s]) => `<div class="q"><b>${esc(s.name)}</b><div class="lk lvl">${L.map((l, i) => `<button type="button" data-s="${k}" data-v="${i / 4}" class="${(A.skills[k] || 0) === i / 4 ? 'sel' : ''}">${l}</button>`).join('')}</div></div>`).join('')}</div>
     <div class="row"><button class="btn btn2" id="back">Back</button><button class="btn" id="next">Next</button></div>`;
  } else {
    body += `<div class="card"><h3>Part 4 · Fields you are curious about</h3><p class="muted small">Optional. Choose “Interested” or “Not for me” for any field. This has a small effect on ranking and never hides a career.</p>
     ${Object.entries(PM.CLUSTERS).map(([k, n]) => `<div class="q row wrap"><b>${n}</b><div class="row"><button type="button" class="btn btn-sm ${A.prefer.includes(k) ? '' : 'btn2'}" data-p="${k}">Interested</button><button type="button" class="btn btn-sm ${A.avoid.includes(k) ? '' : 'btn2'}" data-a="${k}">Not for me</button></div></div>`).join('')}</div>
     <div class="row"><button class="btn btn2" id="back">Back</button><button class="btn" id="submit">See my results</button></div>`;
  }
  shell('assessment', T('assessment'), body, `Step ${A.step + 1} of 4 · ${steps[A.step]}`);
  app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { ans[b.dataset.q] = +b.dataset.v; assessment(); });
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { A.skills[b.dataset.s] = +b.dataset.v; assessment(); });
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p; A.prefer = A.prefer.includes(k) ? A.prefer.filter(x => x !== k) : [...A.prefer, k]; A.avoid = A.avoid.filter(x => x !== k); assessment(); });
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const k = b.dataset.a; A.avoid = A.avoid.includes(k) ? A.avoid.filter(x => x !== k) : [...A.avoid, k]; A.prefer = A.prefer.filter(x => x !== k); assessment(); });
  const nx = $('#next'), bk = $('#back'), sb = $('#submit');
  if (nx) nx.onclick = () => { if (A.step < 2 && A.page < pages - 1) A.page++; else { A.step++; A.page = 0; } scrollTo(0, 0); assessment(); };
  if (bk) bk.onclick = () => { if (A.step < 2 && A.page > 0) A.page--; else if (A.step > 0) { A.step--; A.page = A.step < 2 ? Math.ceil((A.step === 0 ? PM.OCEAN_ITEMS : PM.RIASEC_ITEMS).length / per) - 1 : 0; } assessment(); };
  if (sb) sb.onclick = async () => { await api.submitAssessment(A.ocean, A.riasec, A.skills, A.prefer, A.avoid); A = null; go('#/profile'); };
}

/* ---------------- profile ---------------- */
const TRAIT_TXT = {
  O: ['prefer familiar, practical approaches', 'enjoy new ideas, imagination and variety'], C: ['prefer flexibility and spontaneity', 'are organised, careful and goal-directed'],
  E: ['prefer quieter settings and independent work', 'gain energy from people and group activity'], A: ['are direct and comfortable with competition', 'are cooperative, warm and helpful'],
  N: ['may feel stress strongly, so small steps help', 'tend to stay calm under pressure']
};
function profile() {
  const u = api.me(); if (!u.ocean) return shell('profile', T('profile'), needAssessment());
  const bars = (obj, names) => Object.entries(obj).map(([k, v]) => `<div class="row small"><b>${names[k]}</b><span>${v}</span></div><div class="bar"><b style="width:${v}%"></b></div>`).join('');
  let b = u.flags && u.flags.length ? `<div class="alert">${u.flags.map(esc).join('<br>')} <a href="#/assessment">Review answers</a></div>` : '';
  b += `<div class="grid g2"><div class="card"><h3>Personality (OCEAN)</h3><p class="tiny">0–100 scale. Neuroticism is shown as Emotional Stability.</p>${bars(u.ocean, PM.TRAIT_NAMES)}</div>
   <div class="card"><div class="row"><h3>Interests (RIASEC)</h3><span class="tag">${E.hollandCode(u.riasec)}</span></div><p class="tiny">Your Holland code is your three strongest interest types.</p>${bars(u.riasec, PM.RIASEC_NAMES)}</div></div>
   <div class="card"><h3>What this means</h3>${PM.TRAITS.map(k => `<p class="small"><b>${PM.TRAIT_NAMES[k]}:</b> you ${u.ocean[k] >= 50 ? TRAIT_TXT[k][1] : TRAIT_TXT[k][0]}.</p>`).join('')}
   <p class="tiny">Personality describes how you like to work. It is never used to rule out a career.</p><a class="btn" href="#/matches">See career matches</a> <a class="btn btn2" href="#/assessment">Retake assessment</a></div>`;
  shell('profile', T('profile'), b, 'Assessed ' + new Date(u.assessedAt).toLocaleDateString());
}

/* ---------------- matches ---------------- */
const FACT = [['I', 'Interests'], ['S', 'Skills'], ['P', 'Personality'], ['E', 'Education'], ['R', 'Preference']];
function matchCard(u, r, i) {
  const o = r.occ, tgt = u.roadmap && u.roadmap.target === o.id, sl = (u.shortlist || []).includes(o.id);
  return `<div class="card"><div class="row"><h3>${i + 1}. ${esc(o.name)} ${tgt ? '<span class="chip g">Target</span>' : ''}${sl ? '<span class="chip y">Shortlisted</span>' : ''}</h3><span class="tag" title="Compatibility score 0–1">${r.score.toFixed(2)}</span></div>
   <div class="tiny">${esc(PM.CLUSTERS[o.cluster])} · ${esc(o.desc)}</div><p class="muted small" style="margin-top:6px">${esc(E.explain(u, r))}</p>
   <div class="grid g2" style="gap:4px 22px">${FACT.map(([k, n]) => `<div><div class="row small muted"><span>${n}</span><span>${pct(r.factors[k])}</span></div><div class="bar" title="Contribution to score: ${r.contrib[k].toFixed(2)}"><b style="width:${pct(r.factors[k])}"></b></div></div>`).join('')}</div>
   <details class="small"><summary>Skills for this career</summary><div style="margin-top:6px">${o.s.map(s => `<span class="chip ${E.prof(u, s.k) >= s.lvl * .7 ? 'g' : ''}">${esc(PM.SKILLS[s.k].name)}</span>`).join('')}</div><p class="tiny">Green: you already have it.</p></details>
   <div class="row wrap" style="justify-content:flex-start;margin-top:10px"><button class="btn btn-sm" data-t="${o.id}">${tgt ? 'Rebuild roadmap' : 'Set as target'}</button><button class="btn btn2 btn-sm" data-sl="${o.id}">${sl ? 'Remove from shortlist' : 'Shortlist'}</button><button class="btn btn-red btn-sm" data-rj="${o.id}">Not for me</button></div></div>`;
}
function matches() {
  const u = api.me(); if (!u.ocean) return shell('matches', T('matches'), needAssessment());
  const rec = api.recommendations(); let b = '';
  if (u.band === 'school') {
    b += `<div class="alert info">At your stage we show career <b>fields</b> first. Open a field to see example careers.</div>`;
    b += rec.clusters.map((c, i) => `<div class="card"><div class="row"><h3>${i + 1}. ${esc(PM.CLUSTERS[c.cluster])}</h3><span class="tag">${c.score.toFixed(2)}</span></div>
      <details><summary class="small">Example careers in this field</summary>${c.occs.map((r, j) => matchCard(u, r, j)).join('')}</details></div>`).join('');
  } else b += rec.top.map((r, i) => matchCard(u, r, i)).join('');
  if ((u.rejected || []).length) b += `<p class="tiny">Hidden by you: ${u.rejected.map(id => esc(occ(id).name)).join(', ')}. <button class="link small" id="unhide">Show them again</button></p>`;
  b += `<p class="tiny">Scores combine interests, skills, personality, education and your preferences with weights for your level (${esc(PM.BANDS[u.band])}). They are suggestions to explore, not decisions.</p>`;
  shell('matches', T('matches'), b, 'Ranked by compatibility');
  app.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { api.setTarget(x.dataset.t); go('#/roadmap'); });
  app.querySelectorAll('[data-sl]').forEach(x => x.onclick = () => { api.feedback(x.dataset.sl, 'shortlist'); matches(); });
  app.querySelectorAll('[data-rj]').forEach(x => x.onclick = () => modal(`<h3>Why is ${esc(occ(x.dataset.rj).name)} not for you?</h3><p class="muted small">Optional. Your reason helps improve future suggestions.</p>
     ${['Not interested in the work', 'Study path is too long or costly', 'Family or location reasons', 'Other'].map(r => `<button class="btn btn2 btn-block" style="margin:4px 0" data-r="${r}">${r}</button>`).join('')}`,
     (m, close) => m.querySelectorAll('[data-r]').forEach(y => y.onclick = () => { api.feedback(x.dataset.rj, 'reject', y.dataset.r); close(); matches(); })));
  const uh = $('#unhide'); if (uh) uh.onclick = () => { api.update({ rejected: [] }); matches(); };
}

/* ---------------- roadmap ---------------- */
function roadmap() {
  const u = api.me(); if (!u.ocean) return shell('roadmap', T('roadmap'), needAssessment()); if (!u.roadmap) return shell('roadmap', T('roadmap'), needTarget());
  const R = u.roadmap, o = occ(R.target);
  const lbl = { done: 'done', now: 'now', next: 'next', partial: 'partly done', carried: 'carried over' };
  const chip = { done: 'g', now: '', next: '', partial: 'y', carried: 'y' };
  let b = `<div class="row wrap" style="margin-bottom:12px"><div class="muted small">Target: <b>${esc(o.name)}</b> · ${R.weeks.length} weekly milestones · planned ${Math.round((u.plannedMinutes || u.weeklyHours * 60))} min/week (75% skills, 15% exploration, 10% review)</div>
   <div class="row"><a class="btn btn2 btn-sm" href="#/matches">Switch target career</a>${u.tasks && u.tasks.length ? '<button class="btn btn-sm" id="fin">Finish week</button>' : ''}</div></div>`;
  b += R.weeks.map((w, i) => `<div class="card week ${w.status}"><div class="row"><h3>Week ${w.n} · ${esc(w.title)}</h3><span class="chip ${chip[w.status]}">${lbl[w.status]}${w.cr !== undefined ? ' · ' + pct(w.cr) : ''}</span></div>
     <div class="muted small">Milestone: ${esc(w.outcome)}</div>
     ${i === u.week ? `<div class="small" style="margin-top:6px">${w.hours.map(h => `<span class="chip">${esc(PM.SKILLS[h.k].name)} · ${h.hours} h</span>`).join('')}<span class="chip y">Explore: ${esc(occ(w.explore).name)}</span></div>` : ''}</div>`).join('');
  shell('roadmap', 'Roadmap: ' + o.name, b, `${u.weeklyHours} hrs/week · ${R.weeks.length} weekly milestones`);
  const f = $('#fin'); if (f) f.onclick = finishWeek;
}
function finishWeek() {
  const u = api.me(); const w = u.roadmap.weeks[u.week]; const left = u.tasks.filter(t => !t.completed).length;
  modal(`<h3>Finish Week ${w.n}</h3><p class="muted small">${left ? `${left} task(s) are not completed. Unfinished Learn and Practice tasks may be carried over.` : 'All tasks completed — well done!'}</p>
   <p class="small"><b>How confident are you in each skill now?</b></p>${w.skills.map(k => `<div class="q"><b class="small">${esc(PM.SKILLS[k].name)}</b><div class="lk">${[1, 2, 3, 4, 5].map(v => `<button data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
   <div class="row" style="margin-top:14px"><button class="btn btn2" id="cx">Cancel</button><button class="btn" id="ok">Finish week and plan next</button></div>`, (m, close) => {
    const conf = {}; m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { conf[b.dataset.k] = +b.dataset.v; m.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('sel', x === b)); });
    m.querySelector('#cx').onclick = close;
    m.querySelector('#ok').onclick = () => { const res = api.finishWeek(conf); close();
      modal(`<h3>Week review</h3>${res.notes.length ? res.notes.map(n => `<div class="alert info small">${esc(n)}</div>`).join('') : '<p>Your plan for next week is ready.</p>'}<button class="btn btn-block" id="k">Continue</button>`, (m2, c2) => m2.querySelector('#k').onclick = () => { c2(); route(); }); };
  });
}

/* ---------------- today ---------------- */
let openTask = null;
function today() {
  const u = api.me(); if (!u.ocean) return shell('today', T('today'), needAssessment()); if (!u.roadmap) return shell('today', T('today'), needTarget());
  const w = u.roadmap.weeks[u.week]; const ts = u.tasks || [];
  if (!ts.length) return shell('today', T('today'), '<div class="card"><h3>Roadmap complete</h3><p>Choose a new target or a bridge career to continue.</p><a class="btn" href="#/bridge">New Directions</a></div>');
  const days = [...new Set(ts.map(t => t.day))]; const curDay = (ts.find(t => !t.completed) || ts[ts.length - 1]).day;
  if (!openTask) { const f = ts.find(t => !t.completed && t.day === curDay); openTask = f ? f.id : null; }
  const card = t => {
    const open = openTask === t.id && !t.completed;
    return `<div class="card task ${open ? 'open' : ''} ${t.completed ? 'done' : ''}"><div class="row" style="align-items:flex-start"><div class="row" style="justify-content:flex-start;align-items:flex-start">
     <span class="check ${t.completed ? 'on' : ''}">${t.completed ? '✓' : ''}</span><div><div class="typ">${t.type}${t.carried ? ' · carried over' : ''}</div><b>${esc(t.title)}</b></div></div><span class="chip">${t.minutes} min</span></div>
     ${open || t.completed ? `<p class="muted small" style="margin:8px 0 2px">${esc(t.instructions)}</p><p class="small"><b>Done when:</b> ${esc(t.done)}</p>` : `<button class="link small" data-open="${t.id}">Open task</button>`}
     ${t.completed ? `<div class="tiny">Interest rating: ${t.rating || '–'} / 5${t.reflection ? ' · “' + esc(t.reflection) + '”' : ''}</div>` : ''}
     ${open ? `<p class="small" style="margin-top:10px"><b>How interesting was this task?</b></p><div class="lk">${[1, 2, 3, 4, 5].map(v => `<button data-rate="${v}">${v}</button>`).join('')}</div>
       <textarea id="refl" rows="2" placeholder="Reflection (optional): What surprised you today?"></textarea><button class="btn btn-block" id="done" disabled>Mark complete</button>` : ''}</div>`;
  };
  const done = ts.filter(t => t.completed).length;
  let b = `<div class="row wrap" style="margin-bottom:6px"><div class="small muted">${done} of ${ts.length} tasks done this week</div><a class="small" href="#/roadmap">Week ${w.n} milestone: ${esc(w.outcome)}</a></div><div class="bar"><b style="width:${100 * done / ts.length}%"></b></div>`;
  b += days.map(d => `<div class="day-h">Day ${d}${d === curDay ? ' · today' : ''}</div>${ts.filter(t => t.day === d).map(card).join('')}`).join('');
  b += `<p class="tiny">Task wording in demo mode comes from templates. In the full system the AI writes the wording and the rules decide the type, skill and time.</p>`;
  shell('today', T('today'), b, `Week ${w.n} · ${esc(w.title)} · ${streak(u)}-day streak`);
  app.querySelectorAll('[data-open]').forEach(x => x.onclick = () => { openTask = x.dataset.open; today(); });
  let rate = 0;
  app.querySelectorAll('[data-rate]').forEach(x => x.onclick = () => { rate = +x.dataset.rate; app.querySelectorAll('[data-rate]').forEach(y => y.classList.toggle('sel', y === x)); $('#done').disabled = false; });
  const dn = $('#done'); if (dn) dn.onclick = () => { api.completeTask(openTask, rate, $('#refl').value.trim()); openTask = null; today(); };
}

/* ---------------- bridge careers ---------------- */
function bridge() {
  const u = api.me(); if (!u.ocean) return shell('bridge', T('bridge'), needAssessment());
  const tgt = u.roadmap ? occ(u.roadmap.target) : E.recommend(u, 1).top[0].occ;
  const A0 = u.bridgeA || tgt.cluster;
  const B0 = u.bridgeB || (u.drift && u.drift.to) || Object.entries(u.affinity).filter(([k]) => k !== A0).sort((a, b) => b[1] - a[1])[0][0];
  const list = E.bridgeOptions(u, A0, B0).slice(0, 5);
  const sel = (id, v) => `<select id="${id}" style="margin:0">${Object.entries(PM.CLUSTERS).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  let b = `<div class="card"><p class="muted small" style="margin-top:0">Interests change, and that is normal. Bridge careers combine what you already know with a new field, so you do not start from zero.</p>
   <div class="grid g2"><div><label>Current field</label>${sel('ca', A0)}</div><div><label>New field you are curious about</label>${sel('cb', B0)}</div></div></div>
   <div class="bridge"><div class="cl">${esc(PM.CLUSTERS[A0])}<div class="tiny" style="color:#cfd8ea">what you know</div></div><div>
   ${list.map(x => `<div class="card"><div class="row"><h3>${esc(x.o.name)}</h3><span class="tag">${x.score.toFixed(2)}</span></div>
     ${x.kind === 'closest' ? '<div class="tiny">Closest career in the new field</div>' : `<div class="tiny">Relevance: ${pct(x.rA)} current field · ${pct(x.rB)} new field</div>`}
     <div class="grid g2" style="gap:8px;margin-top:6px"><div><div class="small"><b>Transfers</b></div>${x.transfers.map(s => `<span class="chip g">${esc(s)}</span>`).join('') || '<span class="tiny">–</span>'}</div>
     <div><div class="small"><b>To learn</b></div>${x.learn.map(s => `<span class="chip">${esc(s)}</span>`).join('') || '<span class="tiny">–</span>'}</div></div>
     <button class="btn btn-sm" style="margin-top:10px" data-t="${x.o.id}">Set as target (keeps acquired skills)</button></div>`).join('')}
   </div><div class="cl b">${esc(PM.CLUSTERS[B0])}<div class="tiny">new interest</div></div></div>`;
  shell('bridge', T('bridge'), b, 'Interdisciplinary career mapping');
  $('#ca').onchange = e => { api.update({ bridgeA: e.target.value }); bridge(); };
  $('#cb').onchange = e => { api.update({ bridgeB: e.target.value }); bridge(); };
  app.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { api.setTarget(x.dataset.t); go('#/roadmap'); });
}

/* ---------------- progress ---------------- */
function lineChart(u) {
  const H = u.history || []; if (!H.length) return '<p class="muted small">The trend appears after your first finished week.</p>';
  const tau = occ(u.roadmap.target).cluster;
  const other = Object.keys(PM.CLUSTERS).filter(k => k !== tau).sort((a, b) => (H[H.length - 1].affinity[b] || 0) - (H[H.length - 1].affinity[a] || 0))[0];
  const series = [[tau, 'var(--s1)'], [other, 'var(--s2)']];
  const W = 560, Hh = 210, l = 36, r = 150, t = 12, bt = 28; const n = H.length;
  const x = i => l + (n === 1 ? (W - l - r) / 2 : i * (W - l - r) / (n - 1)), y = v => t + (1 - v) * (Hh - t - bt);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Interest affinity by week">`;
  [0, .25, .5, .75, 1].forEach(v => s += `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f6"/><text x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`);
  H.forEach((h, i) => s += `<text x="${x(i)}" y="${Hh - 8}" text-anchor="middle">W${h.week}</text>`);
  const ends = series.map(([c]) => y(H[n - 1].affinity[c] || 0)); if (Math.abs(ends[0] - ends[1]) < 14) { const m = (ends[0] + ends[1]) / 2, up = ends[0] <= ends[1] ? 0 : 1; ends[up] = m - 7; ends[1 - up] = m + 7; }
  series.forEach(([c, col], si) => {
    const pts = H.map((h, i) => [x(i), y(h.affinity[c] || 0)]);
    s += `<polyline fill="none" stroke="${col}" stroke-width="2" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
    pts.forEach((p, i) => s += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${col}" stroke="#fff" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="12" fill="transparent" onmousemove="PMtip.on(event,'<b>Week ${H[i].week}</b><br>${esc(PM.CLUSTERS[c])}: ${H[i].affinity[c]}')" onmouseleave="PMtip.off()"/>`);
    const last = pts[pts.length - 1]; s += `<text x="${last[0] + 8}" y="${ends[si] + 4}" style="fill:var(--ink)">${esc(PM.CLUSTERS[c].split(' ')[0])} ${H[n - 1].affinity[c]}</text>`;
  });
  s += '</svg>';
  const legend = `<div class="legend">${series.map(([c, col]) => `<span><i style="background:${col}"></i>${esc(PM.CLUSTERS[c])}${c === tau ? ' (target)' : ''}</span>`).join('')}</div>`;
  const table = `<details class="small"><summary>Show as table</summary><table class="t"><tr><th>Week</th>${series.map(([c]) => `<th>${esc(PM.CLUSTERS[c])}</th>`).join('')}</tr>${H.map(h => `<tr><td>${h.week}</td>${series.map(([c]) => `<td>${h.affinity[c]}</td>`).join('')}</tr>`).join('')}</table></details>`;
  return legend + s + table;
}
function barChart(u) {
  const H = u.history || []; if (!H.length) return '<p class="muted small">No finished weeks yet.</p>';
  const W = 560, Hh = 200, l = 36, t = 22, bt = 28, n = H.length, bw = Math.min(46, (W - l - 10) / n - 10);
  const y = v => t + (1 - v) * (Hh - t - bt);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Weekly completion rate">`;
  [0, .5, 1].forEach(v => s += `<line x1="${l}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f6"/><text x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`);
  H.forEach((h, i) => { const cx = l + 10 + i * ((W - l - 10) / n) + bw / 2, top = y(h.cr), hh = Math.max(0, y(0) - top);
    s += `<path d="M${cx - bw / 2},${y(0)} V${top + 4} q0,-4 4,-4 H${cx + bw / 2 - 4} q4,0 4,4 V${y(0)} Z" fill="var(--s1)"/><rect x="${cx - bw / 2 - 4}" y="${t}" width="${bw + 8}" height="${Hh - t - bt}" fill="transparent" onmousemove="PMtip.on(event,'<b>Week ${h.week}</b><br>Completion ${Math.round(h.cr * 100)}%<br>Mean rating ${h.meanRating ?? '–'}')" onmouseleave="PMtip.off()"/>
    <text x="${cx}" y="${Hh - 8}" text-anchor="middle">W${h.week}</text>${hh > 16 ? `<text x="${cx}" y="${top - 4}" text-anchor="middle" style="fill:var(--ink)">${Math.round(h.cr * 100)}%</text>` : ''}`; });
  return s + '</svg>';
}
function progress() {
  const u = api.me(); if (!u.ocean) return shell('progress', T('progress'), needAssessment()); if (!u.roadmap) return shell('progress', T('progress'), needTarget());
  const all = [...(u.pastTasks || []), ...(u.tasks || [])]; const done = all.filter(t => t.completed);
  const wkDone = (u.tasks || []).filter(t => t.completed).length, wkAll = (u.tasks || []).length;
  const minutes = done.reduce((s, t) => s + t.minutes, 0);
  const acquired = Object.entries(u.mastery || {}).filter(([, m]) => m >= 0.7).length;
  let b = `<div class="grid g4"><div class="card"><div class="tiny">This week</div><h2>${wkAll ? Math.round(100 * wkDone / wkAll) : 0}%</h2><div class="tiny">${wkDone}/${wkAll} tasks</div></div>
   <div class="card"><div class="tiny">Streak</div><h2>${streak(u)} day${streak(u) === 1 ? '' : 's'}</h2></div><div class="card"><div class="tiny">Tasks completed</div><h2>${done.length}</h2><div class="tiny">${minutes} minutes in total</div></div>
   <div class="card"><div class="tiny">Skills acquired</div><h2>${acquired}</h2><div class="tiny">mastery ≥ 0.7</div></div></div>
   <div class="grid g2"><div class="card"><h3>Weekly completion</h3>${barChart(u)}</div><div class="card"><h3>Interest affinity trend</h3>${lineChart(u)}<p class="tiny">Updated weekly from your task ratings (moving average). A field that stays more than 0.15 ahead for two weeks triggers a New Directions suggestion.</p></div></div>
   <div class="card"><h3>Skill mastery</h3>${Object.keys(u.mastery || {}).length ? Object.entries(u.mastery).map(([k, m]) => `<div class="row small"><b>${esc(PM.SKILLS[k].name)}</b><span>${m.toFixed(2)} ${m >= .7 ? '<span class="chip g">acquired</span>' : ''}<span class="chip">self-reported</span></span></div><div class="bar"><b style="width:${m * 100}%"></b></div>`).join('') : '<p class="muted small">Mastery is calculated when you finish a week: 60% task completion + 40% your confidence rating.</p>'}</div>`;
  shell('progress', T('progress'), b, 'Your activity and growth');
}

/* ---------------- mentor ---------------- */
function mentor() {
  const u = api.me(); const chat = u.chat || [];
  let b = `<div class="alert info small">The AI mentor can make mistakes. It helps you think through options — check important facts such as fees, merit and admission dates with official sources.${api.MODE === 'demo' ? ' <b>Demo mode:</b> replies are rule-based templates; the full system uses a language model through the Path Mentor server.' : ''}</div>
   <div class="card"><div class="chat" id="chat">${chat.length ? chat.map(m => `<div class="msg ${m.from} ${m.safe ? 'safe' : ''}">${esc(m.text)}</div>`).join('') : `<div class="msg ai">Hi ${esc(u.name.split(' ')[0])}! Ask me about your career matches, your roadmap or what to do today.</div>`}</div>
   <div class="row wrap" style="justify-content:flex-start;margin:10px 0">${['Why was my top career recommended?', 'What should I do today?', 'I am getting interested in business', 'I feel unmotivated'].map(q => `<button class="chip" style="border:0;cursor:pointer" data-q="${q}">${q}</button>`).join('')}</div>
   <form id="f" class="row"><input type="text" id="msg" placeholder="Type your question…" style="margin:0" autocomplete="off"><button class="btn">Send</button></form></div>`;
  shell('mentor', T('mentor'), b, 'Career and learning questions');
  const c = $('#chat'); c.scrollTop = c.scrollHeight;
  const send = t => { if (!t.trim()) return; if (!u.ocean && !/(suicid|harm|die)/i.test(t)) { api.update({ chat: [...chat, { from: 'me', text: t }, { from: 'ai', text: 'Please complete your assessment first so I can give you personal advice.' }] }); return mentor(); } api.mentor(t); mentor(); };
  $('#f').onsubmit = e => { e.preventDefault(); send($('#msg').value); };
  app.querySelectorAll('[data-q]').forEach(x => x.onclick = () => send(x.dataset.q));
}

/* ---------------- settings ---------------- */
function settings() {
  const u = api.me();
  let b = `<div class="grid g2"><div class="card"><h3>Study plan</h3><form id="f">
   <label>Current level</label><select name="band">${Object.entries(PM.BANDS).map(([k, v]) => `<option value="${k}" ${k === u.band ? 'selected' : ''}>${v}</option>`).join('')}</select>
   <label>Stream / field</label><select name="stream">${Object.keys(PM.STREAMS).map(s => `<option ${s === u.stream ? 'selected' : ''}>${s}</option>`).join('')}</select>
   <label>Hours per week</label><input type="number" name="weeklyHours" min="1" max="20" value="${u.weeklyHours}">
   <label>Study days per week</label><input type="number" name="studyDays" min="1" max="7" value="${u.studyDays || 5}">
   <button class="btn">Save</button> <span id="ok" class="small" style="display:none;color:var(--green)">Saved. New hours apply from next week.</span></form></div>
   <div class="card"><h3>Language</h3><p class="muted small">Interface language. Urdu uses a right-to-left layout. More languages can be added without code changes.</p>
   <select id="lang2">${Object.keys(PM.I18N).map(l => `<option value="${l}" ${l === (u.lang || 'en') ? 'selected' : ''}>${l === 'en' ? 'English' : 'اردو (Urdu)'}</option>`).join('')}</select>
   <h3 style="margin-top:14px">Your data</h3><p class="muted small">Download everything Path Mentor stores about you, or delete your account permanently.</p>
   <button class="btn btn2" id="exp">Download my data (JSON)</button> <button class="btn btn-red" id="del">Delete account</button></div></div>
   <div class="card"><h3>Assessment</h3><p class="muted small">Retake the assessment at any time; we suggest every six months.</p><a class="btn btn2" href="#/assessment">Retake assessment</a></div>`;
  shell('settings', T('settings'), b);
  $('#f').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); api.update({ band: f.band, stream: f.stream, weeklyHours: +f.weeklyHours, studyDays: +f.studyDays, plannedMinutes: null }); $('#ok').style.display = 'inline'; };
  $('#lang2').onchange = e => { api.update({ lang: e.target.value }); settings(); };
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([api.exportData()], { type: 'application/json' })); a.download = 'path-mentor-data.json'; a.click(); };
  $('#del').onclick = () => modal('<h3>Delete your account?</h3><p class="muted small">This removes your profile, results, roadmap and chat. It cannot be undone.</p><div class="row"><button class="btn btn2" id="n">Cancel</button><button class="btn btn-red" id="y">Delete permanently</button></div>',
    (m, close) => { m.querySelector('#n').onclick = close; m.querySelector('#y').onclick = () => { api.deleteAccount(); close(); go('#/'); }; });
}

/* ---------------- router ---------------- */
const ROUTES = { '': landing, login, register, dashboard, assessment, profile, matches, roadmap, today, bridge, progress, mentor, settings };
function route() {
  tipOff(); const k = location.hash.replace(/^#\/?/, '').split('?')[0];
  const pub = ['', 'login', 'register'].includes(k);
  if (!pub && !api.me()) return go('#/login');
  if (pub && api.me() && k !== '') return go('#/dashboard');
  if (pub) { document.documentElement.dir = 'ltr'; }
  if (k !== 'assessment') A = null;
  (ROUTES[k] || landing)(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route); route();
})();
