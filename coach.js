'use strict';
/* Fiches d'exercices et moteur de conseils : repos, charges, calendrier, bilan. */

/* Matériel et consignes. */
const HOW = {
  'Développé couché': ['Barre et banc plat', 'Omoplates serrées, pieds au sol.', 'Descends la barre au milieu de la poitrine, coudes à environ 45°.', 'Pousse sans décoller les fesses.'],
  'Développé couché haltères': ['Deux haltères et banc plat', 'Descends les haltères de chaque côté de la poitrine.', 'Pousse vers le haut sans les entrechoquer.'],
  'Développé incliné': ['Barre et banc incliné à 30°', 'Descends la barre vers le haut de la poitrine.', 'Pousse à la verticale, épaules basses.'],
  'Développé incliné haltères': ['Deux haltères et banc incliné à 30°', 'Descends jusqu’à sentir l’étirement de la poitrine.', 'Pousse en rapprochant les haltères.'],
  'Développé machine': ['Machine à pousser, assis (chest press)', 'Règle le siège : poignées au milieu de la poitrine.', 'Pousse sans verrouiller les coudes, reviens lentement.'],
  'Écartés poulie': ['Deux poulies face à face', 'Un pas en avant, coudes légèrement pliés.', 'Rapproche les mains devant toi comme pour enlacer un arbre.'],
  Dips: ['Barres parallèles', 'Penche-toi un peu vers l’avant.', 'Descends jusqu’à avoir les bras parallèles au sol, puis remonte.'],
  Pompes: ['Poids du corps', 'Corps droit de la tête aux talons.', 'Descends la poitrine près du sol, puis pousse.'],
  Tractions: ['Barre fixe', 'Pars bras tendus, mains un peu plus larges que les épaules.', 'Tire les coudes vers le bas jusqu’à passer le menton.'],
  'Tirage vertical': ['Machine à poulie haute, cuisses calées', 'Buste légèrement en arrière.', 'Tire la barre vers le haut de la poitrine, coudes vers le bas.', 'Le dessin montre une prise serrée ; prends-la un peu plus large que les épaules.'],
  'Tirage horizontal': ['Machine à poulie basse, assis', 'Dos droit, genoux un peu pliés.', 'Tire la poignée vers le nombril en serrant les omoplates.'],
  'Rowing barre': ['Barre, debout penché', 'Buste penché, dos plat, genoux fléchis.', 'Tire la barre vers le ventre sans donner d’élan.'],
  'Rowing haltère': ['Un haltère et un banc', 'Un genou et une main sur le banc.', 'Tire l’haltère vers la hanche, coude près du corps.'],
  'Soulevé de terre': ['Barre au sol', 'Barre contre les tibias, dos plat.', 'Pousse le sol avec les pieds, garde la barre contre toi.'],
  Superman: ['Au sol, sur le ventre', 'Décolle bras et jambes en même temps.', 'Tiens la position en regardant le sol.'],
  'Suspension à la barre': ['Barre fixe', 'Suspends-toi bras tendus.', 'Épaules actives, ne te laisse pas complètement pendre.'],
  'Développé militaire': ['Barre, assis ou debout', 'Barre devant les épaules, abdos serrés.', 'Pousse au-dessus de la tête sans cambrer.'],
  'Développé épaules haltères': ['Deux haltères, assis', 'Haltères à hauteur d’oreilles.', 'Pousse vers le haut sans cambrer.'],
  'Élévations latérales': ['Deux haltères légers', 'Coudes un peu pliés.', 'Monte les bras sur les côtés jusqu’aux épaules, redescends lentement.'],
  Oiseau: ['Deux haltères légers', 'Buste penché, tête appuyée si besoin.', 'Ouvre les bras sur les côtés en serrant l’arrière des épaules.'],
  'Face pull': ['Poulie à hauteur du visage, avec la corde', 'Prends la corde, recule d’un pas.', 'Tire vers le visage en écartant les mains, coudes hauts.'],
  'Curl barre': ['Barre droite ou EZ', 'Coudes collés au corps.', 'Monte la barre sans balancer le dos.'],
  'Curl haltères': ['Deux haltères', 'Paumes vers l’avant, coudes fixes.', 'Monte, serre le biceps, redescends lentement.'],
  'Curl marteau': ['Deux haltères', 'Paumes face à face, comme un marteau.', 'Monte sans bouger les coudes.'],
  'Extension triceps poulie': ['Poulie haute avec barre ou corde', 'Coudes collés au corps.', 'Pousse vers le bas jusqu’à tendre les bras.'],
  'Barre au front': ['Barre EZ et banc plat', 'Bras verticaux, coudes fixes.', 'Descends la barre vers le front, puis tends les bras.'],
  Squat: ['Barre et rack', 'Barre sur le haut du dos, pieds largeur d’épaules.', 'Descends les hanches entre les jambes, talons au sol.', 'Mets les sécurités du rack.'],
  'Squat haltères': ['Deux haltères', 'Haltères le long du corps, dos droit.', 'Descends comme pour t’asseoir, talons au sol.'],
  'Hack squat': ['Machine hack squat, dos contre le dossier', 'Pieds au milieu du plateau, dos bien plaqué.', 'Descends jusqu’à avoir les cuisses parallèles, puis pousse avec tout le pied.'],
  'Presse à cuisses': ['Machine à presse', 'Pieds largeur d’épaules sur le plateau.', 'Descends sans décoller le bas du dos.', 'Ne verrouille pas les genoux.'],
  'Soulevé de terre roumain': ['Barre', 'Genoux légèrement pliés et fixes.', 'Recule les fesses, barre contre les cuisses.', 'Arrête quand l’arrière des cuisses tire, puis remonte.'],
  Fentes: ['Deux haltères', 'Fais un grand pas en avant.', 'Descends le genou arrière près du sol, puis repousse.', 'Compte les reps de chaque jambe.'],
  'Montées sur banc': ['Deux haltères et un banc ou une box', 'Pose tout le pied sur le banc.', 'Monte en poussant avec cette jambe, sans élan de l’autre.'],
  'Leg extension': ['Machine assise, boudin sur les chevilles', 'Dos contre le dossier.', 'Tends les jambes, redescends lentement.'],
  'Leg curl': ['Machine allongée, boudin sur les chevilles', 'Hanches plaquées au banc.', 'Ramène les talons vers les fesses, redescends lentement.'],
  'Extension au banc': ['Banc à lombaires, chevilles bloquées', 'Bord du coussin juste sous les hanches.', 'Descends le buste dos plat, puis remonte en serrant les fesses.', 'Arrête-toi quand le corps est droit.'],
  'Abducteurs machine': ['Machine assise, coussins à l’extérieur des genoux', 'Buste droit.', 'Écarte les genoux, reviens lentement.'],
  'Adducteurs machine': ['Machine assise, coussins à l’intérieur des genoux', 'Buste droit.', 'Serre les genoux, reviens lentement.'],
  'Mollets debout': ['Machine à mollets ou marche avec charge', 'Avant du pied sur la marche.', 'Descends le talon bas, monte le plus haut possible.'],
  'Mollets assis': ['Machine à mollets assis', 'Coussin sur les cuisses, avant du pied sur le repose-pied.', 'Descends le talon, puis monte haut.'],
  Chaise: ['Un mur', 'Dos au mur, cuisses parallèles au sol.', 'Tiens sans poser les mains sur les cuisses.'],
  Crunch: ['Au sol', 'Enroule le haut du dos, sans tirer sur la nuque.', 'Redescends lentement.'],
  'Crunch poulie': ['Poulie haute avec la corde', 'Corde près de la tête, hanches fixes.', 'Enroule le buste vers les cuisses.'],
  'Relevés de jambes': ['Au sol ou sur un banc', 'Bas du dos plaqué.', 'Monte les jambes, redescends sans toucher le sol.'],
  Planche: ['Au sol, sur les avant-bras', 'Coudes sous les épaules, corps droit.', 'Serre abdos et fesses, respire normalement.'],
  'Planche latérale': ['Au sol, sur un avant-bras', 'Coude sous l’épaule, hanches hautes.', 'Fais les deux côtés.'],
};

/* ---------- type d'effort ---------- */
const LEGS = ['Quadriceps', 'Ischio-jambiers', 'Fessiers', 'Lombaires', 'Adducteurs'];
const SMALL = ['Abdominaux', 'Obliques', 'Mollets', 'Avant-bras'];
function kindOf(e) {
  if (e.time || SMALL.includes(e.m1[0])) return 'small';
  if (e.m1.length + e.m2.length < 3 || e.m1[0] === 'Arrière des épaules') return 'iso';
  return LEGS.includes(e.m1[0]) ? 'legs' : 'upper';
}
const range = t => { const m = String(t || '').match(/\d+/g); return m ? [+m[0], +(m[1] || m[0])] : null; };

/* Repos conseillé, en secondes. Plus l'exercice est lourd et global, plus il est long ; le ressenti et la chute de reps l'ajustent. */
function restFor(e, s, before, last) {
  if (s.warm) return kindOf(e) === 'legs' ? 90 : 60;
  const k = kindOf(e), big = k === 'legs' || k === 'upper', r = num(s.r);
  let t = { legs: 180, upper: 150, iso: 90, small: 60 }[k];
  if (big) t += r <= 5 ? 60 : r <= 8 ? 30 : r >= 12 ? -30 : 0;
  if (s.e === 1) t -= big ? 30 : 15;
  if (s.e === 3) t += big ? 30 : 15;
  if (before && !before.warm && num(before.w) === num(s.w) && r <= num(before.r) * .8) t += big ? 30 : 15; // les reps chutent
  if (last) t = Math.max(t, 90); // temps de changer de poste
  return Math.min(300, Math.max(45, t));
}
const restPlan = it => { const r = range(it.reps) || [8, 12]; return restFor(exo(it.ex), { r: Math.round((r[0] + r[1]) / 2) + (r[1] <= 8 ? 1 : 0) }); };
const sessionMin = t => Math.round((300 + t.items.reduce((n, i) => { const c = Array.isArray(i.sets) ? i.sets.length : i.sets; return n + c * (40 + restPlan(i)) + 60; }, 0)) / 300) * 5;

/* Double progression : on gagne des reps dans la fourchette, puis on monte la charge. */
function advise(it, wo) {
  const e = exo(it.ex), [lo, hi] = range(it.reps) || (e.time ? [30, 60] : [8, 12]);
  const hist = sessions(it.ex).filter(x => x.w.id !== wo.id && x.w.start < wo.start).map(x => ({ ...x, work: x.sets.filter(s => !s.warm) })).filter(x => x.work.length);
  if (!hist.length) return { txt: e.time ? `Première fois : vise ${lo} s.` : 'Première fois : prends une charge qui te laisse 2 reps en réserve.' };
  const x = hist[hist.length - 1], top = x.max, at = x.work.filter(s => num(s.w) === top), rs = at.map(s => num(s.r));
  const step = /halt/i.test(e.name) ? 2 : top < 20 ? 1 : 2.5, inc = kindOf(e) === 'legs' && step === 2.5 ? 5 : step;
  const same = up => x.work.map(s => Math.max(lo, Math.min(hi, num(s.r) + up)));
  if (e.time) return { w: top, reps: same(5), txt: `Vise 5 s de plus que la dernière fois.` };
  const full = rs.every(r => r >= hi) && (at.length > 1 || x.work.length === 1), hard = at[at.length - 1].e === 3;
  if (!top) return full ? { w: 0, reps: same(0), txt: `${hi} reps partout : ajoute un peu de lest ou ralentis la descente.` } : { w: 0, reps: same(1), txt: 'Vise 1 rep de plus par série.' };
  const round = w => Math.max(step, Math.round(w / step) * step);
  if (wo.start - x.w.start > 21 * 864e5) { const w = round(top * .9); return { w, reps: [lo], txt: `Reprise après une pause : ${kg(w)} kg pour commencer.` }; }
  if (full && !hard) return { w: top + inc, reps: [lo], up: true, txt: `Monte à ${kg(top + inc)} kg : tu as fait ${hi} reps partout.` };
  if (full) return { w: top, reps: same(0), txt: `Garde ${kg(top)} kg : c’était à fond la dernière fois.` };
  const low = y => y && Math.min(...y.work.filter(s => num(s.w) === y.max).map(s => num(s.r))) < lo;
  if (low(x) && low(hist[hist.length - 2])) { const w = round(top * .95); if (w < top) return { w, reps: [lo], txt: `Baisse à ${kg(w)} kg : sous ${lo} reps deux fois de suite.` }; }
  return { w: top, reps: same(1), txt: `Garde ${kg(top)} kg et vise 1 rep de plus.` };
}
/* Montée en charge avant le premier gros exercice. */
function warmText(it, w) {
  const k = kindOf(exo(it.ex)); if ((k !== 'legs' && k !== 'upper') || !(w >= 40)) return '';
  const f = p => Math.round(w * p / 2.5) * 2.5;
  return `Échauffement : ${kg(f(.4))} × 8, ${kg(f(.6))} × 5, ${kg(f(.8))} × 2.`;
}
/* Valeurs proposées pour une série : [poids, reps]. */
function propose(it, j, wo, prev, adv) {
  const s = it.sets[j], p = prev[j];
  if (s.warm) return p ? [num(p.w), num(p.r)] : null;
  if (!adv.reps) return null;
  const k = it.sets.slice(0, j).filter(x => !x.warm).length;
  return [adv.w, adv.reps[Math.min(k, adv.reps.length - 1)]];
}

/* ---------- calendrier ---------- */
const RUN_KEYS = ['easy', 'long', 'int', 'mill'];
const at0 = (t, n = 0) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(); };
const slot = t => (new Date(t).getDay() + 6) % 7; // lundi = 0
/* Départ mercredi. Footings les jours de Push : le plus loin possible de la prochaine séance jambes. */
const H = 18 * 60, RH = 8 * 60; // heures par défaut, en minutes : muscu le soir, course le matin
const cleanWeek = w => w.map(x => {
  const at = (v, d) => Number.isInteger(v) && v >= 0 && v < 1440 ? v : d;
  return { t: typeof x?.t === 'string' ? x.t : null, r: RUN_KEYS.includes(x?.r) ? x.r : null, h: at(x?.h, H), rh: at(x?.rh, RH) };
});
const defaultWeek = p => cleanWeek([[5], [], [0, 'easy'], [1], [2], [3, 'easy'], [4]].map(([i, r]) => ({ t: p[i], r })));
/* db.week : semaine type. db.plans : semaines modifiées à part, rangées par date du lundi. */
const wkey = t => { const d = new Date(at0(t, -slot(t))), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const weekOf = t => db.plans[wkey(t)] || db.week;
function planAt(t) {
  const x = weekOf(t)[slot(t)], off = db.skip === at0(t);
  return { t: !off && db.templates.find(y => y.id === x.t) || null, r: off ? null : x.r, h: x.h, rh: x.rh };
}
const HOUR = { t: 'h', r: 'rh' };
const lenOf = (x, k, t) => k === 't' ? sessionMin(db.templates.find(y => y.id === x.t) || { items: [] }) : { long: 60, int: 40 }[x.r] || runMin(t);
const blk = (x, k, t) => Math.max(45, lenOf(x, k, t)); // place occupée dans la grille
/* Évite que muscu et course du même jour se chevauchent : l'élément déplacé se cale avant ou après l'autre. */
function settle(x, k, t) {
  const o = k === 't' ? 'r' : 't', a = HOUR[k], b = HOUR[o], n = blk(x, k, t);
  x[a] = Math.max(0, Math.min(Math.floor((1440 - n) / 15) * 15, x[a]));
  if (!x[o]) return;
  const s = x[b], e = s + blk(x, o, t);
  if (x[a] >= e || x[a] + n <= s) return;
  const up = Math.floor((s - n) / 15) * 15, down = Math.ceil(e / 15) * 15;
  x[a] = up >= 0 && (x[a] < s || down + n > 1440) ? up : down;
}
/* Déplace une séance dans une semaine. Si le jour d'arrivée est pris, les deux échangent leur jour. */
function moveIn(week, from, to, k, h, mon) {
  const a = week[from], b = week[to], f = HOUR[k], other = from !== to ? b[k] : null, bh = b[f];
  if (from !== to) { a[k] = other; if (other) a[f] = bh; b[k] = null; }
  return v => { b[k] = v; b[f] = h; settle(b, k, at0(mon, to)); if (other) settle(a, k, at0(mon, from)); return other; };
}
function moveOnce(t, to, k, h) {
  const mon = at0(t, -slot(t)), key = wkey(t), w = db.plans[key] ||= cleanWeek(db.week);
  if (db.skip && wkey(db.skip) === key) { w[slot(db.skip)].t = w[slot(db.skip)].r = null; db.skip = null; }
  const v = w[slot(t)][k]; return { v, other: moveIn(w, slot(t), to, k, h, mon)(v), h: w[to][HOUR[k]] };
}
/* Même déplacement, reporté dans la semaine type. */
function moveAlways(from, to, k, h, v) {
  const at = db.week[from][k] === v ? from : db.week.findIndex(x => x[k] === v);
  moveIn(db.week, at < 0 ? to : at, to, k, h, at0(Date.now(), -slot(Date.now())))(v);
}
const doneAt = t => { const a = at0(t), b = at0(t, 1), f = l => l.filter(x => x.start >= a && x.start < b); return { w: f(db.workouts), r: f(db.runs) }; };
const runMin = t => Math.min(35, 20 + 5 * Math.floor(Math.max(0, at0(t) - db.t0) / (14 * 864e5)));
/* ----- file d'attente : une séance non faite reste la prochaine, et la suite recule ----- */
const peek = t => ({ ...weekOf(t)[slot(t)] });
const setDay = (t, x) => { (db.plans[wkey(t)] ||= cleanWeek(db.week))[slot(t)] = { ...x }; };
/* Une semaine à part identique à la semaine type ne sert à rien. */
const tidy = () => { for (const k in db.plans) if (JSON.stringify(db.plans[k]) === JSON.stringify(db.week)) delete db.plans[k]; };
/* Repousse d'un jour tout ce qui est prévu à partir du jour t, semaines modifiées comprises. */
function shiftFrom(t) {
  const mon = at0(t, -slot(t)), last = Object.keys(db.plans).filter(k => k >= wkey(t)).sort().pop(), old = [];
  if (last) for (let i = 0; ; i++) { const d = at0(mon, i); if (wkey(d) > last && wkey(at0(d, -7)) > last) break; old.push([d, peek(d)]); }
  db.week = db.week.map((_, i) => db.week[(i + 6) % 7]);
  old.forEach(([d, x], i) => setDay(d, d <= t ? x : old[i - 1][1]));
  tidy();
}
/* La séance w correspond-elle à ce modèle ? Une séance libre compte si elle reprend la moitié des exercices. */
function isTpl(w, t) {
  if (w.tpl && db.templates.some(y => y.id === w.tpl)) return w.tpl === t.id;
  return w.name === t.name || t.items.length > 0 && t.items.filter(i => w.items.some(x => x.ex === i.ex)).length >= t.items.length / 2;
}
/* Règle les jours passés, un par un, jusqu'à hier. */
function catchUp() {
  const today = at0(Date.now()); let first = null, n = 0;
  for (let d = Math.max(db.from, at0(today, -400)); d < today; d = at0(d, 1)) {
    const x = planAt(d).t, done = doneAt(d), extra = done.w.filter(w => !x || !isTpl(w, x)), miss = x && extra.length === done.w.length;
    const next = extra.map(w => db.templates.find(t => isTpl(w, t))).filter(Boolean).map(t => [1, 2, 3, 4, 5, 6, 7].map(i => at0(d, i)).find(k => peek(k).t === t.id)).filter(Boolean);
    if (miss) {
      const to = next.shift(); first ||= x.name; n++;
      if (to) { // une autre séance du programme a été faite à la place : elle laisse sa case
        const run = []; for (let k = d; k <= to; k = at0(k, 1)) run.push(peek(k));
        run.slice(0, -1).forEach((y, i) => setDay(at0(d, i + 1), y));
      } else shiftFrom(d);
      const t = at0(d, 1); if (done.r.length && peek(t).r) setDay(t, { ...peek(t), r: null }); // course déjà faite
    }
    for (const k of next) setDay(k, { ...peek(k), t: null }); // séances faites en avance
  }
  tidy(); db.from = today; db.slid = n ? { t: today, n, name: first } : null;
}

/* ---------- bilan ---------- */
/* Séries par muscle : 1 pour un muscle principal, 0,5 pour un secondaire. */
function muscleSets(from, to) {
  const out = {};
  for (const w of db.workouts) if (w.start >= from && w.start < to) for (const i of w.items) {
    const e = exo(i.ex), n = i.sets.filter(s => !s.warm).length;
    e.m1.forEach(m => out[m] = (out[m] || 0) + n); e.m2.forEach(m => out[m] = (out[m] || 0) + n / 2);
  }
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
}
/* Évolution du 1RM estimé : moyenne des 2 dernières séances contre les 2 premières. */
function strength() {
  const avg = l => l.reduce((t, x) => t + x.rm, 0) / l.length;
  return db.exercises.filter(e => !e.time).map(e => { const s = sessions(e.id).filter(x => x.rm > 0); return s.length < 3 ? null : { e, now: s[s.length - 1].rm, pct: (avg(s.slice(-2)) / avg(s.slice(0, 2)) - 1) * 100 }; }).filter(Boolean).sort((a, b) => b.pct - a.pct);
}
/* Tendance du poids sur 21 jours, en kg par semaine (droite de régression). */
function weightTrend() {
  const l = db.weights.filter(x => x.t > Date.now() - 21 * 864e5); if (l.length < 5 || l[l.length - 1].t - l[0].t < 10 * 864e5) return null;
  const mx = l.reduce((t, x) => t + x.t, 0) / l.length, my = l.reduce((t, x) => t + x.kg, 0) / l.length;
  return l.reduce((t, x) => t + (x.t - mx) * (x.kg - my), 0) / l.reduce((t, x) => t + (x.t - mx) ** 2, 0) * 7 * 864e5;
}
/* Conseils du moment : [titre, texte, libellé du bouton, action]. */
function coach() {
  const out = [], m = db.slid, w = db.weights.length ? db.weights[db.weights.length - 1].kg : 0, tr = weightTrend(), goal = num(db.body.goal);
  if (m?.t === at0(Date.now()) && !doneAt(m.t).w.length) out.push([`${m.name} t’attendait`, `Elle n’a pas été faite, donc elle reste la prochaine. ${m.n > 1 ? `Toute la suite est décalée de ${m.n} jours` : 'La suite est décalée d’un jour'}, rien n’est sauté.`]);
  if (tr != null && goal && w > goal && Date.now() - (db.body.adjAt || 0) > 14 * 864e5) {
    const pct = tr / w * 100;
    if (pct > -.2) out.push(['Ton poids ne baisse pas', 'Ta dépense réelle est sans doute plus faible que l’estimation. J’abaisse ton objectif d’environ 110 kcal par jour.', 'Ajuster', 'adj-down']);
    else if (pct < -1.1) out.push(['Tu perds trop vite', `Environ ${kg(-tr)} kg par semaine. Pour garder ton muscle, vise plutôt 0,5 à 1 %. Je remonte ton objectif d’environ 110 kcal.`, 'Ajuster', 'adj-up']);
  }
  const tired = db.exercises.filter(e => { const s = sessions(e.id).filter(x => x.rm > 0); if (s.length < 4 || s[s.length - 1].w.start < Date.now() - 14 * 864e5) return false; const top = Math.max(...s.slice(-6, -2).map(x => x.rm)); return s.slice(-2).every(x => x.rm < top * .95); });
  if (tired.length > 1) out.push(['Signes de fatigue', `Tes charges baissent sur ${tired.length} exercices, dont ${tired[0].name}. Cette semaine, retire une série par exercice, dors plus et ne coupe pas davantage les calories.`]);
  if (db.workouts.length >= 3 && Date.now() - (db.settings.exported || 0) > 14 * 864e5) out.push(['Sauvegarde à faire', 'Exporte une copie de tes données dans Fichiers ou iCloud.', 'Exporter', 'export']);
  return out;
}
