/* Path Mentor web – API client.
 * MODE 'demo': data is kept in the browser (localStorage) and the engine runs locally.
 * MODE 'live': the same methods call the Path Mentor REST API (FastAPI backend) with a JWT.
 * Screens only use PM.api, so switching to the real backend needs no change to the screens.
 */
window.PM = window.PM || {};
PM.api = (() => {
  const MODE = 'demo';                       // change to 'live' when the backend is deployed
  const BASE = 'https://api.pathmentor.example/v1';   // placeholder URL
  const KEY = 'pathmentor.web.v1';
  const load = () => JSON.parse(localStorage.getItem(KEY) || '{"users":{},"session":null}');
  const save = db => localStorage.setItem(KEY, JSON.stringify(db));
  const live = async (method, path, body) => {
    const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (sessionStorage.getItem('pm.jwt') || '') }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || r.statusText); return r.json();
  };
  const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 'demo$' + h; };  // demo only, NOT secure
  const me = () => { const db = load(); return db.session ? db.users[db.session] : null; };
  const put = u => { const db = load(); db.users[u.email] = u; save(db); return u; };

  return {
    MODE,
    async register(f) {
      if (MODE === 'live') return live('POST', '/auth/register', f);
      const db = load(); const email = f.email.trim().toLowerCase();
      if (db.users[email]) throw new Error('An account with this email already exists.');
      const age = f.dob ? Math.floor((Date.now() - new Date(f.dob)) / 3.15576e10) : 18;
      const u = { email, name: f.name.trim(), pw: hash(f.password), dob: f.dob, age, band: f.band, stream: f.stream,
        weeklyHours: +f.hours, studyDays: +f.days || 5, lang: 'en', guardian: age < 18 ? f.guardian : null,
        consent: age < 18 ? 'pending' : 'not-needed', created: Date.now(), skills: {}, rejected: [], shortlist: [] };
      db.users[email] = u; db.session = email; save(db); return u;
    },
    async login(email, pw) {
      if (MODE === 'live') { const r = await live('POST', '/auth/login', { email, password: pw }); sessionStorage.setItem('pm.jwt', r.access_token); return r.user; }
      const db = load(); const u = db.users[(email || '').trim().toLowerCase()];
      if (!u || u.pw !== hash(pw)) throw new Error('Email or password is incorrect.');
      db.session = u.email; save(db); return u;
    },
    logout() { const db = load(); db.session = null; save(db); sessionStorage.removeItem('pm.jwt'); },
    me, update(patch) { const u = me(); Object.assign(u, patch); return put(u); },
    approveConsent() { return this.update({ consent: 'approved' }); },   // demo: simulates the guardian clicking the email link

    async submitAssessment(oceanAns, riasecAns, skills, prefer, avoid) {
      const u = me(); const E = PM.engine;
      u.ocean = E.scoreOcean(oceanAns); u.riasec = E.scoreRiasec(riasecAns);
      u.answers = { ocean: oceanAns, riasec: riasecAns }; u.skills = skills; u.prefer = prefer; u.avoid = avoid;
      u.flags = [...E.qualityFlags(oceanAns), ...E.qualityFlags(riasecAns)];
      u.affinity = E.initAffinity(u); u.assessedAt = Date.now(); u.ratedTasks = u.ratedTasks || 0;
      return put(u);
    },
    recommendations() { const u = me(); return u.band === 'school' ? { clusters: PM.engine.recommendClusters(u) } : PM.engine.recommend(u, 5); },
    feedback(occId, kind, reason) {
      const u = me();
      if (kind === 'reject') { u.rejected = [...new Set([...(u.rejected || []), occId])]; (u.rejectReasons = u.rejectReasons || {})[occId] = reason || ''; }
      if (kind === 'shortlist') u.shortlist = (u.shortlist || []).includes(occId) ? u.shortlist.filter(x => x !== occId) : [...(u.shortlist || []), occId];
      return put(u);
    },
    setTarget(occId) {
      const u = me(); const o = PM.OCCUPATIONS.find(x => x.id === occId);
      u.roadmap = PM.engine.planRoadmap(u, o); u.week = 0; u.tasks = PM.engine.planWeek(u, u.roadmap, 0);
      u.drift = null; return put(u);
    },
    completeTask(id, rating, reflection) {
      const u = me(); const t = u.tasks.find(x => x.id === id);
      Object.assign(t, { completed: true, rating, reflection, at: Date.now() });
      const day = new Date().toDateString(); u.activeDays = [...new Set([...(u.activeDays || []), day])];
      return put(u);
    },
    finishWeek(confidence) {
      const u = me(); const res = PM.engine.weeklyCycle(u, u.roadmap, u.week, u.tasks, confidence, u.pastTasks);
      (u.pastTasks = u.pastTasks || []).push(...u.tasks);
      if (u.week + 1 < u.roadmap.weeks.length) {
        u.week += 1; u.tasks = PM.engine.planWeek(u, u.roadmap, u.week);
        res.carry.forEach((t, i) => u.tasks.push({ ...t, id: t.id + 'c' + i, day: 1, completed: false, carried: true }));
      } else { u.tasks = []; res.notes.push('Roadmap complete. Choose a new target career or a bridge career.'); }
      put(u); return res;
    },
    mentor(text) { const u = me(); const r = PM.engine.mentorReply(u, { tasks: u.tasks }, text);
      (u.chat = u.chat || []).push({ from: 'me', text }, { from: 'ai', text: r.text, safe: !!r.safe }); put(u); return r; },
    exportData() { const u = { ...me() }; delete u.pw; return JSON.stringify(u, null, 2); },
    deleteAccount() { const db = load(); delete db.users[db.session]; db.session = null; save(db); }
  };
})();
