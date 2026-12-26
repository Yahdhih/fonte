'use strict';
/* Fonte : carnet de musculation. Toutes les données restent dans le localStorage de l'appareil. */

const KEY = 'fonte.v1';
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- données ---------- */
const GROUPS = ['Pectoraux', 'Dos', 'Épaules', 'Bras', 'Jambes', 'Abdos', 'Autre'];
const BASE = {
  Pectoraux: ['Développé couché', 'Développé couché haltères', 'Développé incliné', 'Développé incliné haltères', 'Écartés poulie', 'Dips', 'Pompes'],
  Dos: ['Tractions', 'Tirage vertical', 'Tirage horizontal', 'Rowing barre', 'Rowing haltère', 'Soulevé de terre'],
  'Épaules': ['Développé militaire', 'Développé épaules haltères', 'Élévations latérales', 'Oiseau', 'Face pull'],
  Bras: ['Curl barre', 'Curl haltères', 'Curl marteau', 'Extension triceps poulie', 'Barre au front'],
  Jambes: ['Squat', 'Presse à cuisses', 'Soulevé de terre roumain', 'Fentes', 'Leg extension', 'Leg curl', 'Mollets debout'],
  Abdos: ['Crunch', 'Crunch poulie', 'Relevés de jambes', 'Planche', 'Planche latérale'],
};
BASE.Pectoraux.push('Développé machine'); BASE.Dos.push('Superman', 'Suspension à la barre'); BASE.Jambes.push('Chaise', 'Hack squat', 'Squat haltères', 'Montées sur banc', 'Extension au banc', 'Abducteurs machine', 'Adducteurs machine', 'Mollets assis');
const TIMED = ['Planche', 'Planche latérale', 'Superman', 'Suspension à la barre', 'Chaise'];
const MUSCLES = ['Pectoraux', 'Grand dorsal', 'Haut du dos', 'Lombaires', 'Avant des épaules', 'Côté des épaules', 'Arrière des épaules', 'Biceps', 'Triceps', 'Avant-bras', 'Quadriceps', 'Ischio-jambiers', 'Fessiers', 'Adducteurs', 'Mollets', 'Abdominaux', 'Obliques'];
/* Exercice : [illustration, muscles principaux, muscles secondaires] (numéros dans MUSCLES). */
const LIB = {
  'Développé couché': ['0042', [0], [4, 8]], 'Développé couché haltères': ['0055', [0], [4, 8]], 'Développé incliné': ['0043', [0, 4], [8]],
  'Développé incliné haltères': ['0061', [0, 4], [8]], 'Écartés poulie': ['0048', [0], [4]], Dips: ['0054', [0, 8], [4]], Pompes: ['0077', [0], [4, 8, 15]],
  Tractions: ['0087', [1], [2, 7, 9]], 'Tirage vertical': ['0095', [1], [2, 7]], 'Tirage horizontal': ['0025', [2, 1], [6, 7]], 'Rowing barre': ['0028', [2, 1], [3, 6, 7]],
  'Rowing haltère': ['0024', [1, 2], [6, 7]], 'Soulevé de terre': ['0099', [3, 11, 12], [2, 9, 10]], Superman: ['0105', [3], [12]], 'Suspension à la barre': ['', [9], [1]],
  'Développé militaire': ['0004', [4], [5, 8]], 'Développé épaules haltères': ['w567', [4], [5, 8]], 'Élévations latérales': ['0018', [5], [2]], Oiseau: ['0032', [6], [2]], 'Face pull': ['', [6, 2], [7]],
  'Curl barre': ['0211', [7], [9]], 'Curl haltères': ['0224', [7], [9]], 'Curl marteau': ['0227', [7, 9], []], 'Extension triceps poulie': ['0205', [8], []], 'Barre au front': ['0183', [8], []],
  Squat: ['0122', [10, 12], [13, 3]], 'Presse à cuisses': ['0127', [10, 12], [13]], 'Soulevé de terre roumain': ['0118', [11, 12], [3, 9]], Fentes: ['0115', [10, 12], [11, 13]],
  'Leg extension': ['0142', [10], []], 'Leg curl': ['0117', [11], [14]], 'Hip thrust': ['0109', [12], [11]], 'Mollets debout': ['0282', [14], []], Chaise: ['', [10], [12]],
  'Hack squat': ['0123', [10, 12], [13]], 'Squat haltères': ['0130', [10, 12], [13]], 'Montées sur banc': ['0137', [10, 12], [11]], 'Extension au banc': ['0103', [12, 11], [3]],
  'Abducteurs machine': ['0156', [12], []], 'Adducteurs machine': ['0157', [13], []], 'Mollets assis': ['0279', [14], []], 'Développé machine': ['0066', [0], [4, 8]],
  Crunch: ['0291', [15], []], 'Crunch poulie': ['0288', [15], [16]], 'Relevés de jambes': ['0021', [15], [16]], Planche: ['', [15], [16]], 'Planche latérale': ['0113', [16], [15, 12]],
};
/* Programme 6 jours : chaque muscle deux fois par semaine, variantes A et B. [exercice, séries, reps cibles] */
const PROGRAM = {
  'Push A': [['Développé couché', 4, '6-8'], ['Développé incliné haltères', 3, '8-12'], ['Développé militaire', 3, '8-10'], ['Élévations latérales', 3, '12-15'], ['Extension triceps poulie', 3, '10-12']],
  'Pull A': [['Tractions', 4, '6-10'], ['Rowing barre', 3, '8-10'], ['Tirage horizontal', 3, '10-12'], ['Face pull', 3, '12-15'], ['Curl barre', 3, '8-12']],
  'Jambes A': [['Squat', 4, '6-8'], ['Soulevé de terre roumain', 3, '8-10'], ['Presse à cuisses', 3, '10-12'], ['Leg curl', 3, '10-12'], ['Mollets debout', 3, '10-15'], ['Crunch poulie', 3, '10-15']],
  'Push B': [['Développé incliné', 4, '8-10'], ['Écartés poulie', 3, '12-15'], ['Développé épaules haltères', 3, '8-12'], ['Élévations latérales', 3, '12-15'], ['Barre au front', 3, '10-12']],
  'Pull B': [['Tirage vertical', 4, '8-12'], ['Rowing haltère', 3, '8-12'], ['Oiseau', 3, '12-15'], ['Curl haltères', 3, '10-12'], ['Curl marteau', 3, '10-12']],
  'Jambes B': [['Hack squat', 4, '8-10'], ['Fentes', 3, '10-12'], ['Extension au banc', 3, '10-15'], ['Leg curl', 3, '10-12'], ['Mollets debout', 3, '10-15'], ['Relevés de jambes', 3, '10-15']],
};
/* Anciens modèles d'exemple : retirés seulement s'ils n'ont pas été modifiés. */
const OLD = {
  Push: 'Développé couché4,Développé militaire3,Développé incliné haltères3,Élévations latérales3,Extension triceps poulie3',
  Pull: 'Tractions4,Rowing barre3,Tirage vertical3,Face pull3,Curl barre3',
  Jambes: 'Squat4,Soulevé de terre roumain3,Presse à cuisses3,Leg curl3,Mollets debout4',
};
function seed() {
  const exercises = Object.entries(BASE).flatMap(([group, names]) => names.map(name => ({ id: uid(), name, group })));
  return migrate({ v: 1, exercises, workouts: [], templates: [], active: null, rest: null, settings: { rest: 120, exported: null } });
}
/* Le hip thrust sort du programme, et de la liste s'il n'a jamais servi. */
function dropHipThrust(d) {
  const old = d.exercises.find(e => e.name === 'Hip thrust'); if (!old) return;
  const id = name => { let e = d.exercises.find(x => x.name === name); if (!e) d.exercises.push(e = { id: uid(), name, group: 'Jambes' }); return e.id; };
  for (const t of d.templates) for (const i of t.items) {
    if (i.ex === old.id) i.ex = id('Hack squat');
    else if (t.name === 'Jambes B' && d.prog.includes(t.id) && d.exercises.find(e => e.id === i.ex)?.name === 'Leg extension' && i.sets === 3 && i.reps === '12-15') Object.assign(i, { ex: id('Extension au banc'), reps: '10-15' });
  }
  if (!d.workouts.some(w => w.items.some(i => i.ex === old.id)) && !d.active?.items.some(i => i.ex === old.id)) d.exercises = d.exercises.filter(e => e !== old);
}
/* Complète des données d'une version précédente, sans toucher aux séances. */
function migrate(d) {
  if (!Array.isArray(d.prog)) {
    const nameOf = id => d.exercises.find(e => e.id === id)?.name;
    d.templates = d.templates.filter(t => !OLD[t.name] || OLD[t.name] !== t.items.map(i => nameOf(i.ex) + i.sets).join());
    const find = name => {
      let e = d.exercises.find(x => x.name === name);
      if (!e) d.exercises.push(e = { id: uid(), name, group: GROUPS.find(g => BASE[g]?.includes(name)) || 'Autre' });
      return e.id;
    };
    const mine = Object.entries(PROGRAM).map(([name, items]) => ({ id: uid(), name, items: items.map(([n, sets, reps]) => ({ ex: find(n), sets, reps })) }));
    d.templates = [...mine, ...d.templates]; d.prog = mine.map(t => t.id);
  }
  if (d.lib !== 3) {
    if (d.lib === 2 || Array.isArray(d.prog)) dropHipThrust(d);
    if (d.settings.rest > 0) d.settings.rest = -1; // repos automatique par défaut
    for (const [group, names] of Object.entries(BASE)) for (const name of names)
      if (!d.exercises.some(e => fold(e.name) === fold(name))) d.exercises.push({ id: uid(), name, group, ...(TIMED.includes(name) ? { time: true } : {}) });
    for (const e of d.exercises) {
      const l = LIB[e.name]; if (!l) continue;
      e.key ??= e.name;
      e.img ??= l[0]; e.m1 ??= l[1].map(i => MUSCLES[i]); e.m2 ??= l[2].map(i => MUSCLES[i]);
    }
    d.lib = 3;
  }
  for (const e of d.exercises) {
    e.m1 = Array.isArray(e.m1) ? e.m1.filter(m => MUSCLES.includes(m)) : []; e.m2 = Array.isArray(e.m2) ? e.m2.filter(m => MUSCLES.includes(m)) : [];
    if (!/^(0\d{3}|w567)$/.test(e.img)) e.img = '';
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(e.photo)) delete e.photo;
  }
  d.runs = Array.isArray(d.runs) ? d.runs.filter(x => x && typeof x.id === 'string' && [x.start, x.sec, x.km].every(Number.isFinite) && x.sec > 0) : [];
  d.run ??= null;
  d.week = Array.isArray(d.week) && d.week.length === 7 ? cleanWeek(d.week) : defaultWeek(d.prog);
  const old = wkey(at0(Date.now(), -28));
  d.plans = Object.fromEntries(Object.entries(d.plans && typeof d.plans === 'object' ? d.plans : {}).filter(([k, w]) => /^\d{4}-\d\d-\d\d$/.test(k) && k >= old && Array.isArray(w) && w.length === 7).map(([k, w]) => [k, cleanWeek(w)]));
  if (!Number.isFinite(d.t0)) d.t0 = at0(Date.now());
  if (!Number.isFinite(d.from)) d.from = at0(Date.now());
  if (!Number.isFinite(d.slid?.n) || typeof d.slid.name !== 'string') d.slid = null;
  if (!Array.isArray(d.weights)) d.weights = [];
  d.weights = d.weights.filter(x => x && Number.isFinite(x.t) && Number.isFinite(x.kg));
  if (!d.body || typeof d.body !== 'object') d.body = { sex: 'h', age: '', height: '', goal: '', act: 1.5 };
  return d;
}
const isSet = s => s && typeof s === 'object' && ['string', 'number'].includes(typeof s.w) && ['string', 'number'].includes(typeof s.r);
const isWorkout = w => w && typeof w.id === 'string' && Number.isFinite(w.start) && Array.isArray(w.items)
  && w.items.every(i => i && typeof i.ex === 'string' && Array.isArray(i.sets) && i.sets.every(isSet));
const isDB = d => !!d && d.v === 1
  && Array.isArray(d.exercises) && d.exercises.every(e => e && typeof e.id === 'string' && typeof e.name === 'string')
  && Array.isArray(d.templates) && d.templates.every(t => t && typeof t.id === 'string' && Array.isArray(t.items) && t.items.every(i => i && typeof i.ex === 'string' && Number.isInteger(i.sets)))
  && Array.isArray(d.workouts) && d.workouts.every(w => isWorkout(w) && Number.isFinite(w.end))
  && (d.active == null || isWorkout(d.active)) && !!d.settings && Number.isFinite(d.settings.rest);

function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return seed();
  try { const d = JSON.parse(raw); if (isDB(d)) return migrate(d); } catch {}
  localStorage.setItem(KEY + '.illisible.' + Date.now(), raw); // jamais écrasé en silence
  return seed();
}
let db = load();
let memo = new Map();
function save() {
  memo = new Map();
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { toast('Sauvegarde impossible : exporte tes données'); }
}

/* ---------- calculs ---------- */
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const kg = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const val = n => String(n).replace('.', ',');
const e1rm = s => num(s.r) <= 1 ? num(s.w) * num(s.r) : num(s.w) * (1 + num(s.r) / 30); // formule d'Epley
const exo = id => db.exercises.find(e => e.id === id) || { id, name: 'Exercice supprimé', group: 'Autre', m1: [], m2: [] };
const timed = id => !!exo(id).time;
const setTxt = (s, t) => t ? `${num(s.r)} s${num(s.w) ? ` à ${kg(num(s.w))} kg` : ''}` : num(s.w) ? `${kg(num(s.w))} × ${num(s.r)}` : `${num(s.r)} reps`;
const volume = w => w.items.filter(i => !timed(i.ex)).flatMap(i => i.sets).filter(s => !s.warm).reduce((t, s) => t + num(s.w) * num(s.r), 0);
const cached = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const byDate = () => [...cached('dates', () => [...db.workouts].sort((a, b) => a.start - b.start))];
const day = (t, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('fr-FR', o);
const mins = w => Math.max(1, Math.round((w.end - w.start) / 60000));
const dur = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), p = n => String(n).padStart(2, '0'); return (h ? h + ':' + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p(s % 60); };
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;

function best(sets, t) {
  const work = sets.filter(s => !s.warm);
  return { rm: t ? 0 : Math.max(0, ...work.map(e1rm)), max: Math.max(0, ...work.map(s => num(s.w))), r: Math.max(0, ...work.map(s => num(s.r))) };
}
function sessions(exId) {
  return cached('ex' + exId, () => byDate().map(w => ({ w, sets: w.items.filter(i => i.ex === exId).flatMap(i => i.sets) }))
    .filter(x => x.sets.length).map(x => ({ ...x, ...best(x.sets, timed(exId)) })));
}
/* Records battus par une séance, par rapport à tout ce qui la précède. */
function records(w) {
  const out = [];
  for (const ex of new Set(w.items.map(i => i.ex))) {
    const before = sessions(ex).filter(s => s.w.id !== w.id && s.w.start < w.start);
    if (!before.length) continue;
    const now = best(w.items.filter(i => i.ex === ex).flatMap(i => i.sets), timed(ex));
    const rm = Math.max(...before.map(b => b.rm)), r = Math.max(...before.map(b => b.r));
    if (now.rm > rm + 1e-6) out.push({ ex, txt: `1RM estimé ${kg(now.rm)} kg` });
    else if (!now.rm && !rm && now.r > r) out.push({ ex, txt: `${now.r} ${timed(ex) ? 's' : 'reps'}` });
  }
  return out;
}
/* Séries de la dernière fois, avant la séance donnée. */
function lastSets(exId, wo) {
  const s = sessions(exId).filter(x => x.w.id !== wo.id && x.w.start < wo.start);
  return s.length ? s[s.length - 1].sets : [];
}

/* ---------- vues ---------- */
let ui = { tab: 'home' };       // tab + éventuellement ex / wo / draft / tpl
const target = () => ui.draft || db.active;
const go = next => { ui = next; render(); scrollTo(0, 0); };
const TABS = { home: 'Séance', cal: 'Calendrier', prog: 'Progrès', exos: 'Exercices', body: 'Poids' };

function render() {
  if (db.from < at0(Date.now()) && !db.active && !db.run) { catchUp(); ui.moved = null; save(); }
  const v = ui.draft ? editor(ui.draft, true)
    : ui.tpl ? tplView(ui.tpl)
    : ui.wo ? workoutView(db.workouts.find(w => w.id === ui.wo))
    : ui.ex ? exView(exo(ui.ex))
    : ui.runs ? runsView()
    : ui.tab === 'home' ? (db.run ? runView() : db.active ? editor(db.active, false) : homeView())
    : { cal: calView, prog: progView, history: historyView, exos: exosView, body: bodyView, settings: settingsView }[ui.tab]();
  $('#app').innerHTML = v;
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, l]) =>
    `<button data-act="tab" data-k="${k}" ${({ history: 'prog', settings: 'home' }[ui.tab] || ui.tab) === k ? 'aria-current="page"' : ''}>${k === 'home' && (db.active || db.run) ? 'En cours' : l}</button>`).join('');
  $('#moved').hidden = !ui.moved; $('#moved').innerHTML = ui.moved ? movedBar(ui.moved) : '';
  const yr = $('.year'), cur = yr?.querySelector('.now'); if (cur) yr.scrollLeft = cur.offsetLeft - yr.clientWidth / 2;
  bindChart();
  tick();
}

const goalTxt = (i, pre) => i.reps ? `${pre}${esc(i.reps)} ${timed(i.ex) ? 's' : 'reps'}` : '';
const cap = t => t[0].toUpperCase() + t.slice(1);
const tplLine = t => `${t.items.reduce((n, i) => n + i.sets, 0)} séries, environ ${sessionMin(t)} min`;
const runLine = (r, t) => `${RUNS[r].name}${r === 'easy' || r === 'mill' ? `, ${runMin(t)} min` : ''}`;
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
/* Course placée moins de 6 h avant la muscu : elle fatigue la séance. */
const near = p => p.t && p.r && p.rh < p.h && p.h - p.rh - 30 < 360 ? 'Cours plutôt après la muscu, ou au moins 6 h avant.' : '';
function homeView() {
  const now = Date.now(), p = planAt(now), d = doneAt(now), tm = at0(now, 1), q = planAt(tm);
  const next = [q.t && `${q.t.name} à ${hm(q.h)}`, q.r && `${runLine(q.r, tm)} à ${hm(q.rh)}`].filter(Boolean).join(' + ') || 'Repos';
  return `<div class="row"><h1>Séance</h1><button class="link" data-act="tab" data-k="settings">Réglages</button></div>
    <p class="soft">${cap(day(now, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
    <div class="card today">${d.w.length ? `<h2>${esc(d.w[0].name)} terminée</h2><p class="soft">Récupère bien.</p>` : p.t ? `<h2>${esc(p.t.name)}</h2><p class="soft">Prévue à ${hm(p.h)}. ${tplLine(p.t)}</p>
        <div class="strip">${p.t.items.map(i => `<button data-act="info" data-id="${esc(i.ex)}" aria-label="${esc(exo(i.ex).name)}">${thumb(exo(i.ex))}</button>`).join('')}</div>
        <button class="btn main" data-act="start" data-id="${esc(p.t.id)}">Démarrer ${esc(p.t.name)}</button>` : `<h2>Repos</h2><p class="soft">Tes muscles se construisent aussi aujourd’hui. Une marche suffit.</p>`}
      ${p.r && !d.r.length ? `<div class="runline"><p><b>${runLine(p.r, now)}</b><br><span class="soft">Prévue à ${hm(p.rh)}.${p.t && near(p) ? ' ' + near(p) : ''}</span></p><button class="btn" data-act="run-start" data-k="${p.r}">Courir</button></div>` : d.r.length ? '<p class="soft">Course du jour faite.</p>' : ''}</div>
    <p class="soft">Demain : ${esc(next)}</p>
    ${coach().map(c => `<div class="card tip"><h3>${esc(c[0])}</h3><p class="soft">${esc(c[1])}</p>${c[2] ? `<button class="link" data-act="${c[3]}">${c[2]}</button>` : ''}</div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn" data-act="start">Séance vide</button><button class="btn" style="margin:0" data-act="run-pick">Autre course</button></div>
    <div class="row"><h2>Toutes les séances</h2><button class="link" style="margin-top:18px" data-act="tpl-new">Nouvelle</button></div>
    ${db.templates.map(t => `<div class="card"><div class="row"><h3>${esc(t.name)}</h3><button class="link" data-act="tpl-edit" data-id="${esc(t.id)}">Modifier</button></div>
      <p class="soft">${tplLine(t)}</p><p class="soft">${t.items.map(i => `${i.sets} × ${esc(exo(i.ex).name)}${goalTxt(i, ', ')}`).join('<br>')}</p>
      <button class="btn" style="margin-top:12px" data-act="start" data-id="${esc(t.id)}">Démarrer</button></div>`).join('')}`;
}

/* ---------- calendrier ---------- */
function calView() {
  const now = Date.now(), today = at0(now), month = ui.m === 'mois', ref = ui.at || today, R = new Date(ref);
  const a = month ? new Date(R.getFullYear(), R.getMonth(), 1).getTime() : at0(ref, -slot(ref)), n = month ? new Date(R.getFullYear(), R.getMonth() + 1, 0).getDate() : 7;
  const days = Array.from({ length: n }, (_, i) => at0(a, i)), d = { day: 'numeric', month: 'short' };
  const step = k => month ? new Date(R.getFullYear(), R.getMonth() + k, 1).getTime() : at0(a, 7 * k);
  const title = month ? cap(day(a, { month: 'long', year: 'numeric' })) : `${day(a, d)} au ${day(days[6], d)}`;
  return `<div class="row"><h1>Calendrier</h1><button class="link" data-act="cal-mode">${month ? 'Semaine' : 'Mois'}</button></div>
    <div class="row calnav"><button class="icon" data-act="cal-go" data-t="${step(-1)}" aria-label="Avant">‹</button><b>${title}</b><button class="icon" data-act="cal-go" data-t="${step(1)}" aria-label="Après">›</button></div>
    ${ui.at && ui.at !== today ? '<p style="text-align:center"><button class="link" data-act="cal-go" data-t="0">Revenir à aujourd’hui</button></p>' : ''}
    ${month ? `<div class="month">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}${'<i></i>'.repeat(slot(a))}${days.map(t => { const x = doneAt(t), p = planAt(t); return `<button data-act="day" data-t="${t}" class="${t === today ? 'now' : ''}" aria-label="${day(t)}">${new Date(t).getDate()}<em>${x.w.length ? '<u class="w"></u>' : t >= today && p.t ? '<u class="w plan"></u>' : ''}${x.r.length ? '<u class="r"></u>' : t >= today && p.r ? '<u class="r plan"></u>' : ''}</em></button>`; }).join('')}</div>
      <p class="soft legend"><u class="w"></u> Muscu <u class="r"></u> Course. Rond plein : fait. Rond vide : prévu.</p>`
    : weekGrid(days, today)}
    ${yearGrid(ui.y || new Date(ref).getFullYear(), today)}
    <details class="card"><summary>Pourquoi cet ordre ?</summary><p class="soft">Chaque muscle travaille deux fois, avec environ 3 jours entre les deux. Les footings tombent les jours de Push, à deux jours des prochaines jambes. Les méta-analyses montrent que la course ne freine pas la prise de muscle en général, et que l’interférence est plus faible quand elle est séparée de la muscu d’au moins 6 h.</p></details>`;
}
/* Année d'un coup d'œil : une colonne par semaine, un carré par jour, coloré quand c'est fait. */
function yearGrid(y, today) {
  const done = cached('days', () => { const m = {}; for (const [k, l] of [['w', db.workouts], ['r', db.runs]]) for (const x of l) (m[at0(x.start)] ||= {})[k] = 1; return m; });
  const first = new Date(y, 0, 1).getTime(), off = slot(first), n = Math.round((Date.UTC(y + 1, 0) - Date.UTC(y, 0)) / 864e5);
  let count = 0;
  const cells = Array.from({ length: n }, (_, i) => {
    const t = at0(first, i), d = done[t], c = (d ? (d.w && d.r ? 'both' : d.w ? 'w' : 'r') : t > today ? 'later' : '') + (t === today ? ' now' : '');
    if (!d) return `<i class="${c}"></i>`;
    count++; return `<button class="${c}" data-act="day" data-t="${t}" aria-label="${day(t)}, ${d.w ? 'muscu' : ''}${d.w && d.r ? ' et ' : ''}${d.r ? 'course' : ''}"></button>`;
  }).join('');
  const months = Array.from({ length: 12 }, (_, m) => `<span style="grid-column:${Math.floor((off + Math.round((Date.UTC(y, m) - Date.UTC(y, 0)) / 864e5) + (m ? 6 : 0)) / 7) + 1}">${day(new Date(y, m, 1), { month: 'short' }).replace('.', '')}</span>`).join('');
  return `<div class="card yearcard"><div class="row"><h3>${y} : ${plural(count, 'jour')} d’activité</h3><span class="yearnav"><button class="icon" data-act="year-go" data-y="${y - 1}" aria-label="Année ${y - 1}">‹</button><button class="icon" data-act="year-go" data-y="${y + 1}" aria-label="Année ${y + 1}">›</button></span></div>
    <div class="yearbox"><div class="ydays"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
      <div class="year"><div class="ymonths">${months}</div><div class="ygrid">${'<i class="void"></i>'.repeat(off)}${cells}</div></div></div>
    <p class="soft ylegend"><u class="w"></u> Muscu <u class="r"></u> Course <u class="both"></u> Les deux</p></div>`;
}
/* Grille de la semaine : jours en colonnes, heures en lignes. */
const HPX = 40, SHORT = { easy: 'Footing', long: 'Longue', int: 'Fractio.', mill: 'Tapis' };
let grid0 = 360; // première minute affichée
function weekGrid(days, today) {
  const evs = [], clock = t => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
  days.forEach((t, c) => {
    const x = doneAt(t), p = planAt(t), plan = t >= today;
    for (const w of x.w) evs.push({ c, k: 't', m: clock(w.start), n: mins(w), name: w.name, act: `data-act="open-wo" data-id="${esc(w.id)}"`, done: 1 });
    for (const r of x.r) evs.push({ c, k: 'r', m: clock(r.start), n: r.sec / 60, name: SHORT[r.type] || 'Course', act: `data-act="run-open" data-id="${esc(r.id)}"`, done: 1 });
    if (plan && p.t && !x.w.length) evs.push({ c, k: 't', m: p.h, n: sessionMin(p.t), name: p.t.name, act: `data-act="day" data-t="${t}" data-k="t"` });
    if (plan && p.r && !x.r.length) evs.push({ c, k: 'r', m: p.rh, n: lenOf(p, 'r', t), name: SHORT[p.r], act: `data-act="day" data-t="${t}" data-k="r"` });
  });
  for (const e of evs) e.n = Math.min(240, Math.max(45, e.n));
  evs.sort((a, b) => a.m - b.m).forEach((e, i) => { e.half = evs.slice(0, i).some(o => o.c === e.c && !o.half && o.m + o.n > e.m); });
  grid0 = Math.floor(Math.min(360, ...evs.map(e => e.m)) / 60) * 60;
  const hours = Array.from({ length: 24 - grid0 / 60 }, (_, i) => grid0 / 60 + i), y = m => (m - grid0) / 60 * HPX, now = Date.now();
  return `<div class="week"><div class="wkhead"><i></i>${days.map(t => `<button data-act="day" data-t="${t}" class="${t === today ? 'now' : ''}" aria-label="${day(t, { weekday: 'long', day: 'numeric', month: 'long' })}">${day(t, { weekday: 'short' }).replace('.', '')}<b class="num">${new Date(t).getDate()}</b></button>`).join('')}</div>
    <div class="wk" style="height:${hours.length * HPX}px;--row:${HPX}px" data-now="${days.indexOf(today)}">
      ${hours.map((h, i) => `<span class="hr num" style="top:${i * HPX}px">${i ? h + ' h' : ''}</span>`).join('')}
      ${days.includes(today) ? `<i class="nowcol" style="--c:${slot(today)}"></i>` : ''}
      ${evs.map(e => `<button class="ev ${e.k} ${e.done ? 'done' : 'plan'} ${e.half ? 'half' : ''}" ${e.act} style="--c:${e.c};top:${y(e.m)}px;height:${e.n / 60 * HPX}px" aria-label="${esc(e.name)}, ${day(days[e.c], { weekday: 'long' })} à ${hm(e.m)}${e.done ? ', faite' : ''}"><b>${esc(e.name)}</b><span class="num">${e.done ? '✓ ' : ''}${hm(e.m)}</span></button>`).join('')}
      ${days.includes(today) && clock(now) >= grid0 ? `<i class="nowline" style="--c:${slot(today)};top:${y(clock(now))}px"></i>` : ''}
      <div id="dragtip" class="num" hidden></div></div></div>
    <p class="soft">Pose ton doigt sur une séance et glisse-la vers une autre heure ou un autre jour. Touche-la pour voir le détail.</p>`;
}
const movedBar = m => `<div class="row"><b>${esc(m.name)}, ${day(m.t, { weekday: 'short' })} ${hm(m.h)}</b><span><button data-act="move-undo">Annuler</button><button data-act="move-all">Chaque semaine</button></span></div><p>${esc(m.note)}</p>`;
function dropEvent(t, k, to, h) {
  const day1 = at0(t, to - slot(t)), done = doneAt(day1)[k === 't' ? 'w' : 'r'].length;
  if (done) { render(); return toast(k === 't' ? 'Séance déjà faite ce jour-là' : 'Course déjà faite ce jour-là'); }
  const undo = clone({ week: db.week, plans: db.plans, skip: db.skip ?? null }), m = moveOnce(t, to, k, h), nameOf = v => k === 't' ? db.templates.find(x => x.id === v)?.name : SHORT[v];
  const swap = m.other && nameOf(m.other);
  save(); ui.moved = { undo, k, v: m.v, from: slot(t), to, t: day1, h: m.h, name: nameOf(m.v) || 'Séance', note: near(planAt(day1)) || (swap ? `Échangée avec ${swap}` : 'Cette semaine seulement') };
  render();
}
/* Glisser au doigt : départ immédiat, aimanté au quart d'heure. */
let drag = null, dragged = -1e3;
function dragMove() {
  const d = drag, r = d.box.getBoundingClientRect(), g = 32, w = (r.width - g) / 7;
  d.c = Math.max(d.min, Math.min(6, Math.floor((d.x - r.left - g) / w)));
  d.m = Math.max(grid0, Math.min(Math.floor((1440 - d.n) / 15) * 15, grid0 + Math.round((d.y - d.dy - r.top) / HPX * 4) * 15));
  const top = (d.m - grid0) / 60 * HPX, tip = $('#dragtip');
  d.el.style.setProperty('--c', d.c); d.el.style.top = top + 'px'; d.el.querySelector('span').textContent = hm(d.m);
  tip.hidden = false; tip.textContent = `${day(at0(d.t, d.c - slot(d.t)), { weekday: 'short' }).replace('.', '')} ${hm(d.m)}`;
  tip.style.top = top - 46 + 'px'; tip.style.left = Math.max(46, Math.min(r.width - 46, g + (d.c + .5) * w)) + 'px';
}
function dragLoop() {
  if (!drag?.on) return;
  const low = $('#dock').getBoundingClientRect().top, up = 100 - drag.y, down = drag.y - low + 40, f = x => Math.min(6, 1 + x / 8); // défile près des bords, si le doigt va dans ce sens
  const v = up > 0 && drag.y < drag.y0 ? -f(up) : down > 0 && drag.y > drag.y0 + 10 ? f(down) : 0;
  if (v) { scrollBy(0, v); dragMove(); }
  requestAnimationFrame(dragLoop);
}
function dragEnd(ok) {
  const d = drag; drag = null; if (!d?.on) return;
  dragged = performance.now();
  ok && (d.c !== slot(d.t) || d.m !== d.m0) ? dropEvent(d.t, d.k, d.c, d.m) : render();
}
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.ev.plan'); if (!el || drag || !e.isPrimary || e.button) return;
  const t = +el.dataset.t, k = el.dataset.k, p = planAt(t), box = el.parentElement;
  drag = { el, box, t, k, id: e.pointerId, m0: p[HOUR[k]], x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, dy: e.clientY - el.getBoundingClientRect().top, n: Math.round(el.offsetHeight / HPX * 60), min: Math.max(0, +box.dataset.now) };
  try { el.setPointerCapture(e.pointerId); } catch {}
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.x = e.clientX; drag.y = e.clientY;
  if (!drag.on) { if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 7) return; drag.on = true; drag.el.classList.remove('half'); drag.el.classList.add('drag'); requestAnimationFrame(dragLoop); }
  dragMove();
});
document.addEventListener('pointerup', e => { if (drag?.id === e.pointerId) dragEnd(true); });
document.addEventListener('pointercancel', e => { if (drag?.id === e.pointerId) dragEnd(false); });

function daySheet(t) {
  const x = doneAt(t), today = at0(Date.now()), name = day(t, { weekday: 'long' }), p = planAt(t);
  if (t < today) return x.w.length || x.r.length ? openSheet(`<h2>${cap(day(t, { weekday: 'long', day: 'numeric', month: 'long' }))}</h2><div class="list">${x.w.map(w => `<button data-act="open-wo" data-id="${esc(w.id)}">${esc(w.name)}</button>`).join('')}${x.r.map(r => `<button data-act="run-open" data-id="${esc(r.id)}">${RUNS[r.type]?.name || 'Course'}</button>`).join('')}</div><button class="btn" data-act="close">Fermer</button>`) : toast('Rien noté ce jour-là');
  const w = weekOf(t)[slot(t)], hour = (k, m) => `<label class="row"><span>Heure</span><input class="text small wide" type="time" data-in="week" data-t="${t}" data-f="${k}" value="${hm(m).padStart(5, '0')}"></label>`;
  openSheet(`<h2>${cap(day(t, { weekday: 'long', day: 'numeric', month: 'long' }))}</h2>
    ${p.t ? `<p class="soft">${tplLine(p.t)}</p><p>${p.t.items.map(i => `${i.sets} × ${esc(exo(i.ex).name)}`).join('<br>')}</p>` : ''}
    <h3 style="margin-top:16px">Tous les ${name}s</h3><div class="list">
      <label class="row"><span>Muscu</span><select class="text small wide" data-in="week" data-t="${t}" data-f="t"><option value="">Repos</option>${db.templates.map(y => `<option value="${esc(y.id)}" ${y.id === w.t ? 'selected' : ''}>${esc(y.name)}</option>`).join('')}</select></label>${hour('h', w.h)}
      <label class="row"><span>Course</span><select class="text small wide" data-in="week" data-t="${t}" data-f="r"><option value="">Aucune</option>${RUN_KEYS.map(k => `<option value="${k}" ${k === w.r ? 'selected' : ''}>${RUNS[k].name}</option>`).join('')}</select></label>${hour('rh', w.rh)}</div>
    ${t === today && p.t && !x.w.length && !db.active && !db.run ? `<button class="btn main" data-act="start-close" data-id="${esc(p.t.id)}">Démarrer ${esc(p.t.name)}</button><button class="btn" data-act="skip">Pas aujourd’hui : décaler d’un jour</button>` : ''}
    <button class="btn" data-act="close">Fermer</button>`);
}

/* ---------- progrès ---------- */
function progView() {
  const now = Date.now(), mon = at0(now, -slot(now)), wk = db.workouts.filter(w => w.start >= mon), goal = db.week.filter(x => x.t).length, st = strength();
  const ms = muscleSets(mon, now + 1), top = Math.max(20, ...ms.map(m => m[1])), weeks = {};
  for (const w of db.workouts) if (w.start < mon) { const k = at0(w.start, -slot(w.start)); weeks[k] = (weeks[k] || 0) + volume(w) / 1000; }
  const vol = Object.entries(weeks).map(([t, v]) => ({ t: +t, v })).sort((a, b) => a.t - b.t);
  return `<h1>Progrès</h1>
    <div class="stats num"><div><b>${wk.length}/${goal}</b><span>Cette semaine</span></div><div><b>${db.workouts.length}</b><span>Séances en tout</span></div><div><b>${kg(db.runs.reduce((t, r) => t + r.km, 0))} km</b><span>Courus</span></div></div>
    <h2>Force</h2>${st.length ? `<p class="soft">Évolution de ton 1RM estimé depuis tes deux premières séances. Pendant une perte de poids, la garder est déjà une réussite.</p><div class="list">${st.map(x => `<button data-act="open-ex" data-id="${esc(x.e.id)}">${thumb(x.e)}<span class="grow">${esc(x.e.name)}<small class="num">1RM estimé ${kg(x.now)} kg</small></span><b class="num">${x.pct >= 0 ? '+' : '−'}${kg(Math.abs(x.pct))} %</b></button>`).join('')}</div>` : '<p class="soft">Ta progression s’affiche après 3 séances d’un même exercice.</p>'}
    <h2>Séries par muscle cette semaine</h2>${ms.length ? `<div class="card bars">${ms.map(([m, n]) => `<div><span>${m}</span><b class="num">${kg(n)}</b><i style="--v:${n / top * 100}%"></i></div>`).join('')}<p class="soft">Un muscle secondaire compte pour une demi-série. 10 à 20 séries par semaine est un bon repère pour les gros muscles.</p></div>` : '<p class="soft">Rien cette semaine pour l’instant.</p>'}
    ${vol.length > 1 ? `<h2>Charge totale</h2>${chart(vol, 't', 'Tonnes soulevées par semaine terminée')}` : ''}
    <div class="list" style="margin-top:20px"><button data-act="tab" data-k="history">Toutes mes séances</button><button data-act="runs">Mes courses</button></div>`;
}

const src = (e, k) => `exos/${e.img}-${k}.${e.img[0] === 'w' ? 'png' : 'svg'}`;
const thumb = e => `<span class="thumb">${e.photo || e.img ? `<img src="${e.photo || src(e, 'b')}" alt="" loading="lazy">` : esc(e.name[0])}</span>`;
const anim = e => e.photo ? `<span class="anim"><img src="${e.photo}" alt="Ma photo : ${esc(e.name)}"></span>` : e.img ? `<span class="anim two"><img src="${src(e, 'a')}" alt="${esc(e.name)}, position 1"><img src="${src(e, 'b')}" alt="${esc(e.name)}, position 2"></span>` : '';
const web = e => { const q = encodeURIComponent(`${e.name} musculation exécution`); return `<div class="row weblinks"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${q}">Voir des photos</a><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${q}">Voir une vidéo</a></div>`; };
const guide = e => { const h = HOW[e.key || e.name]; return `${anim(e) ? `<button class="pics" data-act="zoom" data-id="${esc(e.id)}" aria-label="Agrandir l’image">${anim(e)}<small>Touche pour agrandir</small></button>` : ''}
  ${web(e)}${h ? `<p><b>Matériel :</b> ${h[0]}</p><ol>${h.slice(1).map(x => `<li>${x}</li>`).join('')}</ol>` : ''}${muscles(e)}`; };
const muscles = e => e.m1.length || e.m2.length ? `<div class="mus">${e.m1.map(m => `<span class="m1">${m}</span>`).join('')}${e.m2.map(m => `<span>${m}</span>`).join('')}</div>${e.m2.length ? '<p class="soft">En bleu : muscles principaux. Les autres aident au mouvement.</p>' : ''}` : '';

function editor(wo, past) {
  return `<div class="bar row">${past
      ? `<button class="link" data-act="draft-cancel">Annuler</button><button class="btn main" data-act="draft-save">Enregistrer</button>`
      : `<span class="clock num" id="clock"></span><button class="btn main" data-act="finish">Terminer</button>`}</div>
    <input class="title" data-in="name" value="${esc(wo.name)}" aria-label="Nom de la séance">
    ${wo.items.map((it, i) => {
      const prev = lastSets(it.ex, wo), t = timed(it.ex), adv = past ? {} : advise(it, wo), warm = past || i || it.sets.some(s => s.warm) ? '' : warmText(it, adv.w); let n = 0;
      return `<section class="ex"><div class="row"><button class="exname" data-act="info" data-id="${esc(it.ex)}">${thumb(exo(it.ex))}<h3>${esc(exo(it.ex).name)}</h3></button><button class="icon" data-act="item-menu" data-i="${i}" aria-label="Options de l'exercice">⋯</button></div><p class="soft goal">${[exo(it.ex).m1.join(', '), goalTxt(it, 'objectif '), !past && db.settings.rest < 0 && `repos ${dur(restPlan(it) * 1000)}`].filter(Boolean).join(' · ')}</p>${past ? '' : `<p class="advice ${adv.up ? 'up' : ''}">${adv.txt}${warm ? `<br>${warm}` : ''}</p>`}
        <div class="set head"><span>Série</span><span>Précédent</span><span>kg</span><span>${t ? 'Sec' : 'Reps'}</span><span></span></div>
        ${it.sets.map((s, j) => { const p = prev[j], g = past ? null : propose(it, j, wo, prev, adv); if (!s.warm) n++; return `<div class="set num ${s.done ? 'done' : ''}">
          <button class="n ${s.warm ? 'warm' : ''}" data-act="set-menu" data-i="${i}" data-j="${j}" aria-label="Options de la série ${j + 1}">${s.warm ? 'É' : n}</button>
          <span class="prev">${p ? setTxt(p, t) : '–'}</span>
          <input inputmode="decimal" autocomplete="off" data-in="w" data-i="${i}" data-j="${j}" value="${esc(val(s.w))}" placeholder="${g && g[0] ? val(g[0]) : ''}" aria-label="Poids, série ${j + 1}">
          <input inputmode="numeric" autocomplete="off" data-in="r" data-i="${i}" data-j="${j}" value="${esc(val(s.r))}" placeholder="${g ? g[1] : ''}" aria-label="${t ? 'Secondes' : 'Répétitions'}, série ${j + 1}">
          <button class="ok" data-act="check" data-i="${i}" data-j="${j}" aria-pressed="${!!s.done}" aria-label="${t && !past && !s.done && !num(s.r) ? (s.t0 ? 'Arrêter' : 'Lancer') + ' le chrono' : 'Valider'}, série ${j + 1}">${t && !past && !s.done && !num(s.r) ? (s.t0 ? '■' : '▶') : '✓'}</button></div>`; }).join('')}
        <button class="add" data-act="set-add" data-i="${i}">Ajouter une série</button></section>`;
    }).join('')}
    <button class="btn" data-act="pick">Ajouter un exercice</button>
    <h2>Note</h2><textarea rows="2" data-in="note" aria-label="Note de séance" placeholder="Sommeil, ressenti, douleur…">${esc(wo.note)}</textarea>
    ${past ? '' : '<button class="btn danger" style="margin-top:24px" data-act="discard">Abandonner la séance</button>'}`;
}

function historyView() {
  const list = [...db.workouts, ...db.runs].sort((a, b) => b.start - a.start); let month = '';
  return `<button class="link" data-act="tab" data-k="prog">‹ Progrès</button><h1>Historique</h1>${list.slice(0, ui.n || 40).map(w => {
    const m = day(w.start, { month: 'long', year: 'numeric' }), h = m !== month ? `<h2>${m[0].toUpperCase() + m.slice(1)}</h2>` : ''; month = m;
    if (!w.items) return h + runCard(w);
    const pr = records(w).length;
    return `${h}<button class="card" data-act="open-wo" data-id="${esc(w.id)}"><div class="row"><h3>${esc(w.name)}</h3>${pr ? `<span class="pr">${plural(pr, 'record')}</span>` : ''}</div>
      <p class="soft num">${day(w.start)}, ${mins(w)} min, ${kg(Math.round(volume(w)))} kg</p>
      <p class="soft">${w.items.map(i => `${i.sets.length} × ${esc(exo(i.ex).name)}`).join('<br>')}</p></button>`;
  }).join('') || '<p class="soft">Tes séances et tes courses apparaîtront ici.</p>'}${list.length > (ui.n || 40) ? '<button class="btn" data-act="more">Voir plus</button>' : ''}`;
}

function workoutView(w) {
  const pr = Object.fromEntries(records(w).map(r => [r.ex, r.txt]));
  return `<div class="row"><button class="link" data-act="back">‹ Retour</button><button class="link" data-act="wo-edit">Modifier</button></div>
    <h1>${esc(w.name)}</h1><p class="soft num">${day(w.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${mins(w)} min, ${kg(Math.round(volume(w)))} kg soulevés</p>
    ${w.note ? `<p>${esc(w.note)}</p>` : ''}
    ${w.items.map(i => `<div class="card"><h3>${esc(exo(i.ex).name)}</h3>${pr[i.ex] ? `<p><span class="pr">Record : ${pr[i.ex]}</span></p>` : ''}
      <p class="num">${i.sets.map(s => setTxt(s, timed(i.ex)) + (s.warm ? ' <span class="soft">échauffement</span>' : '')).join('<br>')}</p></div>`).join('')}
    <button class="btn" data-act="wo-tpl">En faire un modèle</button><button class="btn danger" data-act="wo-del">Supprimer la séance</button>`;
}

const exList = (list, act) => GROUPS.map(g => { const l = list.filter(e => (GROUPS.includes(e.group) ? e.group : 'Autre') === g).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  return l.length ? `<h2 data-g>${g}</h2><div class="list">${l.map(e => `<button data-act="${act}" data-id="${esc(e.id)}" data-name="${esc(fold([e.name, ...e.m1, ...e.m2].join(' ')))}">${thumb(e)}<span>${esc(e.name)}${e.m1.length ? `<small>${e.m1.join(', ')}</small>` : ''}</span></button>`).join('')}</div>` : ''; }).join('');

function exosView() {
  return `<div class="row"><h1>Exercices</h1><button class="link" data-act="ex-new">Nouveau</button></div>
    <input class="text" type="search" data-in="search" placeholder="Nom ou muscle" aria-label="Rechercher un exercice">${exList(db.exercises, 'open-ex')}`;
}

function exView(e) {
  const s = sessions(e.id), weighted = s.some(x => x.rm > 0);
  const top = k => Math.max(0, ...s.map(x => x[k]));
  return `<div class="row"><button class="link" data-act="back">‹ Exercices</button><button class="link" data-act="ex-edit">Modifier</button></div>
    <h1>${esc(e.name)}</h1><p class="soft">${esc(e.group)}${e.time ? ', chronométré' : ''}</p>
    ${guide(e)}
    <div class="row"><button class="link" data-act="photo">${e.photo ? 'Changer ma photo' : 'Ajouter ma photo'}</button>${e.photo ? '<button class="link danger" data-act="photo-del">Retirer</button>' : ''}</div><input type="file" id="photo" accept="image/*" hidden>
    ${!s.length ? '<p class="soft">Ta progression apparaîtra ici après ta première séance avec cet exercice.</p>' : `
    <div class="stats num">${weighted
      ? `<div><b>${kg(top('rm'))} kg</b><span>1RM estimé</span></div><div><b>${kg(top('max'))} kg</b><span>Charge max</span></div>`
      : `<div><b>${top('r')}${e.time ? ' s' : ''}</b><span>${e.time ? 'Meilleur temps' : 'Reps max'}</span></div>`}<div><b>${s.length}</b><span>${s.length > 1 ? 'Séances' : 'Séance'}</span></div></div>
    ${s.length > 1 ? chart(s.map(x => ({ t: x.w.start, v: weighted ? x.rm : x.r })), weighted ? 'kg' : e.time ? 's' : 'reps', weighted ? '1RM estimé, meilleure série' : e.time ? 'Durée, meilleure série' : 'Répétitions, meilleure série') : '<p class="soft">La courbe s’affiche à partir de deux séances.</p>'}
    <h2>Séances</h2>${[...s].reverse().map(x => `<button class="card" data-act="open-wo" data-id="${esc(x.w.id)}"><h3>${day(x.w.start, { day: 'numeric', month: 'long', year: 'numeric' })}</h3>
      <p class="soft num">${x.sets.map(y => setTxt(y, e.time)).join(', ')}</p></button>`).join('')}`}`;
}

/* Courbe unique : meilleure valeur par séance. Toucher la courbe pour lire une séance. */
let pts = [];
function chart(data, unit, title) {
  const W = 340, H = 170, L = 34, R = 12, T = 10, B = 22;
  const ys = data.map(d => d.v), xs = data.map(d => d.t);
  let lo = Math.min(...ys), hi = Math.max(...ys); const pad = Math.max((hi - lo) * .15, unit === 'kg' ? 2 : 1);
  lo = Math.max(0, Math.floor(lo - pad)); hi = Math.ceil(hi + pad);
  const X = t => xs[0] === xs[xs.length - 1] ? W / 2 : L + (t - xs[0]) / (xs[xs.length - 1] - xs[0]) * (W - L - R);
  const Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  pts = data.map((x, i) => ({ x: X(xs[i]), y: Y(ys[i]), t: `${day(xs[i])} : ${kg(ys[i])} ${unit}` }));
  const l = pts[pts.length - 1], d = { day: 'numeric', month: 'short' };
  return `<div class="chart"><div class="soft">${title}</div><b class="num" id="read">${l.t}</b>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de progression, valeurs détaillées dans la liste dessous">
    ${[lo, (lo + hi) / 2, hi].map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${kg(v)}</text>`).join('')}
    <text x="${L}" y="${H - 4}">${day(xs[0], d)}</text><text x="${W - R}" y="${H - 4}" text-anchor="end">${day(xs[xs.length - 1], d)}</text>
    <line id="cross" y1="${T}" y2="${H - B}" x1="${l.x}" x2="${l.x}" stroke="var(--soft)"/>
    <polyline points="${pts.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle id="dot" r="5" cx="${l.x}" cy="${l.y}" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/></svg></div>`;
}
function bindChart() {
  const svg = $('.chart svg'); if (!svg) return;
  const move = e => {
    const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 340;
    const p = pts.reduce((a, c) => Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a);
    $('#read').textContent = p.t;
    $('#cross').setAttribute('x1', p.x); $('#cross').setAttribute('x2', p.x);
    $('#dot').setAttribute('cx', p.x); $('#dot').setAttribute('cy', p.y);
  };
  svg.addEventListener('pointerdown', move); svg.addEventListener('pointermove', move);
}

function tplView(t) {
  return `<div class="bar row"><button class="link" data-act="tpl-cancel">Annuler</button><button class="btn main" data-act="tpl-save">Enregistrer</button></div>
    <input class="title" data-in="tname" value="${esc(t.name)}" placeholder="Nom du modèle" aria-label="Nom du modèle">
    ${t.items.map((it, i) => `<div class="card"><div class="row"><h3>${esc(exo(it.ex).name)}</h3><button class="icon" data-act="item-menu" data-i="${i}" aria-label="Options de l'exercice">⋯</button></div>
      <div class="row"><span class="soft">${plural(it.sets, 'série')}</span><span><button class="icon" data-act="tpl-n" data-i="${i}" data-d="-1" aria-label="Une série de moins">−</button><button class="icon" data-act="tpl-n" data-i="${i}" data-d="1" aria-label="Une série de plus">+</button></span></div>
      <label class="row soft">${timed(it.ex) ? 'Secondes visées' : 'Reps visées'}<input class="text small" data-in="treps" data-i="${i}" value="${esc(it.reps)}" placeholder="8-12"></label></div>`).join('')}
    <button class="btn" data-act="pick">Ajouter un exercice</button>
    ${db.templates.some(x => x.id === t.id) ? '<button class="btn danger" data-act="tpl-del">Supprimer le modèle</button>' : ''}`;
}

/* Calories : Mifflin-St Jeor × activité, déficit plafonné à 25 % des dépenses et à 1 % du poids par semaine. */
const DAY = 864e5, KCAL = 7700;
function needs(w, b) {
  const burn = (10 * w + 6.25 * num(b.height) - 5 * num(b.age) + (b.sex === 'f' ? -161 : 5)) * b.act + (Number(b.adj) || 0);
  const eat = Math.max(burn - Math.min(burn * .25, w * .01 * KCAL / 7), b.sex === 'f' ? 1200 : 1500);
  return { burn, eat, cut: Math.max(0, burn - eat) };
}
function plan(w, b) {
  const h = num(b.height), age = num(b.age), goal = num(b.goal);
  if (!w || h < 120 || h > 230 || !age || age > 100 || goal < 30) return { msg: 'Remplis ton profil et note ton poids pour obtenir tes calories.' };
  if (age < 18) return { msg: 'Avant 18 ans, un objectif de perte de poids se fixe avec un médecin.' };
  const floor = 18.5 * (h / 100) ** 2;
  if (goal < floor) return { msg: `Pour ta taille, ${kg(goal)} kg serait un poids trop bas. Choisis au moins ${Math.ceil(floor)} kg.` };
  const n = needs(w, b);
  if (w <= goal) return { ...n, eat: n.burn, days: 0, at90: w };
  let x = w, days = 0, at90 = w;
  while (x > goal && days < 1500) { const c = needs(x, b).cut; if (c < 50) break; x -= c / KCAL; days++; if (days <= 90) at90 = Math.max(goal, x); }
  return { ...n, days, at90, reached: x <= goal };
}
const lastWeight = () => db.weights.length ? db.weights[db.weights.length - 1].kg : 0;
const r10 = n => (Math.round(n / 10) * 10).toLocaleString('fr-FR');
function planHtml() {
  const w = lastWeight(), p = plan(w, db.body);
  if (p.msg) return `<div class="card"><p>${p.msg}</p></div>`;
  const prot = Math.round(w * 2 / 5) * 5, fat = Math.round(w * .8 / 5) * 5, carb = Math.max(0, Math.round((p.eat - prot * 4 - fat * 9) / 20) * 5);
  return `<div class="card"><span class="soft">À manger par jour</span><b class="big num">${r10(p.eat)} kcal</b>
      <p class="soft num">Dépense estimée : ${r10(p.burn)} kcal${p.days ? `, déficit : ${r10(p.cut)} kcal` : ''}</p></div>
    <div class="stats num"><div><b>${prot} g</b><span>Protéines</span></div><div><b>${carb} g</b><span>Glucides</span></div><div><b>${fat} g</b><span>Lipides</span></div></div>
    ${!p.days ? '<p>Objectif atteint : ces calories servent à maintenir ton poids.</p>' : `<div class="card"><h3>${p.reached ? `${kg(num(db.body.goal))} kg vers ${day(Date.now() + p.days * DAY, { month: 'long', year: 'numeric' })}` : 'Objectif trop lointain pour une estimation'}</h3>
      <p class="soft num">Dans 3 mois : environ ${kg(p.at90)} kg. C'est une estimation : pèse-toi 3 ou 4 matins par semaine, l’appli ajustera les calories d’après ta vraie courbe.</p></div>`}`;
}
function bodyView() {
  const b = db.body, f = (k, l, u) => `<label class="row"><span>${l}</span><span><input class="text small" inputmode="decimal" data-in="body" data-f="${k}" value="${esc(b[k])}"> ${u}</span></label>`;
  const opt = (k, o) => o.map(([v, l]) => `<option value="${v}" ${String(b[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('');
  return `<h1>Poids</h1>
    <div class="row" style="margin-top:14px"><input class="text" id="kg" inputmode="decimal" placeholder="Poids du jour, en kg" aria-label="Poids du jour, en kg"><button class="btn main" style="width:auto" data-act="weigh">Noter</button></div>
    <h2>Calories</h2><div id="plan">${planHtml()}</div>
    <h2>Profil</h2><div class="list">
      <label class="row"><span>Sexe</span><select class="text small" data-in="body" data-f="sex">${opt('sex', [['h', 'Homme'], ['f', 'Femme']])}</select></label>
      ${f('age', 'Âge', 'ans')}${f('height', 'Taille', 'cm')}${f('goal', 'Objectif', 'kg')}
      <label class="row"><span>Journées, hors sport</span><select class="text small wide" data-in="body" data-f="act">${opt('act', [[1.5, 'Assis'], [1.65, 'Debout'], [1.8, 'Physiques']])}</select></label></div>
    <p class="soft">Le calcul compte déjà tes 6 séances de musculation par semaine, mais pas tes courses.</p>
    ${db.weights.length ? `<h2>Évolution</h2>${db.weights.length > 1 ? chart(db.weights.map(x => ({ t: x.t, v: x.kg })), 'kg', 'Poids') : ''}
      <div class="list" style="margin-top:10px">${[...db.weights].reverse().slice(0, 30).map(x => `<div class="row num"><span>${day(x.t)}</span><span><b>${kg(x.kg)} kg</b> <button class="link danger" data-act="weigh-del" data-t="${x.t}">Supprimer</button></span></div>`).join('')}</div>` : ''}`;
}

const APP = 10; // même numéro que VERSION dans sw.js
function settingsView() {
  const x = db.settings.exported;
  return `<button class="link" data-act="tab" data-k="home">‹ Séance</button><h1>Réglages</h1><h2>Repos entre les séries</h2>
    <select class="text" data-in="rest" aria-label="Durée de repos">${[-1, 0, 45, 60, 90, 120, 150, 180, 240, 300].map(s => `<option value="${s}" ${s === db.settings.rest ? 'selected' : ''}>${s < 0 ? 'Automatique (conseillé)' : s ? dur(s * 1000) : 'Pas de minuteur'}</option>`).join('')}</select>
    <h2>Sauvegarde</h2><p class="soft">Tes données sont uniquement sur ce téléphone. Fermer l'appli ou éteindre le téléphone ne les efface pas. Supprimer l'appli, si : exporte une copie toutes les deux semaines.</p>
    <p class="soft">${x ? 'Dernier export : ' + day(x, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Aucun export pour l’instant'}</p>
    <button class="btn main" style="margin-top:14px" data-act="export">Exporter mes données</button>
    <button class="btn" data-act="import">Importer une sauvegarde</button><input type="file" id="file" accept=".json,application/json" hidden>
    <h2>Mise à jour</h2><p class="soft">Version ${APP}. L’appli se met à jour seule quand tu l’ouvres avec internet.</p><button class="btn" style="margin-top:14px" data-act="update">Chercher une mise à jour</button>
    <h2>Crédits</h2><p class="soft">Illustrations : <a href="https://github.com/everkinetic/data">Everkinetic</a>, licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</a> (développé épaules haltères : <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr">3.0</a>, via wger).</p>`;
}

/* ---------- feuille, messages, minuteur ---------- */
const sheet = $('#sheet');
let sheetCb = {};
function openSheet(html, cb = {}) { sheetCb = cb; sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
const closeSheet = () => sheet.open && sheet.close();
const menu = (title, opts) => openSheet(`<h2>${esc(title)}</h2><div class="list">${opts.map(([l, , c], i) => `<button class="${c || ''}" data-act="cb" data-k="${i}">${esc(l)}</button>`).join('')}</div><button class="btn" data-act="close">Fermer</button>`, opts.map(o => o[1]));
const ask = (title, text, label, fn, danger = true) => openSheet(`<h2>${esc(title)}</h2><p>${esc(text)}</p><button class="btn ${danger ? 'danger' : 'main'}" data-act="cb" data-k="ok">${esc(label)}</button><button class="btn" data-act="close">Annuler</button>`, { ok: fn });
$('#zoom').addEventListener('click', () => $('#zoom').close());
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

let audio;
function beep() {
  if (!audio) return;
  [0, .25, .5].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g).connect(audio.destination); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + .15); });
}
/* Dernière série validée : sert à ajuster le repos selon le ressenti. */
let lastDone = null;
function restSec(it, s) {
  if (db.settings.rest >= 0) return db.settings.rest;
  const j = it.sets.indexOf(s); return restFor(exo(it.ex), s, it.sets[j - 1]?.done ? it.sets[j - 1] : null, it.sets.every(x => x.done));
}
function nextSet() {
  for (const it of [lastDone?.it, ...(db.active?.items || [])]) { const j = it ? it.sets.findIndex(s => !s.done) : -1; if (j >= 0) { const g = propose(it, j, db.active, lastSets(it.ex, db.active), advise(it, db.active)); return `Ensuite : ${exo(it.ex).name}${g ? `, ${setTxt({ w: g[0], r: g[1] }, timed(it.ex))}` : ''}`; } }
  return 'Dernière série faite : tu peux terminer.';
}
function startRest(it, s) {
  unlock(); lastDone = { it, s }; $('#rest').innerHTML = '';
  const t = restSec(it, s); if (t) db.rest = { end: Date.now() + t * 1000, total: t };
}
function tick() {
  tickSet(); tickRun();
  const c = $('#clock'); if (c && db.active) c.textContent = dur(Date.now() - db.active.start);
  const el = $('#rest'), r = db.rest;
  if (r && Date.now() >= r.end) {
    if (Date.now() - r.end < 3000) { beep(); toast('Repos terminé'); }
    db.rest = null; save();
  }
  el.hidden = !db.rest;
  if (!db.rest) return;
  if (!el.firstChild) el.innerHTML = '<div class="fill"></div><div class="row"><button data-act="rest" data-d="-15">−15 s</button><strong class="num"></strong><span><button data-act="rest" data-d="15">+15 s</button><button data-act="rest-stop">Passer</button></span></div>' + (lastDone ? `${lastDone.s.warm || db.settings.rest >= 0 ? '' : `<div class="row feel"><span>Ta série ?</span>${['Facile', 'Bien', 'À fond'].map((l, k) => `<button data-act="feel" data-k="${k + 1}" aria-pressed="${lastDone.s.e === k + 1}">${l}</button>`).join('')}</div>`}<p class="nextset">${esc(nextSet())}</p>` : '');
  const left = r.end - Date.now();
  el.querySelector('strong').textContent = dur(Math.ceil(left / 1000) * 1000);
  el.querySelector('.fill').style.transform = `scaleX(${Math.min(1, left / (r.total * 1000))})`;
}
setInterval(tick, 500);
function unlock() { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} }

/* Chrono d'une série : 5 s pour se placer, bip au départ puis à l'objectif. */
const PREP = 5000;
const running = () => { for (const it of db.active?.items || []) for (const s of it.sets) if (s.t0) return { it, s }; return null; };
function startSet(it, s, g) {
  const r = running(); if (r) delete r.s.t0;
  unlock(); db.rest = null; s.t0 = Date.now() + PREP; s.goal = g ? g[1] : (range(it.reps) || [0])[0]; save(); render();
}
function stopSet() {
  const r = running(); if (!r) return;
  const sec = Math.floor((Date.now() - r.s.t0) / 1000); delete r.s.t0; delete r.s.goal; delete r.s.bip;
  if (sec > 0) { r.s.r = sec; r.s.done = true; startRest(r.it, r.s); } else toast('Chrono annulé');
  save(); render();
}
function tickSet() {
  const el = $('#chrono'), r = running(); el.hidden = !r; if (!r) return;
  if (!el.firstChild) el.innerHTML = '<div class="row"><span></span><strong class="num"></strong><button data-act="set-stop">Arrêter</button></div>';
  const ms = Date.now() - r.s.t0, sec = Math.floor(ms / 1000);
  el.querySelector('span').textContent = ms < 0 ? 'Place-toi' : r.s.goal ? `Objectif ${r.s.goal} s` : exo(r.it.ex).name;
  el.querySelector('strong').textContent = ms < 0 ? Math.ceil(-ms / 1000) : dur(ms);
  const step = ms < 0 ? 0 : r.s.goal && sec >= r.s.goal ? 2 : 1;
  if (step > (r.s.bip || 0)) { beep(); r.s.bip = step; save(); }
}

/* Course. La distance GPS n'avance que si l'appli reste ouverte à l'écran ; aucun tracé n'est conservé. */
const RUNS = {
  easy: { name: 'Footing facile', txt: '20 à 30 min, en pouvant parler' },
  long: { name: 'Sortie longue', txt: '45 à 60 min, tranquille' },
  int: { name: 'Fractionné', txt: '8 × 1 min vite, 1 min 30 lent', plan: [['Échauffement', 600], ...Array.from({ length: 8 }, (_, i) => [[`Vite ${i + 1}/8`, 60], [`Lent ${i + 1}/8`, 90]]).flat(), ['Retour au calme', 300]] },
  mill: { name: 'Tapis', txt: 'Chrono seul, distance à la fin', nogps: true },
};
const pace = (sec, km) => km >= .05 ? `${dur(Math.round(sec / km) * 1000)} /km` : '–';
const kmTxt = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const runMs = r => r.acc + (r.since ? Date.now() - r.since : 0);
const phase = r => { const p = RUNS[r.type]?.plan; if (!p) return null; let t = runMs(r) / 1000; for (let i = 0; i < p.length; i++) { if (t < p[i][1]) return { i, name: p[i][0], left: p[i][1] - t }; t -= p[i][1]; } return { i: p.length, name: 'Terminé', left: 0 }; };
let watch = null, lastPt = null, saved = 0, gpsMsg = '';
const dist = (a, b) => { const R = Math.PI / 180, x = Math.sin((b.la - a.la) * R / 2) ** 2 + Math.cos(a.la * R) * Math.cos(b.la * R) * Math.sin((b.lo - a.lo) * R / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); };
function gps() {
  const on = !!db.run?.since && !RUNS[db.run.type]?.nogps;
  if (!on) { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; lastPt = null; return; }
  if (watch != null) return;
  if (!navigator.geolocation) { gpsMsg = 'GPS indisponible : entre la distance à la fin.'; return; }
  gpsMsg = 'Recherche du GPS…';
  watch = navigator.geolocation.watchPosition(({ coords: c, timestamp: t }) => {
    if (!db.run?.since) return;
    if (c.accuracy > 35) { gpsMsg = 'Signal GPS faible'; return; }
    gpsMsg = '';
    const p = { la: c.latitude, lo: c.longitude, t };
    if (!lastPt) { lastPt = p; return; }
    const m = dist(lastPt, p), s = (t - lastPt.t) / 1000;
    if (m < Math.max(5, c.accuracy / 2) || s <= 0 || m / s > 10) return; // immobile, ou saut du GPS
    db.run.km += m / 1000; lastPt = p;
    if (Date.now() - saved > 10000) { saved = Date.now(); save(); }
  }, e => { gpsMsg = e.code === 1 ? 'Position refusée : entre la distance à la fin.' : 'Signal GPS perdu'; }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}
function tickRun() {
  const r = db.run, c = $('#rclock'); if (!r) return;
  const p = phase(r);
  if (p && r.since && p.i !== r.ph) { if (r.ph != null) beep(); r.ph = p.i; save(); }
  if (!c) return;
  c.textContent = dur(runMs(r));
  if ($('#rkm')) { $('#rkm').textContent = kmTxt(r.km); $('#rpace').textContent = pace(runMs(r) / 1000, r.km); }
  if (p) $('#rphase').textContent = p.left ? `${p.name} : ${dur(Math.ceil(p.left) * 1000)}` : p.name;
  $('#rgps').textContent = r.since ? gpsMsg : 'En pause';
}
function runView() {
  const r = db.run, t = RUNS[r.type];
  return `<h1>${t.name}</h1><p class="soft">${t.txt}</p>
    ${t.plan ? '<p class="phase num" id="rphase"></p>' : ''}<b class="huge num" id="rclock"></b>
    ${t.nogps ? '' : '<div class="stats two num"><div><b id="rkm"></b><span>Kilomètres</span></div><div><b id="rpace"></b><span>Allure moyenne</span></div></div>'}
    <p class="soft" id="rgps"></p>
    <button class="btn ${r.since ? '' : 'main'}" data-act="run-toggle">${r.since ? 'Pause' : 'Reprendre'}</button>
    <button class="btn main" data-act="run-end">Terminer</button><button class="btn danger" data-act="run-drop">Abandonner la course</button>
    ${t.nogps ? '' : '<p class="soft" style="margin-top:16px">Garde l’appli ouverte et l’écran allumé : verrouillé, l’iPhone arrête le GPS et les bips. Le chrono, lui, reste juste.</p>'}`;
}
/* Formulaire commun : fin de course, ajout à la main, modification. */
function runForm(x, title, done) {
  const d = new Date(x.start), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  openSheet(`<h2>${title}</h2><div class="list">
      <label class="row"><span>Type</span><select class="text small wide" id="rt">${Object.entries(RUNS).map(([k, t]) => `<option value="${k}" ${k === x.type ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label>
      <label class="row"><span>Date</span><input class="text small wide" type="date" id="rd" value="${iso}"></label>
      <div class="row"><span>Durée</span><span><input class="text small mini" inputmode="numeric" id="rm" value="${x.sec ? Math.floor(x.sec / 60) : ''}" aria-label="Minutes"> min <input class="text small mini" inputmode="numeric" id="rs" value="${x.sec ? x.sec % 60 : ''}" aria-label="Secondes"> s</span></div>
      <label class="row"><span>Distance</span><span><input class="text small" inputmode="decimal" id="rk" value="${x.km ? val(+x.km.toFixed(2)) : ''}"> km</span></label></div>
    <input class="text" id="rn" value="${esc(x.note)}" placeholder="Note" aria-label="Note">
    <button class="btn main" data-act="cb" data-k="ok">Enregistrer</button>${db.runs.some(y => y.id === x.id) ? '<button class="btn danger" data-act="cb" data-k="del">Supprimer la course</button>' : ''}<button class="btn" data-act="close">Annuler</button>`, {
    ok() {
      const sec = Math.round(num($('#rm').value) * 60 + num($('#rs').value)), km = num($('#rk').value), day_ = $('#rd').value;
      if (!sec) { toast('Entre une durée'); return true; } if (km > 300) { toast('Distance trop grande'); return true; }
      const start = day_ && day_ !== iso ? new Date(day_ + 'T12:00').getTime() : x.start;
      db.runs = [...db.runs.filter(y => y.id !== x.id), { id: x.id, type: $('#rt').value, start, sec, km, note: $('#rn').value.trim() }]; done?.(); save(); render(); toast('Course enregistrée');
    },
    del() { db.runs = db.runs.filter(y => y.id !== x.id); save(); render(); },
  });
}
const runCard = r => `<button class="card" data-act="run-open" data-id="${esc(r.id)}"><h3>${RUNS[r.type]?.name || 'Course'}</h3>
  <p class="soft num">${day(r.start)}, ${dur(r.sec * 1000)}${r.km ? `, ${kmTxt(r.km)} km, ${pace(r.sec, r.km)}` : ''}</p>${r.note ? `<p class="soft">${esc(r.note)}</p>` : ''}</button>`;
function runsView() {
  const l = [...db.runs].sort((a, b) => a.start - b.start), k = l.filter(r => r.km > 0);
  return `<button class="link" data-act="tab" data-k="home">‹ Séance</button><h1>Course</h1>
    ${l.length ? `<div class="stats num"><div><b>${l.length}</b><span>Course${l.length > 1 ? 's' : ''}</span></div><div><b>${kg(k.reduce((t, r) => t + r.km, 0))} km</b><span>Total</span></div><div><b>${kg(Math.max(0, ...k.map(r => r.km)))} km</b><span>La plus longue</span></div></div>` : '<p class="soft">Tes courses apparaîtront ici.</p>'}
    ${k.length > 1 ? chart(k.map(r => ({ t: r.start, v: r.km })), 'km', 'Distance par course') : ''}
    <button class="btn" style="margin:14px 0" data-act="run-add">Ajouter une course déjà faite</button>${l.reverse().map(runCard).join('')}`;
}

/* Écran allumé pendant la séance, si l'iPhone le permet. */
let lock;
async function awake() {
  try {
    if ((db.active || db.run?.since) && document.visibilityState === 'visible') { if (!lock || lock.released) lock = await navigator.wakeLock.request('screen'); }
    else if (lock) { await lock.release(); lock = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (db.run && document.hidden) save(); awake(); tick(); });

/* ---------- actions ---------- */
const blank = () => ({ w: '', r: '', done: false, warm: false });
/* Séries vides ; les échauffements de la dernière fois le restent. */
const blanks = (ex, n, wo) => { const p = lastSets(ex, wo); return Array.from({ length: n || p.length || 3 }, (_, j) => ({ ...blank(), warm: !!p[j]?.warm })); };
function newWorkout(t) {
  db.active = { id: uid(), name: t ? t.name : 'Séance libre', tpl: t ? t.id : null, start: Date.now(), note: '',
    items: t ? t.items.map(i => ({ ex: i.ex, reps: i.reps, sets: blanks(i.ex, i.sets, { id: '', start: Date.now() }) })) : [] };
  lastDone = null;
  save(); awake(); go({ tab: 'home' });
}
/* Ne garde que les séries validées ; valeurs converties en nombres. */
const cleaned = wo => ({ ...wo, name: wo.name.trim() || 'Séance', items: wo.items.map(i => ({ ex: i.ex, ...(i.reps ? { reps: i.reps } : {}), sets: i.sets.filter(s => s.done && num(s.r) > 0).map(s => ({ w: num(s.w), r: num(s.r), warm: !!s.warm, done: true, ...(s.e ? { e: s.e } : {}) })) })).filter(i => i.sets.length) });
function finish() {
  const w = { ...cleaned(db.active), end: Date.now() };
  db.workouts.push(w); db.active = null; db.rest = null; save(); awake();
  const pr = records(w), old = byDate().filter(x => x.tpl && x.tpl === w.tpl && x.start < w.start).pop(), v = volume(w), diff = old && volume(old) ? (v / volume(old) - 1) * 100 : null;
  const ups = w.items.map(i => ({ i, a: advise(i, { id: '', start: Date.now() + 1000 }) })).filter(x => x.a.up);
  go({ tab: 'history', wo: w.id });
  openSheet(`<h2>Séance terminée</h2><p class="num">${mins(w)} min, ${plural(w.items.flatMap(i => i.sets).filter(s => !s.warm).length, 'série')}, ${kg(Math.round(v))} kg soulevés${diff == null ? '' : ` (${diff >= 0 ? '+' : '−'}${kg(Math.abs(diff))} % par rapport à la dernière fois)`}</p>
    ${pr.length ? `<h3>${plural(pr.length, 'record')} battu${pr.length > 1 ? 's' : ''}</h3>${pr.map(r => `<p>${esc(exo(r.ex).name)} <span class="pr">${r.txt}</span></p>`).join('')}` : ''}
    ${ups.length ? `<h3 style="margin-top:14px">La prochaine fois</h3>${ups.map(x => `<p>${esc(exo(x.i.ex).name)} : ${kg(x.a.w)} kg</p>`).join('')}` : ''}
    <button class="btn main" data-act="close">Continuer</button>`);
}
const isUsed = id => db.workouts.some(w => w.items.some(i => i.ex === id)) || db.templates.some(t => t.items.some(i => i.ex === id)) || !!db.active?.items.some(i => i.ex === id);
function exForm(e, done) {
  const used = !!e && isUsed(e.id);
  openSheet(`<h2>${e ? 'Modifier l’exercice' : 'Nouvel exercice'}</h2><input class="text" id="exn" value="${esc(e?.name)}" placeholder="Nom" aria-label="Nom">
    <select class="text" id="exg" style="margin-top:10px" aria-label="Groupe musculaire">${GROUPS.map(g => `<option ${g === e?.group ? 'selected' : ''}>${g}</option>`).join('')}</select>
    <label class="row" style="margin-top:10px"><span>Chronométré, en secondes</span><input type="checkbox" id="ext" ${e?.time ? 'checked' : ''} ${used ? 'disabled' : ''}></label>
    <p class="soft">Muscles : touche une fois pour principal, deux fois pour secondaire.</p>
    <div class="mus pick">${MUSCLES.map(m => `<button data-act="mus" data-s="${e?.m1.includes(m) ? 1 : e?.m2.includes(m) ? 2 : 0}">${m}</button>`).join('')}</div>
    <button class="btn main" data-act="cb" data-k="ok">Enregistrer</button>${e ? '<button class="btn danger" data-act="cb" data-k="del">Supprimer</button>' : ''}<button class="btn" data-act="close">Annuler</button>`, {
    ok() {
      const name = $('#exn').value.trim(), group = $('#exg').value;
      if (!name) { toast('Donne un nom à l’exercice'); return true; }
      if (db.exercises.some(x => x.id !== e?.id && fold(x.name) === fold(name))) { toast('Cet exercice existe déjà'); return true; }
      const pick = k => [...sheet.querySelectorAll(`.pick [data-s="${k}"]`)].map(b => b.textContent);
      const v = { name, group, time: $('#ext').checked, m1: pick(1), m2: pick(2) };
      if (e) Object.assign(e, v); else db.exercises.push(e = { id: uid(), img: '', ...v });
      save(); done ? done(e.id) : render();
    },
    del() {
      if (used) { toast('Utilisé dans une séance ou un modèle'); return true; }
      db.exercises = db.exercises.filter(x => x.id !== e.id); save(); go({ tab: 'exos' });
    },
  });
}
/* Autres exercices qui visent le même muscle principal. */
function replaceSheet(l, i) {
  const e = exo(l[i].ex), k = kindOf(e), alt = db.exercises.filter(x => x.id !== e.id && x.m1.some(m => e.m1.includes(m)) && !l.some(y => y.ex === x.id)).sort((a, b) => (kindOf(b) === k) - (kindOf(a) === k) || (b.m1[0] === e.m1[0]) - (a.m1[0] === e.m1[0]));
  openSheet(`<h2>Remplacer ${esc(e.name)}</h2><p class="soft">Même muscle principal, les plus proches d’abord.</p><div class="list">${alt.map(x => `<button data-act="swap" data-i="${i}" data-id="${esc(x.id)}">${thumb(x)}<span>${esc(x.name)}<small>${x.m1.join(', ')}</small></span></button>`).join('') || '<p>Aucun équivalent dans ta liste.</p>'}</div><button class="btn" data-act="close">Fermer</button>`);
}
function addExercise(id) {
  if (ui.tpl) ui.tpl.items.push({ ex: id, sets: 3 });
  else target().items.push({ ex: id, sets: blanks(id, 0, target()) });
  save(); render();
}

const actions = {
  tab: d => go({ tab: d.k }),
  back: () => go(ui.wo && ui.from ? ui.from : { tab: ui.tab }),
  close: closeSheet,
  cb: d => { const f = sheetCb[d.k]; const before = sheet.innerHTML; if (f && f() === true) return; if (sheet.innerHTML === before) closeSheet(); },

  start: d => newWorkout(db.templates.find(t => t.id === d.id)),
  finish() {
    const n = db.active.items.flatMap(i => i.sets).filter(s => s.done).length, todo = db.active.items.flatMap(i => i.sets).filter(s => !s.done).length;
    if (!n) return actions.discard();
    todo ? ask('Terminer la séance ?', `${plural(todo, 'série')} non validée${todo > 1 ? 's' : ''} ne ser${todo > 1 ? 'ont' : 'a'} pas enregistrée${todo > 1 ? 's' : ''}.`, 'Terminer', finish, false) : finish();
  },
  discard: () => ask('Abandonner la séance ?', 'Rien ne sera enregistré.', 'Abandonner', () => { db.active = null; db.rest = null; save(); awake(); go({ tab: 'home' }); }),
  check({ i, j }) {
    const wo = target(), it = wo.items[i], s = it.sets[j];
    if (s.done) s.done = false;
    else {
      const prev = lastSets(it.ex, wo), g = ui.draft ? null : propose(it, j, wo, prev, advise(it, wo)), t = timed(it.ex);
      if (t && !ui.draft && !num(s.r)) return s.t0 ? stopSet() : startSet(it, s, g);
      if (String(s.w).trim() === '' && g && g[0]) s.w = g[0];
      if (String(s.r).trim() === '' && g) s.r = g[1];
      if (!num(s.r)) return toast(t ? 'Entre la durée en secondes' : 'Entre le nombre de répétitions');
      s.done = true; if (!ui.draft) startRest(it, s);
    }
    save(); render();
  },
  'set-add'({ i }) { target().items[i].sets.push(blank()); save(); render(); },
  'set-menu'({ i, j }) {
    const sets = target().items[i].sets, s = sets[j];
    menu(`Série ${+j + 1}`, [[s.warm ? 'Série de travail' : 'Échauffement', () => { s.warm = !s.warm; save(); render(); }], ['Supprimer la série', () => { sets.splice(j, 1); save(); render(); }, 'danger']]);
  },
  'item-menu'({ i }) {
    i = +i; const l = (ui.tpl || target()).items, swap = k => () => { [l[i], l[k]] = [l[k], l[i]]; save(); render(); };
    menu(exo(l[i].ex).name, [['Voir comment faire', () => actions.info({ id: l[i].ex })], ['Remplacer cet exercice', () => replaceSheet(l, i)], ...(i ? [['Monter', swap(i - 1)]] : []), ...(i < l.length - 1 ? [['Descendre', swap(i + 1)]] : []), ['Retirer l’exercice', () => { l.splice(i, 1); save(); render(); }, 'danger']]);
  },
  pick() {
    openSheet(`<div class="row"><h2>Ajouter un exercice</h2><button class="link" data-act="ex-new">Nouveau</button></div><input class="text" type="search" data-in="search" placeholder="Nom ou muscle" aria-label="Rechercher un exercice">${exList(db.exercises, 'picked')}<button class="btn" data-act="close">Fermer</button>`);
  },
  picked(d) { closeSheet(); addExercise(d.id); },
  'ex-new': () => exForm(null, sheet.open ? addExercise : id => go({ tab: 'exos', ex: id })),
  'ex-edit': () => exForm(exo(ui.ex)),
  'open-ex': d => go({ tab: 'exos', ex: d.id }),
  'open-wo': d => { closeSheet(); go({ tab: ui.tab, wo: d.id, from: ui.ex || ui.tab === 'cal' ? ui : null }); },
  'wo-edit': () => go({ tab: 'history', back: ui, draft: clone(db.workouts.find(w => w.id === ui.wo)) }),
  'draft-cancel': () => go(ui.back),
  'draft-save'() {
    const w = cleaned(ui.draft); if (!w.items.length) return toast('Valide au moins une série');
    const save_ = () => { db.workouts = db.workouts.map(x => x.id === w.id ? w : x); save(); go(ui.back); };
    const lost = ui.draft.items.flatMap(i => i.sets).filter(s => !s.done).length;
    lost ? ask('Enregistrer ?', `${plural(lost, 'série')} non validée${lost > 1 ? 's' : ''} ser${lost > 1 ? 'ont' : 'a'} retirée${lost > 1 ? 's' : ''}.`, 'Enregistrer', save_, false) : save_();
  },
  'wo-del': () => ask('Supprimer la séance ?', 'Elle disparaîtra de ton historique et de tes courbes.', 'Supprimer', () => { db.workouts = db.workouts.filter(w => w.id !== ui.wo); save(); go(ui.from || { tab: 'history' }); }),
  'wo-tpl'() {
    const w = db.workouts.find(x => x.id === ui.wo);
    go({ tab: 'home', tpl: { id: uid(), name: w.name, items: w.items.map(i => ({ ex: i.ex, sets: i.sets.length })) } });
  },
  'tpl-new': () => go({ tab: 'home', tpl: { id: uid(), name: '', items: [] } }),
  'tpl-edit': d => go({ tab: 'home', tpl: clone(db.templates.find(t => t.id === d.id)) }),
  'tpl-cancel': () => go({ tab: 'home' }),
  'tpl-n'({ i, d }) { const it = ui.tpl.items[i]; it.sets = Math.min(20, Math.max(1, it.sets + +d)); render(); },
  'tpl-save'() {
    const t = ui.tpl; t.name = t.name.trim();
    if (!t.name) return toast('Donne un nom au modèle'); if (!t.items.length) return toast('Ajoute au moins un exercice');
    const k = db.templates.findIndex(x => x.id === t.id); k < 0 ? db.templates.push(t) : db.templates[k] = t;
    save(); go({ tab: 'home' }); toast('Modèle enregistré');
  },
  'tpl-del': () => ask('Supprimer le modèle ?', 'Tes séances passées sont conservées.', 'Supprimer', () => { db.templates = db.templates.filter(t => t.id !== ui.tpl.id); save(); go({ tab: 'home' }); }),

  info: d => { const e = exo(d.id); openSheet(`<h2>${esc(e.name)}</h2>${guide(e)}<button class="btn" data-act="close">Fermer</button>`); },
  mus: (d, b) => { b.dataset.s = (+d.s + 1) % 3; },
  photo: () => $('#photo').click(),
  'photo-del': () => ask('Retirer ta photo ?', 'Elle sera effacée de l’appli.', 'Retirer', () => { delete exo(ui.ex).photo; save(); render(); }),
  'set-stop': stopSet,
  runs: () => go({ tab: 'home', runs: true }),
  'run-pick': () => openSheet(`<h2>Quelle course ?</h2><div class="list">${Object.entries(RUNS).map(([k, t]) => `<button data-act="run-start" data-k="${k}"><span>${t.name}<small>${t.txt}</small></span></button>`).join('')}</div><button class="btn" data-act="close">Annuler</button>`),
  'run-start'(d) { closeSheet(); unlock(); db.run = { type: d.k, start: Date.now(), acc: 0, since: Date.now(), km: 0 }; save(); awake(); gps(); go({ tab: 'home' }); },
  'run-toggle'() { const r = db.run; if (r.since) { r.acc = runMs(r); r.since = null; } else { r.since = Date.now(); unlock(); } save(); awake(); gps(); render(); },
  'run-end'() {
    const r = db.run; if (r.since) actions['run-toggle']();
    runForm({ id: uid(), type: r.type, start: r.start, sec: Math.round(r.acc / 1000), km: r.km, note: '' }, 'Terminer la course', () => { db.run = null; ui = { tab: 'home', runs: true }; });
  },
  'run-drop': () => ask('Abandonner la course ?', 'Rien ne sera enregistré.', 'Abandonner', () => { db.run = null; save(); awake(); gps(); render(); }),
  'run-add': () => runForm({ id: uid(), type: 'easy', start: Date.now(), sec: 0, km: 0, note: '' }, 'Ajouter une course'),
  'run-open': d => runForm(db.runs.find(r => r.id === d.id), 'Modifier la course'),

  swap({ i, id }) {
    const it = (ui.tpl || target()).items[i]; if (timed(id) !== timed(it.ex)) delete it.reps;
    it.ex = id; if (!ui.tpl) it.sets = blanks(id, it.sets.length, target()); closeSheet(); save(); render();
  },
  feel({ k }) {
    const { it, s } = lastDone, a = restSec(it, s); s.e = s.e === +k ? undefined : +k;
    const d = restSec(it, s) - a; if (db.rest) { db.rest.end += d * 1000; db.rest.total += d; } $('#rest').innerHTML = ''; save(); tick();
  },
  zoom({ id }) { const e = exo(id), z = $('#zoom'); z.innerHTML = `<h2>${esc(e.name)}</h2>${anim(e)}<p>Touche pour fermer</p>`; z.showModal(); },
  day: d => daySheet(+d.t),
  'year-go': d => { ui.y = +d.y; ui.moved = null; render(); },
  'cal-go': d => go({ tab: 'cal', m: ui.m, at: +d.t }),
  'cal-mode': () => go({ tab: 'cal', m: ui.m === 'mois' ? '' : 'mois', at: ui.at }),
  'move-undo'() { Object.assign(db, ui.moved.undo); ui.moved = null; save(); render(); },
  'move-all'() { const m = ui.moved; moveAlways(m.from, m.to, m.k, m.h, m.v); ui.moved = null; save(); render(); toast('Appliqué à chaque semaine'); },
  'start-close': d => { closeSheet(); actions.start(d); },
  skip() { const t = at0(Date.now()); closeSheet(); shiftFrom(t); db.skip = t; save(); render(); toast('Séance repoussée à demain'); },
  'adj-down'() { db.body.adj = (db.body.adj || 0) - 150; db.body.adjAt = Date.now(); save(); go({ tab: 'body' }); toast('Calories ajustées'); },
  'adj-up'() { db.body.adj = (db.body.adj || 0) + 150; db.body.adjAt = Date.now(); save(); go({ tab: 'body' }); toast('Calories ajustées'); },
  more: () => { ui.n = (ui.n || 40) + 40; render(); },

  weigh() {
    const v = num($('#kg').value); if (v < 30 || v > 300) return toast('Entre un poids entre 30 et 300 kg');
    const today = new Date().toDateString();
    db.weights = [...db.weights.filter(x => new Date(x.t).toDateString() !== today), { t: Date.now(), kg: v }];
    save(); render(); toast('Poids noté');
  },
  'weigh-del': d => ask('Supprimer cette pesée ?', 'Elle disparaîtra de la courbe.', 'Supprimer', () => { db.weights = db.weights.filter(x => x.t !== +d.t); save(); render(); }),

  rest(d) { if (!db.rest) return; db.rest.end += d.d * 1000; db.rest.total = Math.max(db.rest.total, (db.rest.end - Date.now()) / 1000); if (db.rest.end <= Date.now()) db.rest = null; save(); tick(); },
  'rest-stop'() { db.rest = null; save(); tick(); },

  async export() {
    const d = new Date(), name = `fonte-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
    const file = new File([JSON.stringify(db, null, 1)], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) await navigator.share({ files: [file] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
      db.settings.exported = Date.now(); save(); render();
    } catch (e) { if (e.name !== 'AbortError') toast('Export impossible'); }
  },
  async update() {
    if (!reg) return toast('Mise à jour indisponible ici');
    toast('Recherche en cours');
    try { await reg.update(); toast(reg.installing || reg.waiting || fresh ? 'Nouvelle version trouvée, elle s’installe' : 'Tu as la dernière version'); }
    catch { toast('Pas de connexion, réessaie plus tard'); }
  },
  import: () => $('#file').click(),
};
document.addEventListener('click', e => { if (performance.now() - dragged < 80 && !e.target.closest('#moved')) return; const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act](b.dataset, b); });

document.addEventListener('input', e => {
  const { in: k, i, j } = e.target.dataset, v = e.target.value;
  if (k === 'w' || k === 'r') { target().items[i].sets[j][k] = v; save(); }
  else if (k === 'name' || k === 'note') { target()[k] = v; save(); }
  else if (k === 'tname') ui.tpl.name = v;
  else if (k === 'treps') ui.tpl.items[i].reps = v.trim();
  else if (k === 'body') { db.body[e.target.dataset.f] = e.target.dataset.f === 'act' ? +v : v; save(); $('#plan').innerHTML = planHtml(); }
  else if (k === 'rest') { db.settings.rest = +v; save(); }
  else if (k === 'week') {
    const t = +e.target.dataset.t, f = e.target.dataset.f, hour = f === 'h' || f === 'rh', [a, b] = v.split(':'); if (hour && !v) return;
    for (const w of new Set([db.week, weekOf(t)])) w[slot(t)][f] = hour ? a * 60 + +b : v || null;
    if (db.skip === t) db.skip = null; ui.moved = null; save(); render();
  }
  else if (k === 'search') {
    const root = e.target.closest('dialog, main'), q = fold(v.trim());
    root.querySelectorAll('[data-name]').forEach(b => b.hidden = !b.dataset.name.includes(q));
    root.querySelectorAll('[data-g]').forEach(h => { const none = !h.nextElementSibling.querySelector('[data-name]:not([hidden])'); h.hidden = none; h.nextElementSibling.hidden = none; });
  }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'photo' && e.target.files[0]) {
    const x = exo(ui.ex);
    try {
      const im = await createImageBitmap(e.target.files[0]), k = Math.min(1, 560 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      x.photo = c.toDataURL('image/jpeg', .65); save(); render();
    } catch { toast('Photo illisible'); }
    return;
  }
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  let d; try { d = JSON.parse(await e.target.files[0].text()); } catch {}
  e.target.value = '';
  if (!isDB(d)) return toast('Ce fichier n’est pas une sauvegarde Fonte');
  ask('Remplacer tes données ?', `La sauvegarde contient ${plural(d.workouts.length, 'séance')}. Elle remplacera les ${plural(db.workouts.length, 'séance')} de ce téléphone.`, 'Remplacer', () => { db = migrate(d); db.rest = null; db.run = null; save(); go({ tab: 'home' }); toast('Sauvegarde importée'); });
});
/* Le clavier iOS remonte la barre du bas : on la masque pendant la saisie. */
const typing = t => t.matches?.('input:not([type=file], [type=checkbox]), textarea');
document.addEventListener('focusin', e => document.body.classList.toggle('typing', !!typing(e.target)));
document.addEventListener('focusout', () => document.body.classList.remove('typing'));

save(); render(); awake(); gps();
navigator.storage?.persist?.().catch(() => {});
/* Mise à jour : cherchée à chaque retour dans l'appli, appliquée dès que rien n'est en cours. */
const SW = navigator.serviceWorker;
let reg = null, fresh = false;
const busy = () => db.active || db.run || ui.draft || ui.tpl || ui.moved || drag || sheet.open || $('#zoom').open || document.body.classList.contains('typing') || [...document.querySelectorAll('#app input.text')].some(i => i.id === 'kg' && i.value);
const applyUpdate = () => { if (fresh && !busy()) { fresh = false; save(); location.reload(); } };
if (SW) {
  if (SW.controller) SW.addEventListener('controllerchange', () => { fresh = true; busy() ? toast('Mise à jour prête, appliquée dès que tu as fini') : applyUpdate(); });
  SW.register('sw.js', { updateViaCache: 'none' }).then(x => { reg = x; }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (db.from < at0(Date.now()) && !busy()) render(); applyUpdate(); reg?.update().catch(() => {}); } });
  document.addEventListener('click', () => setTimeout(applyUpdate, 400));
}
