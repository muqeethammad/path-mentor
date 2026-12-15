/* Path Mentor web – decision engine.
 * Implements the rule-based algorithms of Chapter 4 (Equations 4.1–4.13) so the web client can run
 * in demo mode without a server. In production these run in the FastAPI backend and the client
 * only calls the REST API (see js/api.js).
 */
window.PM = window.PM || {};
const E = PM.engine = {};

const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const clamp01 = x => Math.max(0, Math.min(1, x));
E.round2 = x => Math.round(x * 100) / 100;

/* Eq. 4.1 and 4.2: reverse keying and 0–100 scale score */
E.scoreScales = (items, answers, scales) => {
  const out = {};
  for (const k of scales) {
    const xs = items.filter(i => i.scale === k && answers[i.id]).map(i => i.key > 0 ? answers[i.id] : 6 - answers[i.id]);
    out[k] = xs.length ? Math.round(100 * (mean(xs) - 1) / 4) : null;
  }
  return out;
};
E.scoreOcean = answers => {
  const t = E.scoreScales(PM.OCEAN_ITEMS, answers, PM.TRAITS);
  if (t.N !== null) t.N = 100 - t.N;            // reported as Emotional Stability
  return t;
};
E.scoreRiasec = answers => E.scoreScales(PM.RIASEC_ITEMS, answers, PM.RIASEC);
E.hollandCode = r => Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join('');

/* FR-17: straight-lining check */
E.qualityFlags = answers => {
  const v = Object.values(answers); const flags = [];
  if (v.length >= 5) {
    const most = Math.max(...[1, 2, 3, 4, 5].map(x => v.filter(y => y === x).length));
    if (sd(v) < 0.5 || most / v.length > 0.9) flags.push('Your answers are almost all the same. Please check that they describe you.');
  }
  return flags;
};

const pearson = (x, y) => {
  const mx = mean(x), my = mean(y);
  const num = x.reduce((s, xi, i) => s + (xi - mx) * (y[i] - my), 0);
  const den = Math.sqrt(x.reduce((s, xi) => s + (xi - mx) ** 2, 0) * y.reduce((s, yi) => s + (yi - my) ** 2, 0));
  return den === 0 ? 0 : num / den;
};
const cosine = (a, b) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]); let d = 0, na = 0, nb = 0;
  keys.forEach(k => { const x = a[k] || 0, y = b[k] || 0; d += x * y; na += x * x; nb += y * y; });
  return na && nb ? d / Math.sqrt(na * nb) : 0;
};
const skillVec = o => Object.fromEntries(o.s.map(s => [s.k, s.imp]));
E.prof = (u, k) => (u.skills && u.skills[k]) || 0;

/* Eq. 4.4 interest fit */
E.FI = (u, o) => (1 + pearson(PM.RIASEC.map(k => u.riasec[k] || 0), o.r)) / 2;
/* Eq. 4.5 skill coverage */
E.FS = (u, o) => o.s.reduce((t, s) => t + s.imp * Math.min(1, E.prof(u, s.k) / s.lvl), 0) / o.s.reduce((t, s) => t + s.imp, 0);
/* Eq. 4.6 personality fit (Emotional Stability excluded) */
E.FP = (u, o) => {
  const ks = Object.keys(o.a).filter(k => k !== 'N'); if (!ks.length) return 0.5;
  return ks.reduce((t, k) => t + o.a[k] * (u.ocean[k] || 0) / 100, 0) / ks.reduce((t, k) => t + o.a[k], 0);
};
E.FE = (u, o) => (PM.STREAMS[u.stream] || PM.STREAMS['Not chosen yet'])[o.path] ?? 1;
E.FR = (u, o) => (u.prefer || []).includes(o.cluster) ? 1 : (u.avoid || []).includes(o.cluster) ? 0.2 : 0.5;

/* Initial cluster affinity A_j,0 = RIASEC interest fit to the cluster */
E.initAffinity = u => Object.fromEntries(Object.keys(PM.CLUSTERS).map(c =>
  [c, E.round2(mean(PM.OCCUPATIONS.filter(o => o.cluster === c).map(o => E.FI(u, o))))]));

/* Eq. 4.8 blended interest factor */
E.FIadapt = (u, o) => {
  const fi = E.FI(u, o); const n = u.ratedTasks || 0;
  if (!u.affinity || !n) return fi;
  const beta = 1 - 0.4 * Math.min(1, n / 40);
  return beta * fi + (1 - beta) * (u.affinity[o.cluster] ?? fi);
};

/* Eq. 4.3 compatibility score with per-factor contributions */
E.fit = (u, o, opts = {}) => {
  const w = PM.WEIGHTS[u.band] || PM.WEIGHTS.college;
  const f = { I: E.FIadapt(u, o), S: E.FS(u, o), P: E.FP(u, o), E: E.FE(u, o), R: E.FR(u, o) };
  const contrib = Object.fromEntries(Object.keys(f).map(k => [k, w[k] * f[k]]));
  return { occ: o, factors: f, contrib, score: Object.values(contrib).reduce((a, b) => a + b, 0) };
};

/* Explanation (template; in production the LLM rephrases these numbers, FR-48) */
E.explain = (u, r) => {
  const o = r.occ, top = E.hollandCode(u.riasec).split('');
  const parts = [];
  const shared = top.filter(k => o.r[PM.RIASEC.indexOf(k)] >= 5).map(k => PM.RIASEC_NAMES[k]);
  if (shared.length) parts.push(`your ${shared.join(' and ')} interests match this work`);
  const traits = Object.keys(o.a).filter(k => (u.ocean[k] || 0) >= 60).map(k => PM.TRAIT_NAMES[k]);
  if (traits.length) parts.push(`your ${traits.join(' and ').toLowerCase()} suits it`);
  const have = o.s.filter(s => E.prof(u, s.k) >= s.lvl * 0.7).map(s => PM.SKILLS[s.k].name);
  if (have.length) parts.push(`you already have ${have.slice(0, 2).join(', ').toLowerCase()}`);
  const miss = o.s.filter(s => E.prof(u, s.k) < s.lvl * 0.7).map(s => PM.SKILLS[s.k].name);
  let t = parts.length ? 'Why: ' + parts.join('; ') + '.' : 'Why: a balanced match across your profile.';
  if (miss.length) t += ' To build: ' + miss.slice(0, 3).join(', ').toLowerCase() + '.';
  return t;
};

/* Eq. 4.7 MMR diversity re-ranking (similarity = cosine of skill-importance vectors in demo mode) */
E.recommend = (u, k = 5) => {
  const rej = u.rejected || [];
  const all = PM.OCCUPATIONS.filter(o => !rej.includes(o.id)).map(o => E.fit(u, o)).sort((a, b) => b.score - a.score);
  const mu = 0.8, L = [], C = all.slice();
  while (L.length < k && C.length) {
    let best = 0, bv = -1e9;
    C.forEach((c, i) => {
      const sim = L.length ? Math.max(...L.map(l => cosine(skillVec(c.occ), skillVec(l.occ)))) : 0;
      const v = mu * c.score - (1 - mu) * sim; if (v > bv) { bv = v; best = i; }
    });
    L.push(C.splice(best, 1)[0]);
  }
  L.sort((a, b) => b.score - a.score);   // MMR selects the five; they are displayed by score
  return { top: L, all };
};
/* Cluster level for Class 8–10 (FR-24): mean of the top three occupation scores in each cluster */
E.recommendClusters = u => {
  const { all } = E.recommend(u, 99);
  return Object.keys(PM.CLUSTERS).map(c => {
    const rs = all.filter(r => r.occ.cluster === c).slice(0, 3);
    return { cluster: c, score: mean(rs.map(r => r.score)), occs: rs };
  }).sort((a, b) => b.score - a.score);
};

/* Algorithm 4.3 roadmap planning: skill gap -> Kahn's topological sort with priority -> weekly packing */
E.planRoadmap = (u, o) => {
  const req = Object.fromEntries(o.s.map(s => [s.k, s]));
  const G = {};
  const addSkill = (k, lvl, imp) => {
    const gap = Math.max(0, lvl - E.prof(u, k)); if (gap <= 0) return;
    if (!G[k] || G[k].gap < gap) G[k] = { k, gap, prio: imp * gap, lvl };
    PM.SKILLS[k].pre.forEach(p => addSkill(p, Math.min(0.6, lvl), imp * 0.5));   // missing prerequisites
  };
  o.s.forEach(s => addSkill(s.k, s.lvl, s.imp));
  const indeg = Object.fromEntries(Object.keys(G).map(k => [k, PM.SKILLS[k].pre.filter(p => G[p]).length]));
  const Q = Object.keys(G).filter(k => indeg[k] === 0), order = [];
  while (Q.length) {
    Q.sort((a, b) => G[b].prio - G[a].prio); const s = Q.shift(); order.push(s);
    Object.keys(G).forEach(t => { if (PM.SKILLS[t].pre.includes(s)) { indeg[t]--; if (indeg[t] === 0) Q.push(t); } });
  }
  const cap = 0.75 * u.weeklyHours; const weeks = []; let cur = { items: [], free: cap };
  for (const k of order) {
    let h = Math.max(1, Math.round(PM.SKILLS[k].effort * G[k].gap));
    while (h > 0) {
      const put = Math.min(h, cur.free); cur.items.push({ k, hours: E.round2(put) }); h -= put; cur.free -= put;
      if (cur.free <= 0.01) { weeks.push(cur); cur = { items: [], free: cap }; }
    }
  }
  if (cur.items.length) weeks.push(cur);
  const explore = E.explorationFields(u, o);
  return {
    target: o.id, created: Date.now(), weeklyHours: u.weeklyHours,
    weeks: weeks.map((w, i) => {
      const skills = [...new Set(w.items.map(x => x.k))];
      return { n: i + 1, skills, hours: w.items, explore: explore[i % explore.length].id,
        title: skills.map(k => PM.SKILLS[k].name + (i > 0 && weeks[i - 1].items.some(x => x.k === k) ? ' (cont.)' : '')).join(' + '),
        outcome: `Complete the ${PM.SKILLS[skills[0]].name} checkpoint with at least 70%.`, status: i === 0 ? 'now' : 'next' };
    })
  };
};
/* Exploration fields: occupations outside the target cluster, ordered by interest fit */
E.explorationFields = (u, o) => PM.OCCUPATIONS.filter(x => x.cluster !== o.cluster)
  .map(x => ({ x, s: E.FI(u, x) })).sort((a, b) => b.s - a.s).slice(0, 4).map(y => y.x);

/* Daily task plan for one week (Table 4.5 mix, Table 4.3 personality rules); wording from templates */
const TPL = {
  Learn: s => [`Learn: ${s} – core ideas`, `Study an introductory lesson on ${s.toLowerCase()} and write down three key terms in your own words.`, 'You can explain the three terms to a friend.'],
  Practice: s => [`Practice: ${s} exercises`, `Complete a short set of exercises on ${s.toLowerCase()}. Check your answers and redo any you got wrong.`, 'At least 4 out of 5 exercises are correct.'],
  Explore: (s, occ) => [`Explore: what does a ${occ} do?`, `Read or watch a profile of a ${occ}. Note one task you would enjoy and one you would not.`, 'You have written both notes.'],
  Research: s => [`Research: where to learn ${s}`, `Compare two courses or university programmes that teach ${s.toLowerCase()} (duration, entry requirements, cost).`, 'A two-row comparison table is saved.'],
  'Mini-project': s => [`Mini-project: use ${s} for something real`, `Make a small piece of work that uses ${s.toLowerCase()} — for example for a school subject or a family need.`, 'You can show the finished piece to someone.'],
  Reflect: () => ['Reflect on this week', 'Look back at this week: what did you enjoy, what was difficult, and what would you like to try next?', 'You have rated the week and written two sentences.']
};
E.planWeek = (u, road, wi) => {
  const wk = road.weeks[wi], target = PM.OCCUPATIONS.find(o => o.id === road.target);
  const exploreOcc = PM.OCCUPATIONS.find(o => o.id === wk.explore);
  const mix = Object.fromEntries(PM.TASK_MIX);
  if ((u.ocean.O || 50) >= 60) { mix.Explore += .05; mix.Learn -= .05; } else if ((u.ocean.O || 50) < 40) { mix.Explore -= .05; mix.Learn += .05; }
  const maxLen = (u.band === 'school' || (u.ocean.C || 50) < 40) ? 30 : 45;
  const minutes = Math.round((u.plannedMinutes || u.weeklyHours * 60));
  const days = u.studyDays || 5; const tasks = []; let si = 0;
  for (const [type] of PM.TASK_MIX) {
    let m = Math.round(minutes * mix[type]);
    while (m >= 15) {
      const len = Math.min(maxLen, m < maxLen + 15 ? m : maxLen); m -= len;
      const sk = PM.SKILLS[wk.skills[si++ % wk.skills.length]];
      const [title, instructions, done] = TPL[type](sk.name, exploreOcc.name);
      tasks.push({ id: `w${wk.n}t${tasks.length + 1}`, type, title, instructions, done, minutes: Math.round(len),
        skill: type === 'Explore' || type === 'Reflect' ? null : Object.keys(PM.SKILLS).find(k => PM.SKILLS[k] === sk),
        cluster: type === 'Explore' ? exploreOcc.cluster : target.cluster, completed: false, rating: null, reflection: '' });
    }
  }
  tasks.forEach((t, i) => t.day = (i % days) + 1);
  tasks.sort((a, b) => a.day - b.day);
  return tasks;
};

/* Weekly adaptation (Section 4.10): affinity EMA, drift detection, workload pacing, milestone status, mastery */
E.weeklyCycle = (u, road, wi, tasks, confidence, pastTasks) => {
  const res = { notes: [] };
  const done = tasks.filter(t => t.completed); const cr = tasks.length ? done.length / tasks.length : 0;
  const rated = done.filter(t => t.rating);
  // Eq. 4.9 affinity update, alpha = 0.2, only clusters with tasks this week
  const by = {}; rated.forEach(t => (by[t.cluster] = by[t.cluster] || []).push((t.rating - 1) / 4));
  Object.entries(by).forEach(([c, g]) => { u.affinity[c] = E.round2(0.8 * u.affinity[c] + 0.2 * mean(g)); });
  u.ratedTasks = (u.ratedTasks || 0) + rated.length;
  (u.history = u.history || []).push({ week: road.weeks[wi].n, cr: E.round2(cr), meanRating: rated.length ? E.round2(mean(rated.map(t => t.rating))) : null,
    affinity: { ...u.affinity }, ratedByCluster: Object.fromEntries(Object.entries(by).map(([c, g]) => [c, g.length])), minutes: tasks.filter(t => t.completed).reduce((s, t) => s + t.minutes, 0) });
  // milestone status
  const wk = road.weeks[wi];
  wk.status = cr >= 0.8 ? 'done' : cr >= 0.5 ? 'partial' : 'carried';
  wk.cr = E.round2(cr);
  // mastery (Eq. 4.13 without quiz: 0.6 completion + 0.4 self-rating). Completion k counts all tasks of the skill so far,
  // scaled by the share of the skill's planned hours already scheduled, so a skill spread over several weeks is not
  // marked as acquired after its first week.
  const hist = [...(pastTasks || []), ...tasks];
  wk.skills.forEach(k => {
    const ts = hist.filter(t => t.skill === k); const doneShare = ts.length ? ts.filter(t => t.completed).length / ts.length : 0;
    const total = road.weeks.reduce((s, w) => s + w.hours.filter(h => h.k === k).reduce((a, h) => a + h.hours, 0), 0);
    const sofar = road.weeks.slice(0, wi + 1).reduce((s, w) => s + w.hours.filter(h => h.k === k).reduce((a, h) => a + h.hours, 0), 0);
    const kk = doneShare * (total ? sofar / total : 1);
    const sigma = confidence && confidence[k] ? (confidence[k] - 1) / 4 : 0;
    const m = E.round2(0.6 * kk + 0.4 * sigma);
    (u.mastery = u.mastery || {})[k] = m;
    if (m >= 0.7 && E.prof(u, k) < 0.7) { const o = PM.OCCUPATIONS.find(x => x.id === road.target); const s = o.s.find(x => x.k === k);
      u.skills[k] = Math.max(E.prof(u, k), s ? s.lvl : 0.6); res.notes.push(`${PM.SKILLS[k].name} marked as acquired (mastery ${m}).`); }
  });
  // workload pacing
  const h = u.history.slice(-2);
  if (h.length === 2 && h.every(x => x.cr < 0.5)) { u.plannedMinutes = Math.max(60, Math.round(0.8 * (u.plannedMinutes || u.weeklyHours * 60))); res.notes.push('Completion was below 50% for two weeks, so next week has 20% less work. Have your available hours changed?'); }
  else if (h.length === 2 && h.every(x => x.cr > 0.9 && (x.meanRating || 0) >= 4)) { const before = u.plannedMinutes || u.weeklyHours * 60;
    u.plannedMinutes = Math.min(u.weeklyHours * 60, Math.round(1.1 * before));
    if (u.plannedMinutes > before) res.notes.push('Great consistency: next week has 10% more work (within your declared hours).');
    else res.notes.push('Great consistency! You are already at your declared weekly hours. You can raise them in Settings if you have more time.'); }
  // drift detection (Eq. 4.10)
  const tau = PM.OCCUPATIONS.find(o => o.id === road.target).cluster;
  if (h.length === 2) {
    for (const j of Object.keys(PM.CLUSTERS)) {
      if (j === tau) continue;
      const lead = h.every(x => x.affinity[j] - x.affinity[tau] > 0.15);
      const n = h.reduce((s, x) => s + (x.ratedByCluster[j] || 0), 0);
      if (lead && n >= 3) { u.drift = { from: tau, to: j, at: Date.now() }; res.drift = u.drift; res.notes.push(`Your ratings suggest a growing interest in ${PM.CLUSTERS[j]}. See New Directions.`); break; }
    }
  }
  // carry over unfinished Learn/Practice tasks
  res.carry = wk.status === 'carried' ? tasks.filter(t => !t.completed && (t.type === 'Learn' || t.type === 'Practice')) : [];
  if (road.weeks[wi + 1]) road.weeks[wi + 1].status = 'now';
  return res;
};

/* Section 4.11 bridge careers: Rel_X (Eq. 4.11) and Bridge score (Eq. 4.12) */
/* The design uses 30% of a cluster's occupations; the small demo catalogue (3–6 per cluster) needs 50%. */
E.COMMON_SHARE = 0.5;
E.commonSkills = X => {
  const os = PM.OCCUPATIONS.filter(o => o.cluster === X); const cnt = {};
  os.forEach(o => o.s.forEach(s => cnt[s.k] = (cnt[s.k] || 0) + 1));
  return new Set(Object.keys(cnt).filter(k => cnt[k] / os.length >= E.COMMON_SHARE && !E.generic().has(k)));
};
/* Skills common in four or more clusters (e.g. communication) do not distinguish fields and are ignored. */
E.generic = () => {
  if (E._gen) return E._gen; const per = {};
  Object.keys(PM.CLUSTERS).forEach(X => { const os = PM.OCCUPATIONS.filter(o => o.cluster === X); const cnt = {};
    os.forEach(o => o.s.forEach(s => cnt[s.k] = (cnt[s.k] || 0) + 1));
    Object.keys(cnt).filter(k => cnt[k] / os.length >= E.COMMON_SHARE).forEach(k => per[k] = (per[k] || 0) + 1); });
  return (E._gen = new Set(Object.keys(per).filter(k => per[k] >= 4)));
};
E.rel = (o, set) => o.s.filter(s => set.has(s.k)).reduce((t, s) => t + s.imp, 0) / o.s.reduce((t, s) => t + s.imp, 0);
E.bridges = (u, A, B) => {
  const SA = E.commonSkills(A), SB = E.commonSkills(B);
  const uB = { ...u, prefer: [B] };
  const list = PM.OCCUPATIONS.map(o => ({ o, rA: E.rel(o, SA), rB: E.rel(o, SB) }))
    .filter(x => x.o.cluster !== A && x.rA >= 0.25 && x.rB >= 0.25)
    .map(x => { const overlap = E.FS(u, x.o); const fitB = E.fit(uB, x.o).score;
      return { ...x, overlap, fitB, score: 0.5 * overlap + 0.5 * fitB,
        transfers: x.o.s.filter(s => E.prof(u, s.k) >= s.lvl * 0.7).map(s => PM.SKILLS[s.k].name),
        learn: x.o.s.filter(s => E.prof(u, s.k) < s.lvl * 0.7).map(s => PM.SKILLS[s.k].name) }; })
    .sort((a, b) => b.score - a.score);
  return list;
};

/* Mentor guardrail (FR-50) and demo replies */
E.RISK = /(suicid|kill myself|end my life|self[- ]?harm|hurt myself|want to die|خودکشی)/i;
E.mentorReply = (u, ctx, text) => {
  if (E.RISK.test(text)) return { safe: true, text: 'I am really sorry you are feeling this way. You do not have to deal with it alone. Please talk to a parent, teacher or another adult you trust right now. If you are in danger, call your local emergency number (in Pakistan, Rescue 1122).' };
  const t = text.toLowerCase();
  if (/(salary|pay|income|fee|admission|merit)/.test(t)) return { text: 'Salaries, fees and admission requirements change often, and I may be wrong about them. Please check the official website of the university or employer, or ask your school counsellor.' };
  if (/(today|task|what should i do|next)/.test(t)) {
    const open = (ctx.tasks || []).filter(x => !x.completed);
    return { text: open.length ? `Your next task is "${open[0].title}" (${open[0].minutes} min). ${open[0].instructions}` : 'You have finished all tasks planned for this week. Open Roadmap and press "Finish week" to plan the next one.' };
  }
  if (/(why|match|recommend|career)/.test(t)) {
    const r = E.recommend(u, 3).top;
    return { text: `Your top matches are ${r.map(x => x.occ.name).join(', ')}. ${E.explain(u, r[0])} Remember: these are suggestions to explore, not decisions.` };
  }
  if (/(business|change|switch|bored|not interested|another field)/.test(t)) return { text: 'It is normal for interests to change. Open "New Directions" to see bridge careers that keep the skills you already have and add the new field you are curious about.' };
  if (/(motivat|tired|stress|difficult|hard)/.test(t)) return { text: 'Try one short task today rather than everything at once. Small, regular steps add up. If the workload is too much, you can lower your weekly hours in Settings.' };
  return { text: 'I can help with your career matches, your roadmap and today\'s tasks. Try asking: "Why was Data Scientist recommended?" or "What should I do today?"' };
};
/* FR-28: show at least three options; if fewer bridges qualify, add the closest occupations in the new cluster */
E.bridgeOptions = (u, A, B, k = 3) => {
  const list = E.bridges(u, A, B).map(x => ({ ...x, kind: 'bridge' }));
  if (list.length < k) {
    const uB = { ...u, prefer: [B] };
    PM.OCCUPATIONS.filter(o => o.cluster === B && !list.some(x => x.o.id === o.id)).map(o => {
      const overlap = E.FS(u, o), fitB = E.fit(uB, o).score;
      return { o, rA: 0, rB: 1, overlap, fitB, score: 0.5 * overlap + 0.5 * fitB, kind: 'closest',
        transfers: o.s.filter(s => E.prof(u, s.k) >= s.lvl * 0.7).map(s => PM.SKILLS[s.k].name),
        learn: o.s.filter(s => E.prof(u, s.k) < s.lvl * 0.7).map(s => PM.SKILLS[s.k].name) };
    }).sort((a, b) => b.score - a.score).slice(0, k - list.length).forEach(x => list.push(x));
  }
  return list;
};
