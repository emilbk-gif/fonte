'use strict';
/* Fonte — carnet de musculation hors ligne. Réimplémentation clean-room à partir de seed.md. */
(() => {
// ───────────────────────── Utilitaires
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const LB = 0.45359237;
const plural = (n, w, p) => `${n} ${n > 1 ? (p || w + 's') : w}`;

const I = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11M12 13v4M8.5 20h7M10 17h4v3h-4z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  dumbbell: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/></svg>',
  plate: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>',
  ruler: '<svg viewBox="0 0 24 24"><path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
};

// ───────────────────────── Référentiels
const MUSCLES = { chest: 'Pectoraux', back: 'Dos', lats: 'Grand dorsal', traps: 'Trapèzes', lower_back: 'Lombaires', shoulders: 'Épaules', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Avant-bras', abs: 'Abdos', quads: 'Quadriceps', hamstrings: 'Ischios', glutes: 'Fessiers', calves: 'Mollets', cardio: 'Cardio', full_body: 'Corps entier' };
const EQUIP = { barbell: 'Barre', dumbbell: 'Haltères', kettlebell: 'Kettlebell', machine: 'Machine / poulie', plate: 'Disque', band: 'Élastique', suspension: 'Suspension', bodyweight: 'Poids du corps', cardio: 'Cardio', other: 'Autre' };
const TYPES = { weight_reps: 'Charge et répétitions', reps_only: 'Répétitions seules', weighted_bw: 'Poids du corps lesté', assisted_bw: 'Poids du corps assisté', duration: 'Durée', distance_duration: 'Distance et durée' };
const SET_TYPES = { normal: { l: 'Normale' }, warmup: { l: 'Échauffement', c: 'W', col: 'var(--warm)' }, failure: { l: 'Jusqu’à l’échec', c: 'F', col: 'var(--fail)' }, drop: { l: 'Dégressive', c: 'D', col: 'var(--drop)' } };
const SS_COLORS = ['#2f7bff', '#e0a100', '#b46cff', '#22c39a', '#ff6b9a'];
const REST_OPTS = [0, 5, 10, 15, 20, 30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 270, 300];
const PR_KEYS = { weight_reps: ['weight', 'e1rm', 'vol'], weighted_bw: ['weight', 'e1rm', 'vol'], assisted_bw: ['reps'], reps_only: ['reps'], duration: ['duration'], distance_duration: ['distance', 'duration'] };
const PR_LABEL = { weight: 'Charge max', e1rm: '1RM estimé', vol: 'Meilleure série (volume)', reps: 'Reps max', duration: 'Meilleure durée', distance: 'Distance max' };
const DEFAULT_SETTINGS = { unit: 'kg', defaultRest: 90, previousMode: 'any', rpe: false, warmupsInStats: false, keepAwake: true, timerSound: 'normal', plateCalc: true, smartSuperset: true, prAlerts: true };

// ───────────────────────── Stockage
const KEY = 'fonte.v1';
const baseExercises = () => window.BASE_EXERCISES.map((e, i) => ({ id: 'b' + i, name: e[0], muscle: e[1], equipment: e[2], type: e[3], secondary: e[4], custom: false }));
function normalize(s) {
  s = s && typeof s === 'object' ? s : {};
  for (const k of ['exercises', 'workouts', 'routines', 'folders', 'measurements']) if (!Array.isArray(s[k])) s[k] = [];
  s.settings = Object.assign({}, DEFAULT_SETTINGS, s.settings);
  const have = new Set(s.exercises.map(e => e.id));
  for (const e of baseExercises()) if (!have.has(e.id)) s.exercises.push(e);
  s.ui = Object.assign({ tab: 'workout', collapsed: {}, pmetric: 'duration', calOffset: 0 }, s.ui);
  if (s.active === undefined) s.active = null;
  s.version = 1;
  return s;
}
function load() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* données illisibles */ } return normalize(s); }
let S = load();
let saveT = null;
const prCache = new Map();
function save(now) {
  prCache.clear();
  clearTimeout(saveT);
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Enregistrement impossible', 'Le stockage de l’appareil est plein.'); } };
  if (now) w(); else saveT = setTimeout(w, 250);
}
addEventListener('pagehide', () => save(true));

const ex = id => S.exercises.find(e => e.id === id) || { id, name: 'Exercice supprimé', muscle: 'full_body', equipment: 'other', type: 'weight_reps', secondary: [] };

// ───────────────────────── Unités et formats
const unit = () => S.settings.unit;
const toU = kg => unit() === 'lbs' ? kg / LB : kg;
const fromU = v => unit() === 'lbs' ? v * LB : v;
const fmtNum = (x, d = 2) => x == null || isNaN(x) ? '' : String(+(+x).toFixed(d)).replace('.', ',');
const fmtW = kg => fmtNum(toU(kg), 1);
const fmtVol = kg => Math.round(toU(kg)).toLocaleString('fr-FR') + ' ' + unit();
const parseNum = v => { if (v == null) return null; v = String(v).trim().replace(',', '.'); if (v === '') return null; const n = parseFloat(v); return isNaN(n) ? null : n; };
const clock = sec => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };
const fmtDur = sec => { const m = Math.round(sec / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const fmtRest = v => v ? (v < 60 ? `${v} s` : clock(v)) : 'Off';
const shortDate = ts => new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const longDate = ts => new Date(ts).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const hhmm = ts => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function relDate(ts) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  if (ts >= d0.getTime()) return 'Aujourd’hui, ' + hhmm(ts);
  if (ts >= d0.getTime() - 864e5) return 'Hier, ' + hhmm(ts);
  return new Date(ts).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: new Date(ts).getFullYear() === d0.getFullYear() ? undefined : 'numeric' });
}
const toLocalInput = ts => { const d = new Date(ts); return new Date(ts - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const dayKey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
const ordinal = n => n === 1 ? '1re' : n + 'e';
function defaultName(ts) { const h = new Date(ts).getHours(); return h < 11 ? 'Séance du matin' : h < 17 ? 'Séance de l’après-midi' : 'Séance du soir'; }
function mColor(m) { const k = Object.keys(MUSCLES).indexOf(m); return `hsl(${(k * 47 + 200) % 360} 42% 36%)`; }
function initials(name) { return name.replace(/\(.*?\)/g, '').split(/\s+/).filter(w => w.length > 2 || /^[A-Z0-9]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || name[0].toUpperCase(); }
const avatar = e => `<div class="avatar" style="background:${mColor(e.muscle)}">${esc(initials(e.name))}</div>`;

// ───────────────────────── Colonnes selon le type d'exercice
function cols(type) {
  const u = unit();
  switch (type) {
    case 'reps_only': return [null, { f: 'reps', h: 'Reps' }];
    case 'weighted_bw': return [{ f: 'weight', h: '+' + u }, { f: 'reps', h: 'Reps' }];
    case 'assisted_bw': return [{ f: 'weight', h: '−' + u }, { f: 'reps', h: 'Reps' }];
    case 'duration': return [null, { f: 'duration', h: 'Sec' }];
    case 'distance_duration': return [{ f: 'distance', h: 'Km' }, { f: 'duration', h: 'Min' }];
    default: return [{ f: 'weight', h: u }, { f: 'reps', h: 'Reps' }];
  }
}
function getDisp(s, f, type) {
  const v = s[f];
  if (v == null) return '';
  if (f === 'weight') return fmtW(v);
  if (f === 'duration' && type === 'distance_duration') return fmtNum(v / 60, 1);
  return fmtNum(v);
}
function setVal(s, f, type, raw) {
  let n = parseNum(raw);
  if (n != null) {
    n = Math.abs(n);
    if (f === 'weight') n = fromU(n);
    else if (f === 'duration' && type === 'distance_duration') n = Math.round(n * 60);
    else if (f === 'reps' || f === 'duration') n = Math.round(n);
  }
  s[f] = n;
}
function fmtSet(s, type) {
  const u = unit(), w = s.weight ? fmtW(s.weight) + ' ' + u : '', r = s.reps ?? (s.repMin ? `${s.repMin}-${s.repMax}` : '–');
  switch (type) {
    case 'reps_only': return `${r} reps`;
    case 'weighted_bw': return s.weight ? `+${w} × ${r}` : `${r} reps`;
    case 'assisted_bw': return s.weight ? `−${w} × ${r}` : `${r} reps`;
    case 'duration': return clock(s.duration || 0);
    case 'distance_duration': return `${fmtNum(s.distance || 0)} km · ${clock(s.duration || 0)}`;
    default: return `${w || '0 ' + u} × ${r}`;
  }
}
function newSet(last) {
  return { id: uid(), type: last && last.type === 'drop' ? 'drop' : 'normal', weight: last?.weight ?? null, reps: last?.reps ?? null, repMin: last?.repMin ?? null, repMax: last?.repMax ?? null, duration: last?.duration ?? null, distance: last?.distance ?? null, rpe: null, done: false };
}

// ───────────────────────── Statistiques et records
const e1rm = (w, r) => !w || !r ? 0 : r === 1 ? w : w * (1 + r / 30);
const countsSet = s => s.done && (S.settings.warmupsInStats || s.type !== 'warmup');
const setVol = (s, type) => (type === 'weight_reps' || type === 'weighted_bw') ? (s.weight || 0) * (s.reps || 0) : 0;
function woStats(w) {
  let vol = 0, sets = 0, reps = 0;
  for (const we of w.exercises) { const t = ex(we.exerciseId).type; for (const s of we.sets) { if (!countsSet(s)) continue; sets++; reps += s.reps || 0; vol += setVol(s, t); } }
  return { vol, sets, reps };
}
const metrics = s => ({ weight: s.weight || 0, e1rm: e1rm(s.weight || 0, s.reps || 0), vol: (s.weight || 0) * (s.reps || 0), reps: s.reps || 0, duration: s.duration || 0, distance: s.distance || 0 });
function historyBests(exId, before, excludeId) {
  const b = { weight: 0, e1rm: 0, vol: 0, reps: 0, duration: 0, distance: 0, n: 0 };
  for (const w of S.workouts) {
    if (w.id === excludeId || w.start >= before) continue;
    for (const we of w.exercises) {
      if (we.exerciseId !== exId) continue;
      let any = false;
      for (const s of we.sets) { if (!s.done || s.type === 'warmup') continue; any = true; const m = metrics(s); for (const k in m) b[k] = Math.max(b[k], m[k]); }
      if (any) b.n++;
    }
  }
  return b;
}
// Renvoie { setId: [clés de record] } ; aucun record la toute première fois qu'un exercice est fait.
function computePRs(w) {
  if (w.id && prCache.has(w.id) && w !== S.active) return prCache.get(w.id);
  const res = {}, bests = {};
  for (const we of w.exercises) {
    const keys = PR_KEYS[ex(we.exerciseId).type] || [];
    const b = bests[we.exerciseId] || (bests[we.exerciseId] = historyBests(we.exerciseId, w.start, w.id));
    if (!b.n) continue;
    for (const s of we.sets) {
      if (!s.done || s.type === 'warmup') continue;
      const m = metrics(s), hit = keys.filter(k => m[k] > b[k] + 1e-9);
      if (hit.length) res[s.id] = hit;
      for (const k of keys) b[k] = Math.max(b[k], m[k]);
    }
  }
  if (w !== S.active) prCache.set(w.id, res);
  return res;
}
function prValue(k, s, type) {
  const m = metrics(s), u = unit();
  if (k === 'weight') return `${fmtW(m.weight)} ${u}`;
  if (k === 'e1rm') return `${fmtW(m.e1rm)} ${u}`;
  if (k === 'vol') return `${fmtVol(m.vol)} (${fmtSet(s, type)})`;
  if (k === 'reps') return `${m.reps} reps`;
  if (k === 'duration') return clock(m.duration);
  return `${fmtNum(m.distance)} km`;
}
function lastSession(exId, routineId, excludeId) {
  const byRoutine = S.settings.previousMode === 'routine' && routineId;
  let best = null;
  for (const w of S.workouts) {
    if (w.id === excludeId || (byRoutine && w.routineId !== routineId)) continue;
    if (best && w.start <= best.w.start) continue;
    const we = w.exercises.find(e => e.exerciseId === exId);
    if (we) best = { w, we };
  }
  return best ? best.we.sets.filter(s => s.done) : [];
}
const sortedDesc = () => [...S.workouts].sort((a, b) => b.start - a.start);
function weekStart(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
function addWeeks(ts, n) { const d = new Date(ts); d.setDate(d.getDate() + 7 * n); return d.getTime(); }
function weekStreak() {
  const weeks = new Set(S.workouts.map(w => weekStart(w.start)));
  let k = weekStart(Date.now()), n = 0;
  if (!weeks.has(k)) k = addWeeks(k, -1);
  while (weeks.has(k)) { n++; k = addWeeks(k, -1); }
  return n;
}

// ───────────────────────── Son, écran allumé
let actx = null;
function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } }
const VOL = { off: 0, low: 0.12, normal: 0.35, high: 0.8 };
function tone(freq, t0, dur, vol) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function beep() { const v = VOL[S.settings.timerSound]; if (!v || !actx) return; const t = actx.currentTime; [0, 0.22, 0.44].forEach((d, k) => tone(k === 2 ? 1320 : 880, t + d, 0.18, v)); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
function clickSound() { const v = VOL[S.settings.timerSound]; if (v && actx) tone(660, actx.currentTime, 0.07, v * 0.5); }
let wakeLock = null;
async function syncWake() {
  const want = !!(S.active && S.settings.keepAwake && !document.hidden);
  try {
    if (want && !wakeLock && navigator.wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!want && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); syncWake(); tick(); });

// ───────────────────────── Toast et feuilles modales
let toastT = null;
function toast(t, s = '', ms = 2600, trophy = false) {
  const el = $('#toast');
  el.innerHTML = `${trophy ? I.trophy : ''}<div><div class="t">${esc(t)}</div>${s ? `<div class="s">${esc(s)}</div>` : ''}</div>`;
  el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms);
  el.onclick = () => { el.hidden = true; };
}
let sheetClose = null;
function sheet({ title, options = [], html = '', bind }) {
  if (sheetClose) sheetClose(null);
  return new Promise(res => {
    const el = $('#sheet'), bd = $('#sheet-backdrop');
    el.innerHTML = `<div class="grab"></div>${title ? `<h3>${esc(title)}</h3>` : ''}<div class="sh-body">${html}</div>` +
      options.map((o, k) => `<button class="opt${o.danger ? ' danger' : ''}" data-k="${k}">${o.ic != null ? `<span class="ic" style="${o.color ? 'color:' + o.color : ''}">${o.ic}</span>` : ''}<span>${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`).join('');
    el.hidden = bd.hidden = false;
    const close = v => { if (sheetClose !== close) return; sheetClose = null; el.hidden = bd.hidden = true; el.onclick = bd.onclick = null; el.innerHTML = ''; res(v); };
    sheetClose = close;
    bd.onclick = () => close(null);
    el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) close(options[+b.dataset.k].value); };
    if (bind) bind($('.sh-body', el), close);
  });
}
const confirmSheet = (title, label, sub) => sheet({ title, options: [{ value: true, label, danger: true, sub }, { value: false, label: 'Annuler' }] });
function promptSheet(title, value = '', ok = 'Valider') {
  return sheet({
    title, html: `<label class="field"><input class="input" value="${esc(value)}" maxlength="60"></label><div class="sh-actions"><button class="btn primary" data-ok>${esc(ok)}</button></div>`,
    bind: (b, close) => { const i = $('input', b); setTimeout(() => i.focus(), 50); const go = () => { const v = i.value.trim(); if (v) close(v); }; $('[data-ok]', b).onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; },
  });
}
function pickRest(cur) {
  return sheet({
    title: 'Minuteur de repos', html: `<div class="wheel">${REST_OPTS.map(v => `<button data-v="${v}" class="${v === cur ? 'on' : ''}">${fmtRest(v)}</button>`).join('')}</div>`,
    bind: (b, close) => { b.onclick = e => { const x = e.target.closest('[data-v]'); if (x) close(+x.dataset.v); }; },
  });
}
function pickRpe(cur) {
  const vals = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];
  return sheet({
    title: 'Effort perçu (RPE)', html: `<div class="wheel">${vals.map(v => `<button data-v="${v}" class="${v === cur ? 'on' : ''}">${fmtNum(v)}</button>`).join('')}<button data-v="-1">Aucun</button></div><p class="small muted pad">10 = effort maximal, 8 = encore 2 reps en réserve.</p>`,
    bind: (b, close) => { b.onclick = e => { const x = e.target.closest('[data-v]'); if (x) close(+x.dataset.v); }; },
  });
}

// ───────────────────────── Calculateur de disques
const PLATE_COL = { 25: '#d23b3b', 20: '#2f6fd6', 15: '#d9b21f', 10: '#2f9e57', 5: '#e8e8e8', 2.5: '#555', 1.25: '#999', 45: '#d23b3b', 35: '#d9b21f', 2.51: '#555' };
function openPlates(initKg) {
  const lbs = unit() === 'lbs';
  const bars = lbs ? [['Olympique', 45], ['EZ', 25], ['Courte', 15]] : [['Olympique', 20], ['EZ', 10], ['Courte', 7.5]];
  const plates = lbs ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25];
  let bar = bars[0][1];
  const total0 = initKg ? +toU(initKg).toFixed(2) : bar;
  sheet({
    title: 'Calculateur de disques',
    html: `<div class="seg" data-bars>${bars.map(([l, v], k) => `<button data-b="${v}" class="${k ? '' : 'on'}">${l} ${fmtNum(v)}</button>`).join('')}</div>
      <label class="field"><span>Charge totale (${unit()})</span><input class="input" inputmode="decimal" value="${fmtNum(total0)}"></label><div data-out></div>`,
    bind: b => {
      const inp = $('input', b), out = $('[data-out]', b);
      const draw = () => {
        const total = parseNum(inp.value) || 0;
        let side = (total - bar) / 2; const res = [];
        if (side < 0) { out.innerHTML = `<p class="empty small">La charge est inférieure au poids de la barre (${fmtNum(bar)} ${unit()}).</p>`; return; }
        for (const p of plates) while (side >= p - 1e-9) { res.push(p); side -= p; }
        const h = p => 40 + 70 * p / plates[0];
        const pl = arr => arr.map(p => `<div class="plate" style="height:${h(p)}px;background:${PLATE_COL[p] || '#777'}"></div>`).join('');
        out.innerHTML = `<div class="bar-viz">${pl([...res].reverse()).replace(/margin-left/g, 'margin-right')}<div class="shaft"></div>${pl(res)}</div>
          <p class="small muted" style="text-align:center;margin:0 16px 8px">Par côté :</p>
          <div class="plate-list">${res.length ? res.map(p => `<span>${fmtNum(p)}</span>`).join('') : '<span>Barre seule</span>'}</div>
          ${side > 1e-6 ? `<p class="small muted" style="text-align:center">Reste ${fmtNum(side * 2)} ${unit()} impossible à charger.</p>` : ''}`;
      };
      inp.oninput = draw;
      $('[data-bars]', b).onclick = e => { const x = e.target.closest('[data-b]'); if (!x) return; bar = +x.dataset.b; $$('[data-b]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); };
      draw();
    },
  });
}

// ───────────────────────── Pages empilées
const stack = [];
function pushPage(o) {
  const el = document.createElement('div');
  el.className = 'page' + (o.modal ? ' modal' : '');
  const p = Object.assign({ el, acts: {}, left: 'back' }, o);
  p.refresh = () => {
    const body = $('.body', el), st = body ? body.scrollTop : 0;
    const title = typeof p.title === 'function' ? p.title() : p.title;
    const right = typeof p.right === 'function' ? p.right() : p.right;
    const left = p.left === 'back' ? `<button class="icon-btn" data-act="pop" aria-label="Retour">${I.back}</button>` : `<button class="link" data-act="pop">${p.left === 'cancel' ? 'Annuler' : 'Fermer'}</button>`;
    el.innerHTML = `<div class="top"><div class="side">${left}</div><h2>${esc(title)}</h2><div class="side r">${right ? (right.icon ? `<button class="icon-btn" data-act="${right.act}">${right.icon}</button>` : `<button class="link" data-act="${right.act}">${esc(right.label)}</button>`) : ''}</div></div><div class="body"></div>`;
    p.render($('.body', el), p);
    $('.body', el).scrollTop = st;
  };
  if (!p.acts.pop) p.acts.pop = () => popPage();
  delegate(el, () => p.acts, () => p.editor);
  $('#pages').appendChild(el);
  stack.push(p);
  p.refresh();
  return p;
}
function popPage(noRefresh) {
  const p = stack.pop();
  if (p) { p.el.remove(); p.onClose && p.onClose(); }
  if (noRefresh) return;
  const t = stack[stack.length - 1];
  if (t) t.refresh(); else renderView();
  if (S.active && !S.active.minimized) renderWorkout();
}
function closeAllPages() { while (stack.length) { const p = stack.pop(); p.el.remove(); p.onClose && p.onClose(); } }

// ───────────────────────── Délégation d'événements
let lastWeight = null;
function delegate(el, getActs, getCtx) {
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || !el.contains(b)) return;
    const act = b.dataset.act, acts = getActs && getActs();
    if (acts && acts[act]) { acts[act](b, e); return; }
    const ctx = getCtx && getCtx();
    if (ctx) editorAction(ctx, act, +b.dataset.ex, +b.dataset.set, b);
  });
  el.addEventListener('input', e => {
    const ctx = getCtx && getCtx();
    if (ctx) editorInput(ctx, e.target);
    const acts = getActs && getActs();
    if (acts && acts.$input) acts.$input(e.target, e);
  });
  el.addEventListener('change', e => { const acts = getActs && getActs(); if (acts && acts.$change) acts.$change(e.target, e); });
  el.addEventListener('focusin', e => {
    const t = e.target, ctx = getCtx && getCtx();
    if (!ctx || !t.dataset || t.dataset.f !== 'weight') return;
    const we = ctx.obj.exercises[+t.dataset.ex], s = we && we.sets[+t.dataset.set];
    if (s) lastWeight = { we: we.id, set: s.id };
  });
  swipe(el);
}
function swipe(el) {
  let row = null, x0 = 0, y0 = 0, dx = 0, mode = null;
  el.addEventListener('touchstart', e => {
    const r = e.target.closest('.set');
    $$('.set.open', el).forEach(o => { if (o !== r) { o.classList.remove('open'); o.style.transform = ''; } });
    if (!r || !r.parentElement.classList.contains('set-wrap') || e.target.matches('input')) return;
    row = r; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = null;
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!row) return;
    const t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
    if (!mode) { if (Math.abs(ddx) > 8 && Math.abs(ddx) > Math.abs(ddy)) mode = 'h'; else if (Math.abs(ddy) > 8) mode = 'v'; }
    if (mode !== 'h') return;
    dx = Math.min(0, Math.max(-130, (row.classList.contains('open') ? -88 : 0) + ddx));
    row.style.transition = 'none'; row.style.transform = `translateX(${dx}px)`;
  }, { passive: true });
  el.addEventListener('touchend', () => {
    if (!row) return;
    if (mode === 'h') { row.style.transition = ''; const open = dx < -44; row.classList.toggle('open', open); row.style.transform = open ? 'translateX(-88px)' : ''; }
    row = null;
  });
}
function autosize(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

// ───────────────────────── Éditeur d'exercices (séance, routine, séance passée)
// ctx = { mode: 'live' | 'template' | 'past', obj: { exercises }, changed(rerender) }
function ssInfo(exs) {
  const info = {}; let n = 0;
  for (const we of exs) if (we.supersetId && !info[we.supersetId]) { info[we.supersetId] = { letter: String.fromCharCode(65 + n), color: SS_COLORS[n % SS_COLORS.length] }; n++; }
  return info;
}
function editorHTML(ctx) {
  const exs = ctx.obj.exercises, info = ssInfo(exs), live = ctx.mode === 'live';
  const routineId = ctx.obj.routineId;
  return exs.map((we, i) => {
    const e = ex(we.exerciseId), c = cols(e.type), ss = we.supersetId ? info[we.supersetId] : null;
    const prev = live ? lastSession(we.exerciseId, routineId, ctx.obj.id) : [];
    const rpe = live && S.settings.rpe;
    let n = 0;
    const rows = we.sets.map((s, j) => {
      const lab = s.type === 'warmup' ? 'W' : (n++, SET_TYPES[s.type].c || n);
      const ph = col => {
        if (!live) return '–';
        if (prev[j] && prev[j][col.f] != null) return getDisp(prev[j], col.f, e.type);
        if (col.f === 'reps' && s.repMin) return `${s.repMin}-${s.repMax}`;
        return '';
      };
      const inp = col => {
        if (!col) return '<span></span>';
        const tplReps = ctx.mode === 'template' && col.f === 'reps';
        const val = tplReps && s.repMin ? `${s.repMin}-${s.repMax}` : getDisp(s, col.f, e.type);
        return `<input data-f="${col.f}" data-ex="${i}" data-set="${j}" ${tplReps ? 'inputmode="text" autocomplete="off"' : 'inputmode="decimal"'} enterkeyhint="done" value="${esc(val)}" placeholder="${esc(ph(col))}" aria-label="${col.h}">`;
      };
      const snBtn = `<button class="sn ${s.type}" data-act="set-type" data-ex="${i}" data-set="${j}">${lab}</button>`;
      if (!live) return `<div class="set">${snBtn}${inp(c[0])}${inp(c[1])}<button class="x" data-act="del-set" data-ex="${i}" data-set="${j}" aria-label="Supprimer la série">${I.x}</button></div>`;
      return `<div class="set-wrap"><button class="set-del" data-act="del-set" data-ex="${i}" data-set="${j}">Supprimer</button>
        <div class="set${s.done ? ' done' : ''}">${s.pr ? '<i class="pr-badge"></i>' : ''}${snBtn}
        <button class="prev" data-act="prev" data-ex="${i}" data-set="${j}">${prev[j] ? esc(fmtSet(prev[j], e.type)) : '–'}</button>
        ${inp(c[0])}${inp(c[1])}${rpe ? `<input readonly data-act="rpe" data-ex="${i}" data-set="${j}" value="${s.rpe ? fmtNum(s.rpe) : ''}" placeholder="–">` : ''}
        <button class="ck" data-act="check" data-ex="${i}" data-set="${j}" aria-label="Valider la série">${I.check}</button></div></div>`;
    }).join('');
    const head = live
      ? `<div class="sets-h"><div>Série</div><div>Précédent</div><div>${c[0] ? c[0].h : ''}</div><div>${c[1].h}</div>${rpe ? '<div>RPE</div>' : ''}<div style="text-align:center">${I.check.replace('<svg', '<svg style="width:16px;height:16px"')}</div></div>`
      : `<div class="sets-h"><div>Série</div><div style="text-align:center">${c[0] ? c[0].h : ''}</div><div style="text-align:center">${c[1].h}</div><div></div></div>`;
    const tools = ctx.mode === 'past' ? '' : `<div style="display:flex;flex-wrap:wrap"><button class="rest-btn" data-act="rest" data-ex="${i}">${I.timer} Repos : ${fmtRest(we.rest)}</button>${live && e.equipment === 'barbell' && S.settings.plateCalc ? `<button class="rest-btn" data-act="plates" data-ex="${i}">${I.plate} Disques</button>` : ''}</div>`;
    return `<div class="ex${ss ? ' ss' : ''}" data-exid="${we.id}" style="${ss ? '--ssc:' + ss.color : ''}">
      <div class="ex-head">${avatar(e)}<button class="name" data-act="ex-open" data-ex="${i}">${esc(e.name)}</button><button class="icon-btn" data-act="ex-menu" data-ex="${i}" aria-label="Options">${I.more}</button></div>
      ${ss ? `<div class="ss-tag">Superset ${ss.letter}</div>` : ''}
      <textarea class="ex-notes" rows="1" placeholder="Ajouter une note…" data-act="notes" data-ex="${i}">${esc(we.notes || '')}</textarea>
      ${tools}
      <div class="sets${rpe ? ' rpe' : ''}${live ? '' : ' tpl'}">${head}${rows}</div>
      <button class="add-set" data-act="add-set" data-ex="${i}">+ Ajouter une série</button></div>`;
  }).join('');
}
function editorInput(ctx, t) {
  const i = +t.dataset.ex, we = ctx.obj.exercises[i];
  if (!we) return;
  if (t.dataset.act === 'notes') { we.notes = t.value; autosize(t); ctx.changed(false); return; }
  const f = t.dataset.f; if (!f) return;
  const s = we.sets[+t.dataset.set]; if (!s) return;
  const type = ex(we.exerciseId).type;
  if (ctx.mode === 'template' && f === 'reps') {
    const m = t.value.match(/^\s*(\d+)\s*[-–]\s*(\d+)\s*$/);
    if (m) { s.repMin = Math.min(+m[1], +m[2]); s.repMax = Math.max(+m[1], +m[2]); s.reps = null; }
    else { s.repMin = s.repMax = null; setVal(s, f, type, t.value); }
  } else setVal(s, f, type, t.value);
  ctx.changed(false);
}
function editorAction(ctx, act, i, j) {
  const o = ctx.obj, we = o.exercises[i];
  if (!we) return;
  switch (act) {
    case 'ex-open': openExercise(we.exerciseId); break;
    case 'ex-menu': exMenu(ctx, i); break;
    case 'rest': pickRest(we.rest).then(v => { if (v == null) return; we.rest = v; ctx.changed(true); }); break;
    case 'plates': {
      let kg = null;
      if (lastWeight && lastWeight.we === we.id) { const s = we.sets.find(x => x.id === lastWeight.set); kg = s && (s.weight ?? null); }
      if (kg == null) { const s = [...we.sets].reverse().find(x => x.weight); kg = s ? s.weight : null; }
      openPlates(kg); break;
    }
    case 'add-set': { const s = newSet(we.sets[we.sets.length - 1]); if (ctx.mode === 'past') s.done = true; we.sets.push(s); ctx.changed(true); break; }
    case 'set-type': setTypeMenu(ctx, i, j); break;
    case 'check': toggleSet(ctx, i, j); break;
    case 'prev': {
      const p = lastSession(we.exerciseId, o.routineId, o.id)[j], s = we.sets[j];
      if (!p || !s) return;
      for (const k of ['weight', 'reps', 'duration', 'distance']) s[k] = p[k] ?? null;
      ctx.changed(true); break;
    }
    case 'rpe': pickRpe(we.sets[j].rpe).then(v => { if (v == null) return; we.sets[j].rpe = v < 0 ? null : v; ctx.changed(true); }); break;
    case 'del-set': we.sets.splice(j, 1); ctx.changed(true); break;
  }
}
async function setTypeMenu(ctx, i, j) {
  const v = await sheet({
    title: 'Type de série',
    options: [
      { value: 'normal', ic: '1', label: 'Normale' },
      { value: 'warmup', ic: 'W', color: SET_TYPES.warmup.col, label: 'Échauffement', sub: 'Exclue des records (et des stats selon réglage)' },
      { value: 'failure', ic: 'F', color: SET_TYPES.failure.col, label: 'Jusqu’à l’échec', sub: 'Notez la dernière répétition réussie' },
      { value: 'drop', ic: 'D', color: SET_TYPES.drop.col, label: 'Dégressive', sub: 'Pas de repos avant cette série' },
      { value: 'del', ic: '×', label: 'Supprimer la série', danger: true },
    ],
  });
  if (!v) return;
  const we = ctx.obj.exercises[i]; if (!we || !we.sets[j]) return;
  if (v === 'del') we.sets.splice(j, 1); else we.sets[j].type = v;
  ctx.changed(true);
}
function cleanSupersets(o) {
  const n = {}; o.exercises.forEach(x => { if (x.supersetId) n[x.supersetId] = (n[x.supersetId] || 0) + 1; });
  o.exercises.forEach(x => { if (x.supersetId && n[x.supersetId] < 2) x.supersetId = null; });
}
function makeSuperset(o, i, k) {
  const a = o.exercises[i], b = o.exercises[k];
  const id = a.supersetId || b.supersetId || uid();
  const old = [a.supersetId, b.supersetId].filter(x => x && x !== id);
  o.exercises.forEach(x => { if (old.includes(x.supersetId)) x.supersetId = id; });
  a.supersetId = b.supersetId = id;
  const first = o.exercises.findIndex(x => x.supersetId === id);
  const members = o.exercises.filter(x => x.supersetId === id);
  const others = o.exercises.filter(x => x.supersetId !== id);
  const ins = o.exercises.slice(0, first).filter(x => x.supersetId !== id).length;
  others.splice(ins, 0, ...members);
  o.exercises.splice(0, o.exercises.length, ...others);
}
function addWarmups(ctx, we) {
  const first = we.sets.find(s => s.type !== 'warmup');
  let w = first && first.weight;
  if (!w && ctx.mode === 'live') { const p = lastSession(we.exerciseId, ctx.obj.routineId, ctx.obj.id).find(s => s.type !== 'warmup'); w = p && p.weight; }
  if (!w) { toast('Charge requise', 'Saisissez la charge de la première série de travail.'); return; }
  const step = unit() === 'lbs' ? 5 : 2.5;
  const ws = [[0.4, 10], [0.6, 5], [0.8, 3]].map(([p, r]) => Object.assign(newSet(), { type: 'warmup', weight: fromU(Math.max(0, Math.round(toU(w) * p / step) * step)), reps: r, done: ctx.mode === 'past' }));
  we.sets.unshift(...ws);
  ctx.changed(true);
}
async function exMenu(ctx, i) {
  const o = ctx.obj, we = o.exercises[i], e = ex(we.exerciseId);
  const opts = [{ value: 'replace', label: 'Remplacer l’exercice' }, we.supersetId ? { value: 'unss', label: 'Retirer du superset' } : { value: 'ss', label: 'Ajouter à un superset' }];
  if (ctx.mode !== 'past' && (e.type === 'weight_reps' || e.type === 'weighted_bw')) opts.push({ value: 'warm', label: 'Ajouter des séries d’échauffement', sub: '40 %, 60 % et 80 % de la première série' });
  if (i > 0) opts.push({ value: 'up', label: 'Monter' });
  if (i < o.exercises.length - 1) opts.push({ value: 'down', label: 'Descendre' });
  opts.push({ value: 'rm', label: 'Retirer l’exercice', danger: true });
  const v = await sheet({ title: e.name, options: opts });
  switch (v) {
    case 'replace': {
      const ids = await pickExercises({ single: true });
      if (!ids || !ids.length) return;
      we.exerciseId = ids[0];
      we.sets.forEach(s => { s.weight = s.reps = s.duration = s.distance = s.repMin = s.repMax = null; s.done = ctx.mode === 'past'; s.pr = null; });
      ctx.changed(true); break;
    }
    case 'ss': {
      const others = o.exercises.map((x, k) => ({ x, k })).filter(({ k }) => k !== i);
      if (!others.length) { toast('Ajoutez d’abord un autre exercice'); return; }
      const k = await sheet({ title: 'Superset avec…', options: others.map(({ x, k }) => ({ value: k, label: ex(x.exerciseId).name })) });
      if (k == null) return;
      makeSuperset(o, i, k); ctx.changed(true); break;
    }
    case 'unss': we.supersetId = null; cleanSupersets(o); ctx.changed(true); break;
    case 'warm': addWarmups(ctx, we); break;
    case 'up': case 'down': { const k = v === 'up' ? i - 1 : i + 1; [o.exercises[i], o.exercises[k]] = [o.exercises[k], o.exercises[i]]; ctx.changed(true); break; }
    case 'rm': o.exercises.splice(i, 1); cleanSupersets(o); ctx.changed(true); break;
  }
}
function toggleSet(ctx, i, j) {
  const o = ctx.obj, we = o.exercises[i], s = we && we.sets[j];
  if (!s) return;
  unlockAudio();
  if (s.done) { s.done = false; s.pr = null; ctx.changed(true); return; }
  const e = ex(we.exerciseId), c = cols(e.type).filter(Boolean);
  const prev = lastSession(we.exerciseId, o.routineId, o.id)[j];
  for (const col of c) {
    if (s[col.f] != null) continue;
    if (prev && prev[col.f] != null) s[col.f] = prev[col.f];
    else if (col.f === 'reps' && s.repMin) s.reps = s.repMin;
  }
  const need = c.filter(col => col.f === 'reps' || col.f === 'duration');
  if (need.some(col => s[col.f] == null)) { toast('Valeur manquante', `Saisissez ${need.map(x => x.h.toLowerCase()).join(' et ')} avant de valider.`); ctx.changed(true); return; }
  s.done = true;
  const prs = computePRs(o)[s.id];
  s.pr = prs ? prs.slice() : null;
  if (prs && S.settings.prAlerts) toast('Nouveau record !', `${e.name} — ${prs.map(k => PR_LABEL[k]).join(', ')}`, 3500, true);
  else clickSound();
  const next = we.sets[j + 1];
  let restOk = we.rest > 0 && !(next && next.type === 'drop');
  let scrollTo = null;
  if (we.supersetId) {
    const group = o.exercises.filter(x => x.supersetId === we.supersetId);
    const pos = group.indexOf(we);
    if (pos < group.length - 1) { restOk = false; if (S.settings.smartSuperset) scrollTo = group[pos + 1].id; }
    else if (S.settings.smartSuperset && next) scrollTo = group[0].id;
  }
  if (restOk) startRest(we.rest);
  ctx.changed(true);
  if (scrollTo) { const t = $(`[data-exid="${scrollTo}"]`, $('#workout')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}

// ───────────────────────── Sélecteur et bibliothèque d'exercices
function recentExerciseIds() {
  const seen = []; for (const w of sortedDesc()) for (const we of w.exercises) if (!seen.includes(we.exerciseId)) { seen.push(we.exerciseId); if (seen.length >= 8) return seen; }
  return seen;
}
function exFilterUI(f) {
  return `<div class="search">${I.search}<input type="search" data-q placeholder="Rechercher un exercice" value="${esc(f.q)}" autocomplete="off"></div>
    <div class="chips" data-chips="muscle"><button class="chip${f.muscle ? '' : ' on'}" data-act="f-muscle" data-v="">Tous les muscles</button>${Object.entries(MUSCLES).map(([k, l]) => `<button class="chip${f.muscle === k ? ' on' : ''}" data-act="f-muscle" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="chips" data-chips="equip"><button class="chip${f.equip ? '' : ' on'}" data-act="f-equip" data-v="">Tout l’équipement</button>${Object.entries(EQUIP).map(([k, l]) => `<button class="chip${f.equip === k ? ' on' : ''}" data-act="f-equip" data-v="${k}">${l}</button>`).join('')}</div>`;
}
function exListHTML(f, sel) {
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const q = norm(f.q.trim());
  const match = e => (!q || norm(e.name).includes(q)) && (!f.muscle || e.muscle === f.muscle || (e.secondary || []).includes(f.muscle)) && (!f.equip || e.equipment === f.equip);
  const row = e => `<button class="li" data-act="pick" data-id="${e.id}">${avatar(e)}<div class="grow"><div class="t">${esc(e.name)}</div><div class="s">${MUSCLES[e.muscle] || ''} · ${EQUIP[e.equipment] || ''}${e.custom ? ' · perso' : ''}</div></div>${sel ? `<span class="sel-dot${sel.includes(e.id) ? ' on' : ''}">${sel.includes(e.id) ? I.check : ''}</span>` : I.chev}</button>`;
  const all = S.exercises.filter(match).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  if (!all.length) return `<div class="empty">Aucun exercice trouvé.<br><span class="small">Créez un exercice personnalisé avec « Créer ».</span></div>`;
  let h = '';
  if (!q && !f.muscle && !f.equip) {
    const rec = recentExerciseIds().map(id => S.exercises.find(e => e.id === id)).filter(Boolean);
    if (rec.length) h += `<div class="section-t">Récents</div><div class="list">${rec.map(row).join('')}</div>`;
    h += `<div class="section-t">Tous les exercices</div>`;
  }
  return h + `<div class="list">${all.map(row).join('')}</div>`;
}
function filterActs(f, upd) {
  return {
    'f-muscle': b => { f.muscle = b.dataset.v; upd(); },
    'f-equip': b => { f.equip = b.dataset.v; upd(); },
    $input: t => { if (t.matches('[data-q]')) { f.q = t.value; upd(); } },
  };
}
function updFilters(el, f) {
  $$('[data-act="f-muscle"]', el).forEach(b => b.classList.toggle('on', b.dataset.v === f.muscle));
  $$('[data-act="f-equip"]', el).forEach(b => b.classList.toggle('on', b.dataset.v === f.equip));
}
function pickExercises({ single = false } = {}) {
  return new Promise(res => {
    const sel = [], f = { q: '', muscle: '', equip: '' };
    let done = false, root = null;
    const finish = v => { done = true; popPage(); res(v); };
    const upd = () => { updFilters(root, f); $('[data-list]', root).innerHTML = exListHTML(f, single ? null : sel); const ft = $('.picker-foot', root); if (ft) { ft.hidden = !sel.length; $('button', ft).textContent = sel.length > 1 ? `Ajouter ${sel.length} exercices` : 'Ajouter 1 exercice'; } };
    const p = pushPage({
      modal: true, left: 'cancel', title: single ? 'Remplacer l’exercice' : 'Ajouter des exercices', right: { label: 'Créer', act: 'create' },
      render: body => { root = body; body.innerHTML = exFilterUI(f) + `<div data-list></div>${single ? '' : '<div class="picker-foot" hidden><button class="btn primary" data-act="add"></button></div>'}`; upd(); },
      acts: Object.assign(filterActs(f, () => upd()), {
        pick: b => { const id = b.dataset.id; if (single) return finish([id]); const k = sel.indexOf(id); if (k < 0) sel.push(id); else sel.splice(k, 1); upd(); },
        add: () => finish(sel.slice()),
        create: () => openExerciseForm(null, id => { if (single) finish([id]); else { sel.push(id); upd(); } }),
      }),
    });
    p.onClose = () => { if (!done) res(null); };
  });
}
function openLibrary() {
  const f = { q: '', muscle: '', equip: '' };
  let root = null;
  const upd = () => { updFilters(root, f); $('[data-list]', root).innerHTML = exListHTML(f, null); };
  pushPage({
    title: 'Exercices', right: { label: 'Créer', act: 'create' },
    render: body => { root = body; body.innerHTML = exFilterUI(f) + '<div data-list></div>'; upd(); },
    acts: Object.assign(filterActs(f, upd), { pick: b => openExercise(b.dataset.id), create: () => openExerciseForm(null) }),
  });
}
function openExerciseForm(id, onCreated) {
  const orig = id ? S.exercises.find(e => e.id === id) : null;
  const d = orig ? clone(orig) : { id: 'c' + uid(), name: '', muscle: 'chest', equipment: 'barbell', type: 'weight_reps', secondary: [], custom: true };
  const opt = (obj, v) => Object.entries(obj).map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join('');
  const p = pushPage({
    modal: true, left: 'cancel', title: orig ? 'Modifier l’exercice' : 'Nouvel exercice', right: { label: 'Enregistrer', act: 'save' },
    render: body => {
      body.innerHTML = `<div style="height:8px"></div>
        <label class="field"><span>Nom</span><input data-k="name" value="${esc(d.name)}" maxlength="60" placeholder="ex. Développé couché prise large"></label>
        <label class="field"><span>Type</span><select data-k="type">${opt(TYPES, d.type)}</select></label>
        <label class="field"><span>Équipement</span><select data-k="equipment">${opt(EQUIP, d.equipment)}</select></label>
        <label class="field"><span>Muscle principal</span><select data-k="muscle">${opt(MUSCLES, d.muscle)}</select></label>
        <div class="section-t">Muscles secondaires</div>
        <div class="chips" style="flex-wrap:wrap">${Object.entries(MUSCLES).map(([k, l]) => `<button class="chip${d.secondary.includes(k) ? ' on' : ''}" data-act="sec" data-v="${k}">${l}</button>`).join('')}</div>
        ${orig ? '<div class="pad" style="margin-top:20px"><button class="btn danger" data-act="del">Supprimer l’exercice</button></div>' : ''}`;
    },
    acts: {
      $input: t => { if (t.dataset.k) d[t.dataset.k] = t.value; },
      $change: t => { if (t.dataset.k) d[t.dataset.k] = t.value; },
      sec: b => { const k = b.dataset.v, x = d.secondary.indexOf(k); if (x < 0) d.secondary.push(k); else d.secondary.splice(x, 1); b.classList.toggle('on', x < 0); },
      save: () => {
        d.name = d.name.trim();
        if (!d.name) { toast('Nom requis'); return; }
        if (S.exercises.some(e => e.id !== d.id && e.name.toLowerCase() === d.name.toLowerCase())) { toast('Un exercice porte déjà ce nom'); return; }
        if (orig) Object.assign(orig, d); else S.exercises.push(d);
        save(); popPage(); if (onCreated && !orig) onCreated(d.id);
      },
      del: async () => {
        const used = S.workouts.filter(w => w.exercises.some(we => we.exerciseId === d.id)).length + S.routines.filter(r => r.exercises.some(we => we.exerciseId === d.id)).length + (S.active && S.active.exercises.some(we => we.exerciseId === d.id) ? 1 : 0);
        if (used) { toast('Suppression impossible', `Exercice utilisé dans ${plural(used, 'séance ou routine', 'séances ou routines')}.`); return; }
        if (!await confirmSheet('Supprimer cet exercice ?', 'Supprimer')) return;
        S.exercises = S.exercises.filter(e => e.id !== d.id); save(); popPage(true); popPage();
      },
    },
  });
  return p;
}
function exSessions(id) {
  const out = [];
  for (const w of [...S.workouts].sort((a, b) => a.start - b.start)) for (const we of w.exercises) if (we.exerciseId === id) {
    const sets = we.sets.filter(s => s.done && s.type !== 'warmup');
    if (!sets.length) continue;
    const m = sets.map(metrics);
    out.push({ w, we, sets, e1rm: Math.max(...m.map(x => x.e1rm)), weight: Math.max(...m.map(x => x.weight)), vol: m.reduce((a, x) => a + x.vol, 0), reps: m.reduce((a, x) => a + x.reps, 0), maxReps: Math.max(...m.map(x => x.reps)), duration: Math.max(...m.map(x => x.duration)), distance: Math.max(...m.map(x => x.distance)) });
  }
  return out;
}
function openExercise(id) {
  const e = ex(id);
  let tab = 'summary';
  const wt = e.type === 'weight_reps' || e.type === 'weighted_bw';
  const metricsList = wt ? [['e1rm', '1RM est.'], ['weight', 'Charge max'], ['vol', 'Volume'], ['reps', 'Reps']] : e.type === 'duration' ? [['duration', 'Durée']] : e.type === 'distance_duration' ? [['distance', 'Distance'], ['duration', 'Durée']] : [['maxReps', 'Reps max'], ['reps', 'Reps totales']];
  let metric = metricsList[0][0];
  const fmtM = (k, v) => k === 'e1rm' || k === 'weight' ? `${fmtW(v)} ${unit()}` : k === 'vol' ? fmtVol(v) : k === 'duration' ? clock(v) : k === 'distance' ? `${fmtNum(v)} km` : String(v);
  const p = pushPage({
    title: e.name, right: e.custom ? { label: 'Modifier', act: 'edit' } : null,
    render: body => {
      const ss = exSessions(id);
      let h = `<div class="card" style="margin-top:8px;display:flex;gap:12px;align-items:center">${avatar(e)}<div><div style="font-weight:600">${esc(e.name)}</div><div class="small muted">${MUSCLES[e.muscle]}${e.secondary && e.secondary.length ? ' (+ ' + e.secondary.map(m => MUSCLES[m]).join(', ') + ')' : ''} · ${EQUIP[e.equipment]} · ${TYPES[e.type]}</div></div></div>
        <div class="seg">${[['summary', 'Résumé'], ['history', 'Historique'], ['records', 'Records']].map(([k, l]) => `<button data-act="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
      if (!ss.length) { body.innerHTML = h + `<div class="empty">${I.dumbbell}<div>Aucune donnée pour l’instant.<br>Validez des séries de cet exercice pour voir votre progression.</div></div>`; return; }
      if (tab === 'summary') {
        const pts = ss.slice(-24).map(x => ({ t: x.w.start, y: x[metric] }));
        h += `<div class="card"><div class="chips" style="padding:0 0 10px">${metricsList.map(([k, l]) => `<button class="chip${metric === k ? ' on' : ''}" data-act="metric" data-v="${k}">${l}</button>`).join('')}</div>${lineChart(pts, v => fmtM(metric, v))}</div>`;
        const best = k => Math.max(...ss.map(x => x[k]));
        const kp = wt ? [['Charge max', fmtM('weight', best('weight'))], ['1RM estimé', fmtM('e1rm', best('e1rm'))], ['Volume max', fmtVol(best('vol'))]] : [['Séances', ss.length], ['Reps max', best('maxReps')], ['Durée max', clock(best('duration'))]];
        h += `<div class="kpis">${kp.map(([k, v]) => `<div class="kpi"><div class="v" style="font-size:17px">${v}</div><div class="k">${k}</div></div>`).join('')}</div>
          <div class="kpis"><div class="kpi"><div class="v" style="font-size:17px">${ss.length}</div><div class="k">Séances</div></div><div class="kpi"><div class="v" style="font-size:17px">${ss.reduce((a, x) => a + x.reps, 0)}</div><div class="k">Reps totales</div></div><div class="kpi"><div class="v" style="font-size:17px">${shortDate(ss[ss.length - 1].w.start)}</div><div class="k">Dernière fois</div></div></div>`;
      } else if (tab === 'history') {
        h += [...ss].reverse().map(x => `<div class="card" data-act="wo" data-id="${x.w.id}"><div class="small muted">${esc(relDate(x.w.start))} · ${esc(x.w.name)}</div>${x.we.sets.filter(s => s.done).map((s, k) => `<div class="pr-row"><span class="muted" style="width:22px">${s.type === 'warmup' ? 'W' : k + 1}</span><span>${esc(fmtSet(s, e.type))}</span>${(computePRs(x.w)[s.id] || []).length ? I.trophy : ''}</div>`).join('')}</div>`).join('');
      } else {
        const rec = {}; const keys = PR_KEYS[e.type];
        for (const x of ss) for (const s of x.sets) { const m = metrics(s); for (const k of keys) if (!rec[k] || m[k] > rec[k].v) rec[k] = { v: m[k], s, t: x.w.start }; }
        h += `<div class="list">${keys.filter(k => rec[k] && rec[k].v).map(k => `<div class="li"><div class="grow"><div class="t">${PR_LABEL[k]}</div><div class="s">${shortDate(rec[k].t)}</div></div><div class="num">${esc(prValue(k, rec[k].s, e.type))}</div></div>`).join('')}</div>`;
        if (wt) {
          const byReps = {};
          for (const x of ss) for (const s of x.sets) if (s.reps && s.reps <= 12 && (!byReps[s.reps] || s.weight > byReps[s.reps].weight)) byReps[s.reps] = { weight: s.weight, t: x.w.start };
          const ks = Object.keys(byReps).map(Number).sort((a, b) => a - b);
          if (ks.length) h += `<div class="section-t">Meilleure charge par nombre de reps</div><div class="list">${ks.map(r => `<div class="li"><div class="grow">${plural(r, 'rep')}</div><div class="s">${shortDate(byReps[r].t)}</div><div class="num" style="width:90px;text-align:right">${fmtW(byReps[r].weight)} ${unit()}</div></div>`).join('')}</div>`;
        }
      }
      body.innerHTML = h;
    },
    acts: {
      tab: b => { tab = b.dataset.v; p.refresh(); },
      metric: b => { metric = b.dataset.v; p.refresh(); },
      edit: () => openExerciseForm(id),
      wo: b => openWorkoutDetail(b.dataset.id),
    },
  });
}

// ───────────────────────── Graphiques (SVG)
function lineChart(pts, fmt) {
  if (pts.length < 2) return '<p class="small muted" style="text-align:center;padding:24px 0">Au moins deux séances sont nécessaires pour tracer une courbe.</p>';
  const W = 330, H = 160, L = 52, R = 10, T = 12, B = 22;
  const ys = pts.map(p => p.y); let min = Math.min(...ys), max = Math.max(...ys);
  if (min === max) { min = min * 0.9; max = max * 1.1 || 1; }
  const x = k => L + (W - L - R) * k / (pts.length - 1), y = v => T + (H - T - B) * (1 - (v - min) / (max - min));
  const d = pts.map((p, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)},${y(p.y).toFixed(1)}`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Progression">
    <line x1="${L}" x2="${W - R}" y1="${y(max)}" y2="${y(max)}" stroke="var(--line)"/><line x1="${L}" x2="${W - R}" y1="${y(min)}" y2="${y(min)}" stroke="var(--line)"/>
    <text x="${L - 6}" y="${y(max) + 3}" text-anchor="end">${esc(fmt(max))}</text><text x="${L - 6}" y="${y(min) + 3}" text-anchor="end">${esc(fmt(min))}</text>
    <path d="${d}" stroke="var(--accent)" stroke-width="2" fill="none" stroke-linejoin="round"/>
    ${pts.map((p, k) => `<circle cx="${x(k).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="${k === pts.length - 1 ? 4 : 2.5}" fill="var(--accent)"/>`).join('')}
    <text x="${L}" y="${H - 5}">${shortDate(pts[0].t)}</text><text x="${W - R}" y="${H - 5}" text-anchor="end">${shortDate(pts[pts.length - 1].t)}</text></svg>`;
}
function barChart(vals, labels, fmt) {
  const W = 330, H = 160, L = 8, R = 8, T = 18, B = 22, n = vals.length;
  const max = Math.max(...vals, 1), bw = (W - L - R) / n;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique hebdomadaire">
    <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--line)"/>
    ${vals.map((v, k) => { const h = (H - T - B) * v / max; return `<rect x="${(L + k * bw + bw * 0.18).toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${Math.max(h, v ? 2 : 0).toFixed(1)}" rx="3" fill="${k === n - 1 ? 'var(--accent)' : 'rgba(47,123,255,.45)'}"/>`; }).join('')}
    <text x="${W - R}" y="${T - 6}" text-anchor="end">${esc(fmt(vals[n - 1]))} cette semaine</text>
    ${labels.map((l, k) => k % 3 === 2 || k === n - 1 ? `<text x="${(L + k * bw + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${l}</text>` : '').join('')}</svg>`;
}

// ───────────────────────── Séance en cours
const liveCtx = {
  mode: 'live',
  get obj() { return S.active; },
  changed(re) { save(); if (re) renderWorkout(); else updateLiveStats(); },
};
function startWorkout(routine) {
  if (S.active) { toast('Une séance est déjà en cours'); expandWorkout(); return; }
  const now = Date.now();
  const map = {};
  S.active = {
    id: uid(), name: routine ? routine.name : defaultName(now), description: '', start: now, routineId: routine ? routine.id : null,
    exercises: routine ? clone(routine.exercises).map(we => Object.assign(we, { id: uid(), supersetId: we.supersetId ? (map[we.supersetId] = map[we.supersetId] || uid()) : null, sets: we.sets.map(s => Object.assign(newSet(), s, { id: uid(), done: false })) })) : [],
    restEnd: null, restTotal: 0, minimized: false, view: 'log', durMin: null,
  };
  if (routine) { routine.lastUsed = now; }
  save(); closeAllPages(); renderWorkout(); syncWake();
}
function expandWorkout() { if (!S.active) return; closeAllPages(); S.active.minimized = false; save(); renderWorkout(); }
function updateLiveStats() {
  const a = S.active; if (!a) return;
  const st = woStats(a), v = $('#w-vol'), n = $('#w-sets');
  if (v) v.textContent = fmtVol(st.vol);
  if (n) n.textContent = st.sets;
}
function renderWorkout() {
  const el = $('#workout'), a = S.active, mb = $('#minibar');
  document.body.classList.toggle('mini', !!(a && a.minimized));
  if (!a) { el.hidden = true; el.innerHTML = ''; mb.hidden = true; return; }
  if (a.minimized) {
    el.hidden = true;
    mb.hidden = false;
    mb.innerHTML = `<div class="grow"><div class="t">${esc(a.name)}</div><div class="s num" id="mb-dur">${clock((Date.now() - a.start) / 1000)}</div></div><button class="btn primary sm">Reprendre</button>`;
    return;
  }
  mb.hidden = true; el.hidden = false;
  if (a.view === 'finish') { renderFinish(el); return; }
  const body = $('.wbody', el), stTop = body ? body.scrollTop : 0;
  const st = woStats(a);
  el.innerHTML = `<div class="w-top"><button class="icon-btn" data-act="w-min" aria-label="Réduire">${I.down}</button><div class="title">${esc(a.name)}</div><button class="btn primary sm" data-act="w-finish">Terminer</button></div>
    <div class="w-stats"><button class="stat" data-act="w-time" style="text-align:left"><div class="k">Durée</div><div class="v accent num" id="w-dur">${clock((Date.now() - a.start) / 1000)}</div></button>
      <div class="stat"><div class="k">Volume</div><div class="v num" id="w-vol">${fmtVol(st.vol)}</div></div><div class="stat"><div class="k">Séries</div><div class="v num" id="w-sets">${st.sets}</div></div></div>
    <div class="wbody">${a.exercises.length ? editorHTML(liveCtx) : `<div class="empty">${I.dumbbell}<div><b>Commencez</b><br>Ajoutez un exercice pour démarrer votre séance.</div></div>`}
      <div class="w-foot"><button class="btn primary" data-act="w-add">+ Ajouter un exercice</button>
      <div class="row-btns"><button class="btn" data-act="w-settings">Réglages</button><button class="btn danger" data-act="w-discard">Annuler la séance</button></div></div></div>`;
  $('.wbody', el).scrollTop = stTop;
  $$('.ex-notes', el).forEach(autosize);
}
function renderFinish(el) {
  const a = S.active, st = woStats(a);
  const dur = a.durMin != null ? a.durMin : Math.max(1, Math.round((Date.now() - a.start) / 6e4));
  const undone = a.exercises.reduce((n, we) => n + we.sets.filter(s => !s.done).length, 0);
  el.innerHTML = `<div class="w-top"><button class="link" data-act="f-back" style="padding:8px">Reprendre</button><div class="title">Enregistrer</div><button class="btn primary sm" data-act="f-save">Enregistrer</button></div>
    <div class="wbody" style="padding-top:12px">
      <label class="field"><span>Nom de la séance</span><input data-fin="name" value="${esc(a.name)}" maxlength="80"></label>
      <div class="kpis"><div class="kpi"><div class="v">${fmtDur(dur * 60)}</div><div class="k">Durée</div></div><div class="kpi"><div class="v" style="font-size:17px">${fmtVol(st.vol)}</div><div class="k">Volume</div></div><div class="kpi"><div class="v">${st.sets}</div><div class="k">Séries</div></div></div>
      <label class="field"><span>Début</span><input type="datetime-local" data-fin="start" value="${toLocalInput(a.start)}"></label>
      <label class="field"><span>Durée (minutes)</span><input data-fin="dur" inputmode="numeric" value="${dur}"></label>
      <label class="field"><span>Description</span><textarea data-fin="description" placeholder="Comment s’est passée la séance ?">${esc(a.description || '')}</textarea></label>
      ${undone ? `<p class="small muted pad">${plural(undone, 'série non validée sera retirée', 'séries non validées seront retirées')} de l’enregistrement.</p>` : ''}
      <div class="w-foot"><button class="btn primary" data-act="f-save">Enregistrer la séance</button><button class="btn danger" data-act="w-discard">Abandonner la séance</button></div>
    </div>`;
}
function finishSave() {
  const a = S.active;
  const exercises = a.exercises.map(we => ({ id: we.id, exerciseId: we.exerciseId, notes: we.notes || '', rest: we.rest, supersetId: we.supersetId || null, sets: we.sets.filter(s => s.done).map(s => ({ id: s.id, type: s.type, weight: s.weight, reps: s.reps, duration: s.duration, distance: s.distance, rpe: s.rpe, done: true })) })).filter(we => we.sets.length);
  if (!exercises.length) { toast('Aucune série validée', 'Validez au moins une série pour enregistrer la séance.'); return; }
  const dur = a.durMin != null ? Math.max(1, a.durMin) : Math.max(1, Math.round((Date.now() - a.start) / 6e4));
  cleanSupersets({ exercises });
  const w = { id: a.id, name: (a.name || '').trim() || defaultName(a.start), description: a.description || '', start: a.start, end: a.start + dur * 6e4, routineId: a.routineId, exercises };
  S.workouts.push(w);
  S.active = null;
  save(true); syncWake(); renderWorkout();
  S.ui.tab = 'home'; renderView();
  showSummary(w);
}
function showSummary(w) {
  const n = S.workouts.filter(x => x.start <= w.start).length, st = woStats(w), prs = computePRs(w);
  const items = [];
  for (const we of w.exercises) { const e = ex(we.exerciseId); for (const s of we.sets) for (const k of prs[s.id] || []) items.push(`<div class="pr-row">${I.trophy}<span><b>${esc(e.name)}</b> — ${PR_LABEL[k]} : ${esc(prValue(k, s, e.type))}</span></div>`); }
  pushPage({
    modal: true, left: 'close', title: 'Séance terminée',
    render: body => {
      body.innerHTML = `<div class="empty" style="padding-bottom:12px">${I.trophy.replace('<svg', '<svg style="width:56px;height:56px;color:var(--gold)"')}<div style="color:var(--text);font-size:22px;font-weight:700">Bien joué !</div><div>C’est votre ${ordinal(n)} séance.</div></div>
        <div class="kpis"><div class="kpi"><div class="v">${fmtDur((w.end - w.start) / 1000)}</div><div class="k">Durée</div></div><div class="kpi"><div class="v" style="font-size:17px">${fmtVol(st.vol)}</div><div class="k">Volume</div></div><div class="kpi"><div class="v">${st.sets}</div><div class="k">Séries</div></div></div>
        <div class="card"><h3>Records</h3>${items.length ? items.join('') : '<div class="small muted">Pas de nouveau record cette fois-ci.</div>'}</div>
        <div class="card"><h3>Régularité</h3><div class="small muted">${plural(weekStreak(), 'semaine active', 'semaines actives')} d’affilée · ${plural(S.workouts.filter(x => x.start >= weekStart(Date.now())).length, 'séance')} cette semaine</div></div>
        <div class="pad"><button class="btn primary" data-act="pop">Terminé</button></div>`;
    },
  });
}
const WORKOUT_ACTS = {
  'w-min': () => { S.active.minimized = true; save(); renderWorkout(); renderView(); },
  'w-finish': () => {
    const a = S.active;
    if (!a.exercises.some(we => we.sets.some(s => s.done))) { toast('Aucune série validée', 'Cochez au moins une série pour terminer.'); return; }
    a.view = 'finish'; a.durMin = null; save(); renderWorkout();
  },
  'f-back': () => { S.active.view = 'log'; save(); renderWorkout(); },
  'f-save': () => finishSave(),
  'w-time': () => sheet({
    title: 'Heure de début', html: `<label class="field"><input type="datetime-local" class="input" value="${toLocalInput(S.active.start)}"></label><div class="sh-actions"><button class="btn primary" data-ok>Valider</button></div>`,
    bind: (b, close) => { $('[data-ok]', b).onclick = () => { const v = new Date($('input', b).value).getTime(); if (v && v <= Date.now()) { S.active.start = v; save(); tick(); } close(true); }; },
  }),
  'w-add': async () => {
    const ids = await pickExercises();
    if (!ids || !ids.length || !S.active) return;
    for (const id of ids) {
      const prev = lastSession(id, S.active.routineId);
      S.active.exercises.push({ id: uid(), exerciseId: id, notes: '', rest: S.settings.defaultRest, supersetId: null, sets: prev.length ? prev.map(p => Object.assign(newSet(), { type: p.type, weight: null, reps: null })) : [newSet()] });
    }
    save(); renderWorkout();
    const last = $$('.ex', $('#workout')).pop(); if (last) last.scrollIntoView({ block: 'start' });
  },
  'w-settings': () => openSettings(),
  'w-discard': async () => {
    if (!await confirmSheet('Annuler la séance en cours ?', 'Annuler la séance', 'Les séries saisies seront perdues.')) return;
    S.active = null; save(true); syncWake(); renderWorkout(); renderView();
  },
  $input: t => {
    const a = S.active, k = t.dataset.fin; if (!a || !k) return;
    if (k === 'name' || k === 'description') a[k] = t.value;
    else if (k === 'dur') { const n = parseInt(t.value, 10); a.durMin = n > 0 ? n : null; }
    else if (k === 'start') { const v = new Date(t.value).getTime(); if (v) a.start = v; }
    save();
  },
};

// ───────────────────────── Minuteur de repos
function startRest(sec) { S.active.restEnd = Date.now() + sec * 1000; S.active.restTotal = sec; save(); tick(); }
function tick() {
  const a = S.active, rb = $('#restbar');
  if (!a) { rb.hidden = true; return; }
  const el = $('#w-dur') || $('#mb-dur'); if (el) el.textContent = clock((Date.now() - a.start) / 1000);
  if (!a.restEnd) { rb.hidden = true; return; }
  const left = Math.ceil((a.restEnd - Date.now()) / 1000);
  if (left <= 0) { a.restEnd = null; save(); rb.hidden = true; beep(); toast('Repos terminé', 'À la série suivante !', 2000); return; }
  rb.hidden = false;
  $('.time', rb).textContent = clock(left);
  $('.prog', rb).style.width = `${Math.min(100, 100 * left / (a.restTotal || left))}%`;
}

// ───────────────────────── Onglet Accueil
function homeHTML() {
  const ws = sortedDesc();
  let h = `<div class="top"><h1>Accueil</h1></div>`;
  if (!ws.length) return h + `<div class="empty">${I.dumbbell}<div><b>Aucune séance enregistrée</b><br>Vos séances terminées apparaîtront ici.</div><div style="margin-top:16px"><button class="btn primary" data-act="go-workout">Commencer une séance</button></div></div>`;
  const wk = ws.filter(w => w.start >= weekStart(Date.now()));
  const wst = wk.reduce((a, w) => { const s = woStats(w); a.vol += s.vol; a.dur += (w.end - w.start) / 1000; return a; }, { vol: 0, dur: 0 });
  h += `<div class="kpis"><div class="kpi"><div class="v">${wk.length}</div><div class="k">Séances cette semaine</div></div><div class="kpi"><div class="v" style="font-size:17px">${fmtDur(wst.dur)}</div><div class="k">Durée</div></div><div class="kpi"><div class="v" style="font-size:17px">${fmtVol(wst.vol)}</div><div class="k">Volume</div></div></div>`;
  h += `<div class="section-t">Historique</div>`;
  h += ws.slice(0, 60).map(workoutCard).join('');
  if (ws.length > 60) h += `<p class="small muted" style="text-align:center">Les ${ws.length - 60} séances plus anciennes sont visibles dans le calendrier du profil.</p>`;
  return h;
}
function workoutCard(w) {
  const st = woStats(w), nPr = Object.values(computePRs(w)).reduce((a, k) => a + k.length, 0);
  const lines = w.exercises.slice(0, 4).map(we => `<div>${plural(we.sets.length, 'série')} · ${esc(ex(we.exerciseId).name)}</div>`).join('') + (w.exercises.length > 4 ? `<div>+ ${plural(w.exercises.length - 4, 'autre exercice', 'autres exercices')}</div>` : '');
  return `<div class="card" data-act="wo" data-id="${w.id}"><h3>${esc(w.name)}</h3><div class="small muted">${esc(relDate(w.start))}</div>
    <div class="stats-row"><div class="stat"><div class="k">Durée</div><div class="v">${fmtDur((w.end - w.start) / 1000)}</div></div><div class="stat"><div class="k">Volume</div><div class="v">${fmtVol(st.vol)}</div></div>${nPr ? `<div class="stat"><div class="k">Records</div><div class="v" style="color:var(--gold)">${nPr}</div></div>` : ''}</div>
    <div class="lines">${lines}</div></div>`;
}
function openWorkoutDetail(id) {
  const p = pushPage({
    title: () => (S.workouts.find(w => w.id === id) || {}).name || 'Séance', right: { icon: I.more, act: 'menu' },
    render: body => {
      const w = S.workouts.find(x => x.id === id);
      if (!w) { body.innerHTML = '<div class="empty">Séance supprimée.</div>'; return; }
      const st = woStats(w), prs = computePRs(w);
      body.innerHTML = `<div class="pad small muted" style="margin:4px 0 8px">${esc(longDate(w.start))} · ${hhmm(w.start)}</div>
        <div class="kpis"><div class="kpi"><div class="v" style="font-size:17px">${fmtDur((w.end - w.start) / 1000)}</div><div class="k">Durée</div></div><div class="kpi"><div class="v" style="font-size:17px">${fmtVol(st.vol)}</div><div class="k">Volume</div></div><div class="kpi"><div class="v" style="font-size:17px">${st.sets}</div><div class="k">Séries</div></div></div>
        ${w.description ? `<div class="card" style="white-space:pre-wrap">${esc(w.description)}</div>` : ''}
        ${w.exercises.map(we => { const e = ex(we.exerciseId); let n = 0; return `<div class="card"><div class="card-head" data-act="ex" data-id="${e.id}">${avatar(e)}<div class="grow"><h3 style="color:var(--accent)">${esc(e.name)}</h3>${we.notes ? `<div class="small muted">${esc(we.notes)}</div>` : ''}</div></div>
          <div style="margin-top:8px">${we.sets.map(s => { const lab = s.type === 'warmup' ? 'W' : (n++, SET_TYPES[s.type].c || n); return `<div class="pr-row"><span class="num" style="width:22px;font-weight:700;color:${SET_TYPES[s.type].col || 'var(--text-2)'}">${lab}</span><span class="num">${esc(fmtSet(s, e.type))}${s.rpe ? ` · RPE ${fmtNum(s.rpe)}` : ''}</span>${prs[s.id] ? `${I.trophy}<span class="small muted">${prs[s.id].map(k => PR_LABEL[k]).join(', ')}</span>` : ''}</div>`; }).join('')}</div></div>`; }).join('')}`;
    },
    acts: {
      ex: b => openExercise(b.dataset.id),
      menu: async () => {
        const w = S.workouts.find(x => x.id === id); if (!w) return;
        const v = await sheet({ options: [{ value: 'edit', label: 'Modifier la séance' }, { value: 'routine', label: 'Enregistrer comme routine' }, { value: 'del', label: 'Supprimer la séance', danger: true }] });
        if (v === 'edit') editPastWorkout(id);
        if (v === 'routine') { const r = { id: uid(), name: w.name, folderId: null, notes: '', exercises: w.exercises.map(we => ({ id: uid(), exerciseId: we.exerciseId, notes: we.notes, rest: we.rest ?? S.settings.defaultRest, supersetId: we.supersetId, sets: we.sets.map(s => ({ id: uid(), type: s.type, weight: s.weight, reps: s.reps, duration: s.duration, distance: s.distance })) })) }; S.routines.push(r); save(); toast('Routine créée', r.name); }
        if (v === 'del' && await confirmSheet('Supprimer cette séance ?', 'Supprimer', 'Action définitive.')) { S.workouts = S.workouts.filter(x => x.id !== id); save(); popPage(); }
      },
    },
  });
}
function editPastWorkout(id) {
  const orig = S.workouts.find(x => x.id === id); if (!orig) return;
  const d = clone(orig);
  let durMin = Math.round((d.end - d.start) / 6e4);
  const ctx = { mode: 'past', obj: d, changed(re) { if (re) p.refresh(); } };
  const p = pushPage({
    modal: true, left: 'cancel', title: 'Modifier la séance', right: { label: 'Enregistrer', act: 'save' }, editor: ctx,
    render: body => {
      body.innerHTML = `<div style="height:8px"></div><label class="field"><span>Nom</span><input data-k="name" value="${esc(d.name)}"></label>
        <label class="field"><span>Début</span><input type="datetime-local" data-k="start" value="${toLocalInput(d.start)}"></label>
        <label class="field"><span>Durée (minutes)</span><input data-k="dur" inputmode="numeric" value="${durMin}"></label>
        <label class="field"><span>Description</span><textarea data-k="description">${esc(d.description)}</textarea></label>
        ${editorHTML(ctx)}<div class="w-foot"><button class="btn primary" data-act="add">+ Ajouter un exercice</button></div>`;
      $$('.ex-notes', body).forEach(autosize);
    },
    acts: {
      $input: t => { const k = t.dataset.k; if (!k) return; if (k === 'start') { const v = new Date(t.value).getTime(); if (v) d.start = v; } else if (k === 'dur') durMin = parseInt(t.value, 10) || durMin; else d[k] = t.value; },
      add: async () => { const ids = await pickExercises(); if (!ids) return; ids.forEach(x => d.exercises.push({ id: uid(), exerciseId: x, notes: '', rest: S.settings.defaultRest, supersetId: null, sets: [Object.assign(newSet(), { done: true })] })); p.refresh(); },
      save: () => {
        d.exercises.forEach(we => { we.sets = we.sets.filter(s => s.reps != null || s.duration != null || s.weight != null); });
        d.exercises = d.exercises.filter(we => we.sets.length);
        if (!d.exercises.length) { toast('Séance vide', 'Gardez au moins une série renseignée, ou supprimez la séance.'); return; }
        d.end = d.start + Math.max(1, durMin) * 6e4; d.name = d.name.trim() || orig.name;
        Object.assign(orig, d); save(); popPage();
      },
    },
  });
}

// ───────────────────────── Onglet Séance (routines)
function routineSummary(r) {
  const names = r.exercises.map(we => ex(we.exerciseId).name);
  return names.length ? esc(names.slice(0, 3).join(', ') + (names.length > 3 ? `, +${names.length - 3}` : '')) : '<i>Aucun exercice</i>';
}
function routineCard(r) {
  return `<div class="card"><div class="card-head"><div class="grow" data-act="r-edit" data-id="${r.id}"><h3>${esc(r.name)}</h3><div class="lines"><div style="white-space:normal">${routineSummary(r)}</div></div></div><button class="icon-btn" data-act="r-menu" data-id="${r.id}" aria-label="Options">${I.more}</button></div>
    <button class="btn primary" style="margin-top:12px" data-act="r-start" data-id="${r.id}">Démarrer la routine</button></div>`;
}
function workoutTabHTML() {
  let h = `<div class="top"><h1>Séance</h1></div>`;
  if (S.active) h += `<div class="card" data-act="resume" style="border:1px solid var(--accent)"><h3>Séance en cours</h3><div class="small muted">${esc(S.active.name)} · touchez pour reprendre</div></div>`;
  else h += `<div class="pad" style="margin-bottom:4px"><button class="btn" data-act="start-empty">+ Commencer une séance vide</button></div>`;
  h += `<div class="section-t">Routines</div><div class="pad row-btns" style="margin-bottom:14px"><button class="btn" data-act="new-routine">${I.list.replace('<svg', '<svg style="width:20px;height:20px"')} Nouvelle routine</button><button class="btn" data-act="new-folder">${I.folder.replace('<svg', '<svg style="width:20px;height:20px"')} Nouveau dossier</button></div>`;
  if (!S.routines.length && !S.folders.length) return h + `<div class="empty">${I.list}<div><b>Aucune routine</b><br>Créez une routine pour retrouver vos exercices, séries et temps de repos en un geste.</div></div>`;
  const group = (key, title, list, folder) => {
    const col = S.ui.collapsed[key];
    return `<div class="section-t"><button data-act="fold" data-k="${key}" style="display:flex;align-items:center;gap:6px;text-transform:none;font-size:15px;color:var(--text)">${(col ? I.chev : I.down).replace(/<svg[^>]*>/, '<svg viewBox="0 0 24 24" style="width:16px;height:16px">')} ${esc(title)} <span class="muted">(${list.length})</span></button>${folder ? `<button class="icon-btn" data-act="folder-menu" data-id="${folder.id}">${I.more}</button>` : ''}</div>` + (col ? '' : list.map(routineCard).join('') || '<p class="small muted pad">Dossier vide. Déplacez-y une routine via son menu ⋯.</p>');
  };
  for (const f of S.folders) h += group(f.id, f.name, S.routines.filter(r => r.folderId === f.id), f);
  const loose = S.routines.filter(r => !r.folderId || !S.folders.some(f => f.id === r.folderId));
  if (loose.length || !S.folders.length) h += group('_mine', 'Mes routines', loose);
  return h;
}
function openRoutineEditor(id) {
  const orig = id ? S.routines.find(r => r.id === id) : null;
  const d = orig ? clone(orig) : { id: uid(), name: '', folderId: null, notes: '', exercises: [] };
  const ctx = { mode: 'template', obj: d, changed(re) { if (re) p.refresh(); } };
  const p = pushPage({
    modal: true, left: 'cancel', title: orig ? 'Modifier la routine' : 'Nouvelle routine', right: { label: 'Enregistrer', act: 'save' }, editor: ctx,
    render: body => {
      body.innerHTML = `<div style="height:8px"></div><label class="field"><span>Nom de la routine</span><input data-k="name" value="${esc(d.name)}" placeholder="ex. Haut du corps A" maxlength="60"></label>
        <label class="field"><span>Notes</span><textarea data-k="notes" style="min-height:56px" placeholder="Facultatif">${esc(d.notes)}</textarea></label>
        ${d.exercises.length ? `<p class="small muted pad">Astuce : saisissez une plage comme « 8-12 » dans la colonne Reps.</p>${editorHTML(ctx)}` : `<div class="empty">${I.dumbbell}<div>Ajoutez les exercices de la routine.</div></div>`}
        <div class="w-foot"><button class="btn primary" data-act="add">+ Ajouter un exercice</button></div>`;
      $$('.ex-notes', body).forEach(autosize);
    },
    acts: {
      $input: t => { if (t.dataset.k) d[t.dataset.k] = t.value; },
      add: async () => {
        const ids = await pickExercises(); if (!ids) return;
        ids.forEach(x => d.exercises.push({ id: uid(), exerciseId: x, notes: '', rest: S.settings.defaultRest, supersetId: null, sets: [newSet(), newSet(), newSet()] }));
        p.refresh();
      },
      save: () => {
        d.name = d.name.trim();
        if (!d.name) { toast('Nom requis', 'Donnez un nom à la routine.'); return; }
        if (!d.exercises.length) { toast('Routine vide', 'Ajoutez au moins un exercice.'); return; }
        d.exercises.forEach(we => we.sets.forEach(s => { delete s.done; delete s.pr; delete s.rpe; }));
        if (orig) Object.assign(orig, d); else S.routines.push(d);
        save(); popPage();
      },
    },
  });
}
const VIEW_ACTS = {
  'go-workout': () => setTab('workout'),
  wo: b => openWorkoutDetail(b.dataset.id),
  resume: () => expandWorkout(),
  'start-empty': () => startWorkout(null),
  'new-routine': () => openRoutineEditor(null),
  'new-folder': async () => { const n = await promptSheet('Nouveau dossier', '', 'Créer'); if (n) { S.folders.push({ id: uid(), name: n }); save(); renderView(); } },
  fold: b => { const k = b.dataset.k; S.ui.collapsed[k] = !S.ui.collapsed[k]; save(); renderView(); },
  'folder-menu': async b => {
    const f = S.folders.find(x => x.id === b.dataset.id); if (!f) return;
    const v = await sheet({ title: f.name, options: [{ value: 'ren', label: 'Renommer' }, { value: 'del', label: 'Supprimer le dossier', sub: 'Les routines seront conservées', danger: true }] });
    if (v === 'ren') { const n = await promptSheet('Renommer le dossier', f.name); if (n) { f.name = n; save(); renderView(); } }
    if (v === 'del') { S.routines.forEach(r => { if (r.folderId === f.id) r.folderId = null; }); S.folders = S.folders.filter(x => x !== f); save(); renderView(); }
  },
  'r-start': b => startWorkout(S.routines.find(r => r.id === b.dataset.id)),
  'r-edit': b => openRoutineEditor(b.dataset.id),
  'r-menu': async b => {
    const r = S.routines.find(x => x.id === b.dataset.id); if (!r) return;
    const v = await sheet({ title: r.name, options: [{ value: 'edit', label: 'Modifier la routine' }, { value: 'dup', label: 'Dupliquer' }, { value: 'move', label: 'Déplacer vers un dossier' }, { value: 'del', label: 'Supprimer la routine', danger: true }] });
    if (v === 'edit') openRoutineEditor(r.id);
    if (v === 'dup') { const c = clone(r); c.id = uid(); c.name = r.name + ' (copie)'; S.routines.splice(S.routines.indexOf(r) + 1, 0, c); save(); renderView(); }
    if (v === 'move') {
      const t = await sheet({ title: 'Déplacer vers…', options: [{ value: '_none', label: 'Mes routines (sans dossier)' }, ...S.folders.map(f => ({ value: f.id, label: f.name })), { value: '_new', label: '+ Nouveau dossier' }] });
      if (!t) return;
      if (t === '_new') { const n = await promptSheet('Nouveau dossier', '', 'Créer'); if (!n) return; const f = { id: uid(), name: n }; S.folders.push(f); r.folderId = f.id; }
      else r.folderId = t === '_none' ? null : t;
      save(); renderView();
    }
    if (v === 'del' && await confirmSheet(`Supprimer « ${r.name} » ?`, 'Supprimer', 'Les séances déjà faites sont conservées.')) { S.routines = S.routines.filter(x => x !== r); save(); renderView(); }
  },
  // Profil
  settings: () => openSettings(),
  library: () => openLibrary(),
  measures: () => openMeasurements(),
  pmetric: b => { S.ui.pmetric = b.dataset.v; save(); renderView(); },
  cal: b => { S.ui.calOffset += +b.dataset.v; save(); renderView(); },
  'cal-day': b => { const ws = S.workouts.filter(w => dayKey(w.start) === b.dataset.k).sort((a, c) => a.start - c.start); if (ws.length === 1) openWorkoutDetail(ws[0].id); else if (ws.length) sheet({ title: 'Séances du jour', options: ws.map(w => ({ value: w.id, label: w.name, sub: hhmm(w.start) })) }).then(v => v && openWorkoutDetail(v)); },
};

// ───────────────────────── Onglet Profil
function profileHTML() {
  const ws = S.workouts, total = ws.length;
  const totVol = ws.reduce((a, w) => a + woStats(w).vol, 0);
  let h = `<div class="top"><h1>Profil</h1><button class="icon-btn" data-act="settings" aria-label="Réglages">${I.gear}</button></div>
    <div class="kpis"><div class="kpi"><div class="v">${total}</div><div class="k">Séances</div></div><div class="kpi"><div class="v">${weekStreak()}</div><div class="k">Semaines d’affilée</div></div><div class="kpi"><div class="v" style="font-size:17px">${fmtVol(totVol)}</div><div class="k">Volume total</div></div></div>`;
  // Graphique 12 semaines
  const m = S.ui.pmetric, w0 = addWeeks(weekStart(Date.now()), -11);
  const vals = Array(12).fill(0), labels = [];
  for (let k = 0; k < 12; k++) { const d = new Date(addWeeks(w0, k)); labels.push(`${d.getDate()}/${d.getMonth() + 1}`); }
  for (const w of ws) { const k = Math.round((weekStart(w.start) - w0) / (7 * 864e5)); if (k < 0 || k > 11) continue; vals[k] += m === 'duration' ? (w.end - w.start) / 3600e3 : m === 'volume' ? toU(woStats(w).vol) : woStats(w).reps; }
  const fmt = v => m === 'duration' ? `${fmtNum(v, 1)} h` : m === 'volume' ? `${Math.round(v).toLocaleString('fr-FR')} ${unit()}` : `${Math.round(v)} reps`;
  h += `<div class="section-t">12 dernières semaines</div><div class="card"><div class="seg" style="margin:0 0 10px">${[['duration', 'Durée'], ['volume', 'Volume'], ['reps', 'Reps']].map(([k, l]) => `<button data-act="pmetric" data-v="${k}" class="${m === k ? 'on' : ''}">${l}</button>`).join('')}</div>${barChart(vals, labels, fmt)}</div>`;
  // Calendrier
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + S.ui.calOffset); base.setHours(0, 0, 0, 0);
  const days = new Set(ws.map(w => dayKey(w.start))), first = (base.getDay() + 6) % 7, nd = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(), today = dayKey(Date.now());
  let cal = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="h">${x}</div>`).join('') + '<div></div>'.repeat(first);
  let nMonth = 0;
  for (let dd = 1; dd <= nd; dd++) { const k = dayKey(new Date(base.getFullYear(), base.getMonth(), dd).getTime()); const on = days.has(k); if (on) nMonth++; cal += on ? `<button class="d on${k === today ? ' today' : ''}" data-act="cal-day" data-k="${k}">${dd}</button>` : `<div class="d${k === today ? ' today' : ''}">${dd}</div>`; }
  h += `<div class="section-t">Calendrier</div><div class="card"><div style="display:flex;align-items:center;margin-bottom:8px"><button class="icon-btn" data-act="cal" data-v="-1">${I.back}</button><div style="flex:1;text-align:center;font-weight:600">${base.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })} <span class="small muted">· ${plural(nMonth, 'jour')}</span></div><button class="icon-btn" data-act="cal" data-v="1" ${S.ui.calOffset >= 0 ? 'disabled style="opacity:.3"' : ''}>${I.back.replace('M15 18l-6-6 6-6', 'M9 6l6 6-6 6')}</button></div><div class="cal">${cal}</div></div>`;
  // Répartition musculaire (30 jours)
  const since = Date.now() - 30 * 864e5, cnt = {};
  for (const w of ws) if (w.start >= since) for (const we of w.exercises) { const mu = ex(we.exerciseId).muscle; cnt[mu] = (cnt[mu] || 0) + we.sets.filter(countsSet).length; }
  const ent = Object.entries(cnt).sort((a, b) => b[1] - a[1]), mx = ent.length ? ent[0][1] : 1;
  h += `<div class="section-t">Séries par muscle (30 jours)</div><div class="card bars-h">${ent.length ? ent.map(([k, v]) => `<div class="row"><span class="l">${MUSCLES[k]}</span><span class="b"><i style="width:${100 * v / mx}%"></i></span><span class="n">${v}</span></div>`).join('') : '<div class="small muted">Aucune série sur les 30 derniers jours.</div>'}</div>`;
  h += `<div class="section-t">Outils</div><div class="list">
    <button class="li" data-act="library">${I.dumbbell}<div class="grow"><div class="t">Exercices</div><div class="s">${S.exercises.length} exercices, dont ${S.exercises.filter(e => e.custom).length} personnalisés</div></div>${I.chev}</button>
    <button class="li" data-act="measures">${I.ruler}<div class="grow"><div class="t">Mensurations</div><div class="s">${plural(S.measurements.length, 'entrée')}</div></div>${I.chev}</button>
    <button class="li" data-act="settings">${I.gear}<div class="grow"><div class="t">Réglages et sauvegarde</div></div>${I.chev}</button></div>`;
  return h;
}

// ───────────────────────── Mensurations
const MEAS = [['bodyweight', 'Poids', 'w'], ['bodyfat', 'Masse grasse', '%'], ['waist', 'Tour de taille', 'cm'], ['chest', 'Tour de poitrine', 'cm'], ['arm', 'Tour de bras', 'cm'], ['thigh', 'Tour de cuisse', 'cm']];
const measFmt = (k, v, u) => v == null ? '' : u === 'w' ? `${fmtW(v)} ${unit()}` : `${fmtNum(v, 1)} ${u}`;
function openMeasurements() {
  const p = pushPage({
    title: 'Mensurations', right: { label: 'Ajouter', act: 'add' },
    render: body => {
      const list = [...S.measurements].sort((a, b) => b.date - a.date);
      const pts = list.filter(x => x.bodyweight).reverse().map(x => ({ t: x.date, y: toU(x.bodyweight) }));
      body.innerHTML = (list.length ? `<div class="section-t">Poids</div><div class="card">${lineChart(pts, v => `${fmtNum(v, 1)} ${unit()}`)}</div><div class="section-t">Historique</div><div class="list">${list.map(x => `<button class="li" data-act="edit" data-id="${x.id}"><div class="grow"><div class="t">${shortDate(x.date)} ${new Date(x.date).getFullYear()}</div><div class="s">${MEAS.filter(([k]) => x[k] != null).map(([k, l, u]) => `${l} ${measFmt(k, x[k], u)}`).join(' · ')}</div></div>${I.chev}</button>`).join('')}</div>`
        : `<div class="empty">${I.ruler}<div><b>Aucune mensuration</b><br>Suivez votre poids et vos tours pour voir leur évolution.</div></div>`);
    },
    acts: { add: () => measForm(null, p), edit: b => measForm(b.dataset.id, p) },
  });
}
function measForm(id, page) {
  const orig = id ? S.measurements.find(x => x.id === id) : null;
  const d = orig ? clone(orig) : { id: uid(), date: Date.now() };
  sheet({
    title: orig ? 'Modifier la mesure' : 'Nouvelle mesure',
    html: `<label class="field"><span>Date</span><input type="date" data-k="date" class="input" value="${toLocalInput(d.date).slice(0, 10)}"></label>
      ${MEAS.map(([k, l, u]) => `<label class="field"><span>${l} (${u === 'w' ? unit() : u})</span><input class="input" data-k="${k}" inputmode="decimal" value="${d[k] == null ? '' : u === 'w' ? fmtW(d[k]) : fmtNum(d[k], 1)}"></label>`).join('')}
      <div class="sh-actions"><button class="btn primary" data-ok>Enregistrer</button>${orig ? '<button class="btn danger" data-del style="margin-top:8px">Supprimer</button>' : ''}</div>`,
    bind: (b, close) => {
      $('[data-ok]', b).onclick = () => {
        const dv = $('[data-k="date"]', b).value; if (dv) { const [y, mo, da] = dv.split('-').map(Number); d.date = new Date(y, mo - 1, da, 12).getTime(); }
        let any = false;
        for (const [k, , u] of MEAS) { const n = parseNum($(`[data-k="${k}"]`, b).value); d[k] = n == null ? null : u === 'w' ? fromU(n) : n; if (n != null) any = true; }
        if (!any) { toast('Saisissez au moins une valeur'); return; }
        if (orig) Object.assign(orig, d); else S.measurements.push(d);
        save(); close(true); page.refresh();
      };
      const del = $('[data-del]', b);
      if (del) del.onclick = () => { S.measurements = S.measurements.filter(x => x.id !== id); save(); close(true); page.refresh(); };
    },
  });
}

// ───────────────────────── Réglages, export / import
function openSettings() {
  const st = S.settings;
  const tg = (k, l, sub) => `<label class="li"><div class="grow"><div class="t">${l}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div><input type="checkbox" class="toggle" data-s="${k}"${st[k] ? ' checked' : ''}></label>`;
  const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="seg" data-k="${k}" data-v="${v}" class="${String(st[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const p = pushPage({
    title: 'Réglages',
    render: body => {
      body.innerHTML = `<div class="section-t">Unités</div>${seg('unit', [['kg', 'Kilogrammes'], ['lbs', 'Livres']])}
        <div class="section-t">Minuteur de repos</div><div class="list"><button class="li" data-act="rest"><div class="grow"><div class="t">Repos par défaut</div><div class="s">Appliqué aux nouveaux exercices</div></div><span class="muted">${fmtRest(st.defaultRest)}</span>${I.chev}</button></div>
        <div class="section-t">Son du minuteur</div>${seg('timerSound', [['off', 'Aucun'], ['low', 'Faible'], ['normal', 'Normal'], ['high', 'Fort']])}
        <div class="section-t">Valeurs précédentes</div>${seg('previousMode', [['any', 'Dernière séance'], ['routine', 'Même routine']])}
        <div class="section-t">Séance</div><div class="list">
          ${tg('rpe', 'Suivi du RPE', 'Ajoute une colonne d’effort perçu')}
          ${tg('warmupsInStats', 'Compter les échauffements', 'Dans le volume et le nombre de séries')}
          ${tg('keepAwake', 'Garder l’écran allumé', 'Pendant une séance (iOS 16.4 et plus)')}
          ${tg('plateCalc', 'Calculateur de disques', 'Bouton « Disques » sur les exercices à barre')}
          ${tg('smartSuperset', 'Défilement intelligent des supersets', 'Passe à l’exercice suivant du groupe')}
          ${tg('prAlerts', 'Alertes de record', 'Notification à la validation d’une série')}</div>
        <div class="section-t">Données</div><div class="list">
          <button class="li" data-act="export"><div class="grow"><div class="t">Exporter une sauvegarde</div><div class="s">Fichier JSON (séances, routines, exercices, mesures)</div></div>${I.chev}</button>
          <label class="li"><div class="grow"><div class="t">Importer une sauvegarde</div><div class="s">Remplace les données actuelles</div></div>${I.chev}<input type="file" accept="application/json,.json" data-import hidden></label>
          <button class="li" data-act="demo"><div class="grow"><div class="t">Charger des données de démonstration</div><div class="s">Ajoute 6 semaines de séances fictives</div></div>${I.chev}</button>
          <button class="li" data-act="reset"><div class="grow"><div class="t" style="color:var(--fail)">Tout effacer</div></div></button></div>
        <p class="small muted pad" style="margin-top:16px">Fonte fonctionne hors ligne ; les données restent sur cet appareil. Pensez à exporter une sauvegarde de temps en temps.</p>`;
    },
    acts: {
      seg: b => { const k = b.dataset.k; st[k] = b.dataset.v; save(); p.refresh(); renderView(); if (S.active) renderWorkout(); },
      rest: () => pickRest(st.defaultRest).then(v => { if (v != null) { st.defaultRest = v; save(); p.refresh(); } }),
      $change: t => {
        if (t.dataset.s) { st[t.dataset.s] = t.checked; save(); syncWake(); renderView(); if (S.active) renderWorkout(); }
        if (t.matches('[data-import]') && t.files[0]) importFile(t.files[0]);
      },
      export: () => exportData(),
      demo: () => { seedDemo(); save(); toast('Données de démonstration ajoutées'); renderView(); },
      reset: async () => {
        if (!await confirmSheet('Tout effacer ?', 'Effacer toutes les données', 'Séances, routines, exercices perso et mesures. Action définitive.')) return;
        localStorage.removeItem(KEY); S = load(); save(true); closeAllPages(); renderWorkout(); renderView(); syncWake();
      },
    },
  });
}
function exportData() {
  const data = JSON.stringify(Object.assign({ app: 'fonte', exportedAt: new Date().toISOString() }, S, { active: null }));
  const name = `fonte-${new Date().toISOString().slice(0, 10)}.json`;
  const blob = new Blob([data], { type: 'application/json' });
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(() => {}); return; }
  } catch (e) { /* repli sur le téléchargement */ }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function importFile(file) {
  const r = new FileReader();
  r.onload = async () => {
    let d; try { d = JSON.parse(r.result); } catch (e) { toast('Fichier illisible', 'Ce n’est pas un JSON valide.'); return; }
    if (!d || !Array.isArray(d.workouts) || !Array.isArray(d.exercises)) { toast('Fichier non reconnu', 'Sauvegarde Fonte attendue.'); return; }
    if (!await confirmSheet(`Importer ${plural(d.workouts.length, 'séance')} ?`, 'Remplacer mes données', 'Les données actuelles seront remplacées.')) return;
    const keepActive = S.active;
    S = normalize(d); S.active = keepActive; delete S.app; delete S.exportedAt;
    save(true); closeAllPages(); renderView(); toast('Import terminé');
  };
  r.readAsText(file);
}
function seedDemo() {
  const byName = n => S.exercises.find(e => e.name === n).id;
  const A = [['Développé couché (barre)', 60, 8], ['Rowing barre', 50, 10], ['Développé épaules (haltères)', 16, 10], ['Curl haltères', 12, 12]];
  const B = [['Squat (barre)', 80, 6], ['Soulevé de terre roumain', 70, 8], ['Presse à cuisses', 140, 10], ['Gainage', 0, 0]];
  const now = Date.now();
  for (let k = 0; k < 12; k++) {
    const day = now - (42 - k * 3.5) * 864e5, plan = k % 2 ? B : A, prog = Math.floor(k / 2);
    const start = new Date(day); start.setHours(18, 10, 0, 0);
    const w = { id: uid(), name: k % 2 ? 'Bas du corps' : 'Haut du corps', description: '', start: start.getTime(), end: start.getTime() + (55 + k % 3 * 7) * 6e4, routineId: null, exercises: [] };
    for (const [n, wt, r] of plan) {
      const id = byName(n), t = ex(id).type;
      const sets = [1, 2, 3].map(i => t === 'duration' ? { id: uid(), type: 'normal', duration: 45 + prog * 5, done: true } : { id: uid(), type: 'normal', weight: wt + prog * 2.5, reps: r - (i === 3 ? 1 : 0), done: true });
      w.exercises.push({ id: uid(), exerciseId: id, notes: '', rest: 90, supersetId: null, sets });
    }
    S.workouts.push(w);
  }
  if (!S.routines.length) {
    for (const [name, plan] of [['Haut du corps', A], ['Bas du corps', B]]) S.routines.push({ id: uid(), name, folderId: null, notes: '', exercises: plan.map(([n, , r]) => ({ id: uid(), exerciseId: byName(n), notes: '', rest: 90, supersetId: null, sets: [0, 1, 2].map(() => Object.assign(newSet(), ex(byName(n)).type === 'duration' ? {} : { repMin: r, repMax: r + 2 })) })) });
  }
  for (let k = 0; k < 6; k++) S.measurements.push({ id: uid(), date: now - (40 - k * 7) * 864e5, bodyweight: 82 - k * 0.4, bodyfat: 18 - k * 0.3, waist: 86 - k * 0.5 });
}

// ───────────────────────── Navigation principale
function setTab(t) { S.ui.tab = t; save(); renderView(); $('#view').scrollTop = 0; }
function renderView() {
  const t = S.ui.tab || 'workout';
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  const v = $('#view'), st = v.scrollTop;
  v.innerHTML = (t === 'home' ? homeHTML : t === 'profile' ? profileHTML : workoutTabHTML)() + '<div style="height:24px"></div>';
  v.scrollTop = st;
}
function init() {
  delegate($('#view'), () => VIEW_ACTS);
  delegate($('#workout'), () => WORKOUT_ACTS, () => (S.active && S.active.view !== 'finish' ? liveCtx : null));
  $('#tabbar').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { closeAllPages(); setTab(b.dataset.tab); } };
  $('#minibar').onclick = expandWorkout;
  const rb = $('#restbar');
  rb.innerHTML = '<i class="prog"></i><button data-r="-15">−15</button><div class="time num">0:00</div><button data-r="15">+15</button><button class="skip" data-r="skip">Passer</button>';
  rb.onclick = e => {
    const b = e.target.closest('[data-r]'), a = S.active; if (!b || !a || !a.restEnd) return;
    if (b.dataset.r === 'skip') a.restEnd = null;
    else { const d = +b.dataset.r * 1000; a.restEnd = Math.max(Date.now() + 1000, a.restEnd + d); a.restTotal = Math.max(1, a.restTotal + d / 1000); }
    save(); tick();
  };
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  renderView(); renderWorkout(); syncWake(); tick();
  setInterval(tick, 500);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
})();
