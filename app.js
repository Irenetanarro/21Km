(() => {
'use strict';
const D = JSON.parse(document.getElementById('plan-data').textContent);
const START = '2027-01-01', PLAN1 = '2027-01-04', DIET = '2027-01-14', RACE = '2027-09-19';
// Hasta el 13 de enero está en Madrid: sin menú, sin compra y sin calorías
const freeEat = d => d < DIET;
// Skincare: semana 1 desde el 1 de enero; salicílico desde la semana 3 (lunes y jueves)
const SKIN1 = '2027-01-01', SAL1 = '2027-01-18';
const skinWeek = d => Math.floor(diff(SKIN1, d) / 7) + 1;
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DIAS = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const DS = ['lun','mar','mié','jue','vie','sáb','dom'];
const KIND = { easy: 'Suave', quality: 'Calidad', long: 'Larga', test: 'Test', race: 'Carrera', rest: 'Descanso', pil: 'Pilates' };

/* ---------- utilidades ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = i => { const [y, m, d] = i.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const toISO = ms => new Date(ms).toISOString().slice(0, 10);
const add = (i, n) => toISO(P(i) + n * 864e5);
const diff = (a, b) => Math.round((P(b) - P(a)) / 864e5);
const dow = i => (new Date(P(i)).getUTCDay() + 6) % 7;
const dnum = i => Number(i.slice(8));
const mon = i => Number(i.slice(5, 7)) - 1;
const fmtL = i => `${DIAS[dow(i)]} ${dnum(i)} de ${MESES[mon(i)]}`;
const fmtS = i => `${dnum(i)} ${MS[mon(i)]}`;
const fmtD = i => `${DS[dow(i)]} ${dnum(i)} ${MS[mon(i)]}`;
const int = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const dec = (n, d = 1) => String(Number(n.toFixed(d))).replace('.', ',');
const todayISO = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const mmss = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const clamp = (i, a, b) => i < a ? a : i > b ? b : i;
const IC = {
  hoy: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  comer: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 0 16 0H4zM12 12V5M9 8c0-2 1-3 3-3"/></svg>',
  rutinas: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7"/><path d="M12 13V9M9 3h6M12 6V3"/></svg>',
  progreso: '<svg viewBox="0 0 24 24"><path d="M3 20h18M5 16l4-5 4 3 6-8"/></svg>'
};
const op = (k, def) => (k in V.open ? V.open[k] : !!def) ? 'open' : '';
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ---------- plan ---------- */
const SESS = D.days.map(r => ({ d: r[0], w: r[1], k: r[2], t: r[3], km: r[4], pz: r[5], n: D.notes[r[6]], opt: /opcional/.test(r[3]) }));
const SES = new Map(SESS.map(s => [s.d, s]));
const DELOAD = new Set(D.deload);

// Clases de Alo (todas Bianca Wise, sin material; el material se ha deducido de las miniaturas)
const PIL = {
  bw: { t: 'Bodyweight Full-Body Flow', m: 32, l: 'Moderate', p: 'The Reset', x: 'solo esterilla' },
  wu: { t: 'Day 1: Wake Up & Glow', m: 37, l: 'Intermediate', p: '7-Day Pilates Glow Retreat', x: 'solo esterilla' },
  fg: { t: 'Day 5: Full Body Glow', m: 34, l: 'Intermediate', p: '7-Day Pilates Glow Retreat', x: 'solo esterilla' },
  pw: { t: 'Powerhouse', m: 34, l: 'Intermediate', p: 'Pilates Core Burn', x: 'solo esterilla, centrada en el core' },
  ob: { t: 'Obliques Sweat & Sculpt', m: 36, l: 'Intermediate', p: '', x: 'solo esterilla, oblicuos y cintura' },
  cc: { t: 'Connect to Center', m: 39, l: 'Intermediate', p: 'Principled Pilates', x: 'solo esterilla, más tranquila' },
  tf: { t: 'Towel Flow Pilates Sculpt', m: 31, l: 'Intermediate', p: '', x: 'esterilla y una toalla' },
  bl: { t: 'Day 3: Balance & Lengthen Pilates Flow', m: 50, l: 'Intermediate', p: '7-Day Pilates Glow Retreat', x: 'solo esterilla, equilibrio y glúteos' },
  sd: { t: 'Studio Style Dynamic Flow', m: 47, l: 'Intermediate', p: '', x: 'solo esterilla' },
  sf: { t: '45 Studio Strong Flow', m: 44, l: 'Intermediate', p: '', x: 'solo esterilla' }
};
const PIL_BASE = ['wu', 'bw', 'fg', 'pw', 'ob', 'tf', 'cc'], PIL_BUILD = ['bl', 'sd', 'sf', 'pw', 'ob', 'wu', 'cc'], PIL_PEAK = ['pw', 'fg', 'ob', 'tf', 'cc', 'bw', 'wu'], PIL_LIGHT = ['bw', 'cc', 'fg', 'tf'], PIL_SUN = ['cc', 'bw', 'wu', 'tf'];
let PILSEQ = null;
function pilClass(wd, w) {
  if (!PILSEQ) {
    PILSEQ = { t: {}, s: {} };
    let p1 = '', p2 = '', q1 = '';
    for (let x = 1; x <= 35; x++) {
      const P = DELOAD.has(x) ? PIL_LIGHT : x <= 8 ? PIL_BASE : x <= 22 ? PIL_BUILD : PIL_PEAK;
      let k = P[x % P.length];
      for (let j = 1; (k === p1 || k === p2) && j <= P.length; j++) k = P[(x + j) % P.length];
      PILSEQ.t[x] = k; p2 = p1; p1 = k;
      let u = PIL_SUN[x % PIL_SUN.length];
      for (let j = 1; (u === k || u === q1) && j <= PIL_SUN.length; j++) u = PIL_SUN[(x + j) % PIL_SUN.length];
      PILSEQ.s[x] = u; q1 = u;
    }
  }
  return PIL[(wd === 6 ? PILSEQ.s : PILSEQ.t)[Math.min(Math.max(w, 1), 35)]];
}
const weekOf = i => i < PLAN1 ? 0 : i > RACE ? 37 : Math.floor(diff(PLAN1, i) / 7) + 1;
const weekStart = w => w === 0 ? START : add(PLAN1, 7 * (w - 1));
const weekEnd = w => w === 0 ? '2027-01-03' : add(weekStart(w), 6);
const weekSess = w => SESS.filter(s => s.w === w);
const weekKm = w => weekSess(w).filter(s => s.k !== 'race').reduce((a, s) => a + s.km, 0);
const phaseTr = w => w <= 12 ? 'Base' : w <= 24 ? 'Construcción' : 'Específica';
const MILES = [
  [START, 'Arranque: primer día de carrera'], [DIET, 'Empieza la dieta'], ['2027-01-28', 'Test de 5 km · punto de partida'],
  ['2027-04-22', 'Test de 10 km · para ir bien: 58-60 min'], ['2027-07-15', 'Test de 10 km · para ir bien: 55-56 min'], ['2027-08-21', 'Ensayo general: 19 km'],
  ['2027-08-28', 'Última tirada larga: 20 km'], [RACE, 'Media maratón de Copenhague · salida 9:30 · objetivo 2 h']
];
const maintWeeks = new Set([8, 16, 24, 28, 32]);
function dietInfo(i) {
  const w = weekOf(i);
  if (i < DIET) return { n: 0, name: 'Antes de empezar', pct: 0, tag: '' };
  if (i <= '2027-01-31') return { n: 1, name: 'Arranque', pct: -0.05, tag: '' };
  if (i <= '2027-06-20') return maintWeeks.has(w) ? { n: 2, name: 'Pérdida de grasa', pct: 0, tag: 'semana de mantenimiento' } : { n: 2, name: 'Pérdida de grasa', pct: -0.10, tag: '' };
  if (i <= '2027-08-29') {
    if (maintWeeks.has(w)) return { n: 3, name: 'Rendimiento', pct: 0, tag: 'semana de mantenimiento' };
    if (dow(i) >= 5) return { n: 3, name: 'Rendimiento', pct: 0, tag: 'fin de semana a mantenimiento' };
    return { n: 3, name: 'Rendimiento', pct: -0.05, tag: '' };
  }
  return { n: 4, name: 'Puesta a punto', pct: 0, tag: '' };
}
const PHASES = [
  [1, 'Arranque', DIET, '2027-01-31', -0.05, 'Aprendes raciones; el cuerpo se adapta.'],
  [2, 'Pérdida de grasa', '2027-02-01', '2027-06-20', -0.10, 'Bloque principal, con un déficit suave. Semanas de mantenimiento: S8, S16 y S24.'],
  [3, 'Rendimiento', '2027-06-21', '2027-08-29', -0.05, 'Tiradas largas de 17-20 km. Sábado y domingo, y S28 y S32, a mantenimiento.'],
  [4, 'Puesta a punto', '2027-08-30', RACE, 0, 'Mantenimiento. No intentes perder peso estas tres semanas.']
];

/* ---------- estado y guardado ---------- */
const LS = 'media-maraton-v1';
const blank = () => ({ v: 2, updated: 0, done: {}, meals: {}, water: {}, weights: [], tests: [], profile: {}, shop: {}, chk: {}, log: {}, wk: {} });
const norm = s => Object.assign(blank(), s || {});
let S = blank();
try { const r = localStorage.getItem(LS); if (r) S = norm(JSON.parse(r)); } catch (e) { /* sin almacenamiento */ }
let ref = null, pushTimer = null, pushing = false, syncMode = 'local';
const V = { tab: 'hoy', date: clamp(todayISO(), START, RACE), week: 0, dietDay: dow(clamp(todayISO(), START, RACE)), open: {}, planTab: 'sem', eatTab: 'menu', q: '', recQ: '', focus: {} };

function setSync(m) {
  syncMode = m;
  const el = document.getElementById('sync'); if (!el) return;
  const t = { ok: ['ok', 'Guardado'], local: ['', 'Solo aquí'], err: ['err', 'Sin red'], wait: ['', 'Conectando'] }[m];
  el.innerHTML = `<i class="dot ${t[0]}"></i>${t[1]}`;
}
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* ignorar */ } }
function save() { S.updated = Date.now(); saveLocal(); schedulePush(); }
function schedulePush() { if (!ref) return; clearTimeout(pushTimer); pushTimer = setTimeout(push, 900); }
async function push() {
  if (!ref) return;
  if (pushing) { pushTimer = setTimeout(push, 500); return; }
  pushing = true;
  try { await ref.set(JSON.parse(JSON.stringify(S))); setSync('ok'); } catch (e) { setSync('err'); }
  pushing = false;
}
function softRender() {
  const a = document.activeElement;
  if (a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) { a.addEventListener('blur', () => render(), { once: true }); return; }
  render();
}
async function initSync() {
  setSync('wait');
  const slow = setTimeout(() => { if (!ref) setSync('local'); }, 10000);
  try {
    const c = self.claude; if (!c || !c.use) { clearTimeout(slow); setSync('local'); return; }
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    clearTimeout(slow);
    if (!db || !user) { setSync('local'); return; }
    const id = await user.id();
    if (!id) { setSync('local'); return; }
    ref = db.doc('data/users/' + id + '/main');
    ref.onSnapshot(snap => {
      if (snap.metadata && snap.metadata.hasPendingWrites) return;
      if (snap.exists) {
        const r = JSON.parse(JSON.stringify(snap.data()));
        if ((r.updated || 0) > (S.updated || 0)) { S = norm(r); saveLocal(); setSync('ok'); softRender(); }
        else if ((r.updated || 0) < (S.updated || 0)) { schedulePush(); }
        else setSync('ok');
      } else if (!(snap.metadata && snap.metadata.fromCache)) {
        if (S.updated) schedulePush();
        setSync('ok');
      }
    }, () => setSync('err'));
  } catch (e) { clearTimeout(slow); setSync('local'); }
}

/* ---------- ritmos ---------- */
function latestTest() { return S.tests.length ? S.tests.slice().sort((a, b) => a.d < b.d ? 1 : -1)[0] : null; }
function paces() {
  const t = latestTest(); if (!t) return null;
  const p = t.dist === 5 ? t.sec / 5 + 12 : t.sec / 10;
  return { p, easy: [p + 75, p + 105], tempo: [p + 10, p + 20], hm: [p + 15, p + 25], hard: [p - 3, p + 3], t };
}
const rg = r => `${mmss(r[0])}–${mmss(r[1])} /km`;
const paceDef = () => { const v = Number(S.profile.pace0 ?? DEFP.pace0); return v >= 240 && v <= 720 ? v : null; };
function easyRange() {
  const pc = paces(); if (pc) return { r: pc.easy, prov: false, p0: null };
  const p0 = paceDef(); return p0 ? { r: [p0, p0 + 45], prov: true, p0 } : null;
}
function durOf(s) { const er = easyRange(), pm = er ? (er.r[0] + er.r[1]) / 2 / 60 : 6.5; return Math.round((s.k === 'race' ? 21.1 : s.km) * pm); }
const GOAL = 7200, GOALP = GOAL / 21.0975;
const fmtT = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h + ':' + String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const predHM = t => t.sec * Math.pow(21.0975 / t.dist, 1.06);
const REF6 = 390; // dice que puede correr 6 km a 6:30
function testHTML(s) {
  const pc = paces();
  if (s.t.indexOf('5 km') >= 0 && !pc) return `<div class="pace">Referencia orientativa: si hoy puedes correr 6 km a ${mmss(REF6)}, el test de 5 km debería salir hacia <b>${mmss(REF6 - 25)}–${mmss(REF6 - 10)} /km</b> (${mmss(5 * (REF6 - 25))}–${mmss(5 * (REF6 - 10))}).<div class="small mute">Sal a ${mmss(REF6 - 10)} los dos primeros km, mantén y aprieta en el último. Es una estimación: el resultado real es el que vale.</div></div>`;
  if (pc && s.t.indexOf('10 km') >= 0) return `<div class="pace">Objetivo orientativo para 10 km: <b>${mmss(pc.p)}–${mmss(pc.p + 8)} /km</b> (${mmss(10 * pc.p)}–${mmss(10 * (pc.p + 8))}).<div class="small mute">Sale de tu último test. Sal 5-10 s más lento y ve a más en la segunda mitad.</div></div>`;
  return '';
}
function paceHTML(s) {
  if (s.k === 'test') return testHTML(s);
  if (!s.pz) return '';
  const pc = paces();
  if (!pc) {
    const er = easyRange();
    if ((s.pz === 'e' || s.pz === 'l') && er) return `<div class="pace">Ritmo suave: <b>${rg(er.r)}</b><div class="small mute">Provisional, a partir de tu ritmo suave actual (${mmss(er.p0)} /km, el que te deja hablar). Con el test del ${fmtS('2027-01-28')} lo calculo con tu resultado. Si notas que vas apretando, baja el ritmo: tienes que poder hablar.</div></div>`;
    return `<div class="pace">Para este tipo de sesión necesito tu test del ${fmtS('2027-01-28')}. Mientras, guíate por el esfuerzo: fuerte pero controlado, sin llegar a ir a tope.</div>`;
  }
  const f = D.fast[s.w];
  const map = {
    e: `Ritmo suave: <b>${rg(pc.easy)}</b>`,
    l: `Ritmo suave: <b>${rg(pc.easy)}</b>` + (f && s.k === 'long' ? ` · últimos ${f} km a ritmo de media: <b>${rg(pc.hm)}</b> (objetivo de carrera: ${mmss(GOALP)})` : ''),
    t: `Ritmo de tempo: <b>${rg(pc.tempo)}</b>`,
    h: `Ritmo de media maratón: <b>${rg(pc.hm)}</b> · objetivo de carrera: <b>${mmss(GOALP)} /km</b>`,
    f: `Ritmo de las series: <b>${rg(pc.hard)}</b>`,
    x: `Tramos rápidos: <b>${rg(pc.tempo)}</b> · tramos suaves: <b>${rg(pc.easy)}</b>`
  };
  return `<div class="pace">${map[s.pz]}<div class="small mute">Calculado con tu test del ${fmtS(pc.t.d)}.</div></div>`;
}

/* ---------- dieta: cálculo ---------- */
const DEFP = { kg: 53, cm: 158, age: 24, pace0: 420 };
const prof = () => ({ kg: S.profile.kg ?? DEFP.kg, cm: S.profile.cm ?? DEFP.cm, age: S.profile.age ?? DEFP.age });
function targets() {
  const p = prof(), kg = Number(p.kg), cm = Number(p.cm), age = Number(p.age);
  if (!(kg > 30 && kg < 250 && cm > 120 && cm < 230 && age > 14 && age < 90)) return null;
  const bmr = 10 * kg + 6.25 * cm - 5 * age - 161, mant = bmr * 1.55;
  return { kg, bmr, mant, prot: 1.8 * kg, fat: 0.9 * kg };
}
const kcalFor = (T, pct) => pct === 0 ? T.mant : Math.max(1500, T.mant * (1 + pct));
function sumMeals(day, mask) {
  const m = D.menu[day].m; let k = 0, pr = 0, c = 0, g = 0;
  m.forEach((x, i) => { if (mask & (1 << i)) { k += x.k; pr += x.p; c += x.c; g += x.g; } });
  return { k, pr, c, g };
}

/* ---------- pantallas ---------- */
/* ---------- día completo ---------- */
const hm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const fh = t => { t = ((Math.round(t) % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const ckGet = (d, k) => !!(S.chk[d] && S.chk[d][k]);
function ckSet(d, k, v) {
  if (v) { (S.chk[d] = S.chk[d] || {})[k] = 1; }
  else if (S.chk[d]) { delete S.chk[d][k]; if (!Object.keys(S.chk[d]).length) delete S.chk[d]; }
}
const RT = id => X.routines.find(r => r.id === id);
const rtMin = r => Math.round(r.steps.reduce((a, s) => a + s[1], 0) / 60);
const waterGoal = d => (D.menu[dow(d)].k >= 2000 ? 10 : 8);
const icon = n => ({
  play: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7"/><path d="M12 13V9M9 3h6"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM19 19v2H6"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.5 11h10L20 7H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
  scale: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 10a4.5 4.5 0 0 1 7 0M12 10l1.5-2"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>',
  stretch: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><path d="M12 8v6M12 14l-4 6M12 14l4 6M6 11l6-3 6 3"/></svg>',
  bed: '<svg viewBox="0 0 24 24"><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-8v5"/></svg>'
}[n] || '');

const WDEF = d => (d < 5 ? ['09:00', '17:00'] : null);
function workPattern() { const w = S.profile.work || {}, o = {}; for (let i = 0; i < 7; i++) o[i] = (i in w) ? w[i] : WDEF(i); return o; }
function workOf(d) {
  const ov = S.wk[d]; let x;
  if (ov) x = ov === 'off' ? null : ov; else x = workPattern()[dow(d)];
  if (!x) return null;
  const a = hm(x[0]), b = hm(x[1]); return a != null && b != null && b > a ? { s: a, e: b } : null;
}
function dayPlan(d) {
  const wd = dow(d), s = SES.get(d), M = D.menu[wd], P = S.profile, it = [], race = d === RACE, W = workOf(d);
  const hard = !!s && s.k !== 'easy';
  const dawn = P.dawn !== false;
  const dur = s ? durOf(s) : 0;
  const buf = Number(P.buf) > 0 ? Number(P.buf) : 60;
  let R = null, evening = false;
  if (s) {
    if (race) R = 570;
    else {
      R = dawn ? Math.min(570, Math.max(360, Math.round((sunTimes(d).rise - 15) / 15) * 15)) : hard ? (hm(P.runH) ?? 570) : (hm(P.runE) ?? 420);
      if (W && dawn) {
        const latest = Math.floor((W.s - buf - 25 - dur) / 15) * 15;
        if (R > latest) { if (latest >= 360) R = latest; else { evening = true; R = Math.ceil((W.e + 60) / 15) * 15; } }
      }
    }
  }
  const bed = hm(P.bed) ?? 1380;
  const hasPre = /^Antes/.test(M.m[0].n);
  const wake0 = W ? Math.min(450, W.s - 120) : 450;
  let comT = 840, merT = 1050, cenT = Math.min(1260, bed - 120);
  if (W && W.s < 840 && W.e > 780) comT = Math.min(870, Math.max(720, Math.round((W.s + 240) / 15) * 15));
  if (W && merT >= W.s && merT < W.e) merT = (W.e - merT <= 90) ? W.e + 15 : 960;
  if (evening) cenT = Math.max(cenT, R + dur + 60);
  const early = dawn && !race && !evening;
  let mt;
  if (hasPre) { const pre = R != null ? R - (early ? 60 : 120) : 480, post = R != null ? R + dur + 20 : 600; mt = [pre, post, Math.max(comT, post + 120), cenT]; }
  else if (s && evening) mt = [wake0 + 30, comT, R - 60, cenT];
  else if (s) mt = hard && !early ? [R - (race ? 180 : 150), comT, merT, cenT] : [R + dur + 30, comT, merT, cenT];
  else mt = [wake0 + 30, comT, merT, cenT];
  const wake = s && !evening ? (early ? R - (hasPre ? 80 : 60) : hard || hasPre ? mt[0] - 15 : R - 60) : wake0;
  const tm = SES.get(add(d, 1));

  if (W || !S.wk[d] || S.wk[d] === 'off') it.push({ t: W ? W.s : 540, key: 'work', kind: 'work', title: W ? 'Trabajo' : 'Día sin trabajo', sub: W ? `${fh(W.s)} – ${fh(W.e)}` : 'Toca para añadir horario hoy', opt: true, W });
  it.push({ t: wake, key: 'wake', kind: 'wake', title: 'Levántate', sub: 'Un vaso de agua, luz natural y 5 minutos para despertarte' });
  it.push({ t: wake + 5, key: 'water', kind: 'water', title: 'Agua del día', sub: '' });
  if (wd === 0 && d >= PLAN1) it.push({ t: wake + 10, key: 'peso', kind: 'link', go: 'progreso', cta: 'Registrar peso', title: 'Pésate en ayunas', sub: 'Una vez por semana, mismo día y misma hora', auto: S.weights.some(w => w.d === d) });
  if (wd === 0 && d >= PLAN1 && weekOf(d) % 2 === 0) it.push({ t: wake + 12, key: 'cintura', kind: 'link', go: 'progreso', cta: 'Registrar cintura', title: 'Mide la cintura', sub: 'Cada dos semanas, a la altura del ombligo', opt: true, auto: S.weights.some(w => w.d === d && w.waist) });
  if (wd === 0 && d >= PLAN1 && dnum(d) <= 7) it.push({ t: wake + 14, key: 'foto', kind: 'chk', title: 'Foto del mes', sub: 'Mismo sitio, misma luz y misma ropa', opt: true });
  if (s) {
    if (!race && (!hasPre || freeEat(d)) && (!hard || early || evening)) it.push({ t: R - 35, key: 'pre', kind: 'chk', title: hard ? 'Tostada con miel y plátano' : 'Algo ligero antes de salir', sub: hard ? 'En series, tempo o tirada larga no salgas en ayunas: 40-60 minutos antes' : 'Un plátano o una tostada pequeña, 30-45 minutos antes', opt: !hard });
    it.push({ t: R - 15, key: 'warm', kind: 'routine', rid: 'warm', title: 'Calentamiento', sub: rtMin(RT('warm')) + ' min' });
    it.push({ t: R, key: 'run', kind: 'run', title: s.t, sub: (s.k === 'race' ? '21,1' : dec(s.km)) + ' km', opt: s.opt, note: evening ? 'Con tu horario no cabe correr antes del trabajo, así que hoy toca después. Con poca luz: chaleco reflectante o frontal.' : (W && R + dur + 15 > W.s && R < W.e ? 'Esta hora coincide con tu horario de trabajo: cambia la hora de salir o el horario de hoy.' : '') });
    it.push({ t: R + dur + 3, key: 'stretch', kind: 'routine', rid: 'stretch', title: 'Estiramientos', sub: rtMin(RT('stretch')) + ' min' });
    if (hard && !hasPre && !early) it.push({ t: R + dur + 30, key: 'recup', kind: 'chk', title: 'Recuperación', sub: 'Bebe agua y come algo con proteína en la hora siguiente', opt: true });
  } else {
    it.push({ t: W ? W.e + 60 : 660, key: 'paseo', kind: 'chk', title: 'Paseo de 30-45 minutos', sub: 'A paso cómodo. Es descanso activo', opt: true });
  }
  if (freeEat(d)) it.push({ t: comT, key: 'libre', kind: 'chk', title: 'Comida libre en Madrid', sub: 'Hasta el 13 de enero no hay menú: come con normalidad. Intenta que cada comida lleve proteína (huevo, pescado, carne, legumbres o lácteos) y algo de verdura o fruta, bebe agua y no te saltes comidas. Si mañana hay tirada larga, cena arroz, pasta o patata. El menú y la compra empiezan el 14 de enero.' });
  else M.m.forEach((m, i) => {
    let title = early && hasPre ? m.n.replace('2 h antes', '1 h antes') : m.n, sub = m.k + ' kcal';
    if (race && i === 0) { title = 'Desayuno de carrera'; sub = 'El que ensayaste, 3 horas antes'; }
    it.push({ t: mt[i], key: 'm' + i, kind: 'meal', i, title, sub, racebf: race && i === 0 });
  });
  const mobT = Math.max(1140, W ? W.e + 60 : 0), pc = !s && (wd === 1 || wd === 6) && d >= PLAN1 && weekOf(d) <= 35 ? pilClass(wd, weekOf(d)) : null, pil = !!pc && mobT + pc.m + 15 <= cenT;
  if (pil) it.push({ t: mobT, key: 'pilates', kind: 'chk', title: 'Pilates · ' + pc.t + ' · ' + pc.m + ' min', opt: wd === 6, sub: 'En Alo: Browse › Classes, busca «' + pc.t + '» (Bianca Wise, ' + pc.l + (pc.p ? ', del programa ' + pc.p : '') + '). ' + pc.m + ' minutos, ' + pc.x + '. ' + (wd === 6 ? 'Es opcional: ayer hiciste la tirada larga. Si estás cargada, déjalo.' : 'Si hoy notas molestias o vas muy cansada, elige otra de tu filtro (30-60 min, Moderate o Intermediate, sin material) o sáltalo.') });
  if (!s || hard) it.push({ t: !s ? mobT + (pil ? Math.ceil((pc.m + 5) / 5) * 5 : 0) : Math.max(R + dur + 150, 1140), key: s ? 'foam' : 'mob', kind: 'routine', rid: s ? 'foam' : 'mob', title: s ? 'Rodillo y pelota' : 'Movilidad', sub: rtMin(RT(s ? 'foam' : 'mob')) + ' min', opt: !!s });
  if (tm) it.push({ t: cenT + 45, key: 'ropa', kind: 'chk', title: 'Deja lista la ropa de mañana', sub: `Mañana: ${tm.t} (${tm.k === 'race' ? '21,1' : dec(tm.km)} km). Zapatillas, reloj cargado y ropa a mano`, opt: tm.opt });
  if (wd === 6 && d < RACE && !freeEat(d)) it.push({ t: cenT - 360, key: 'compra', kind: 'link', go: 'compra', cta: 'Abrir la lista de la compra', title: 'Compra de la semana', sub: 'Revisa la lista y compra para lunes-domingo' });
  if (d >= SKIN1 && d <= RACE && !race) {
    const sw = skinWeek(d), tAm = Math.min(s ? R + dur + 40 : wake0 + 25, W ? W.s - 40 : 99999);
    it.push({ t: Math.max(tAm, wake + 15), key: 'skinam', kind: 'chk', title: 'Skincare de mañana', sub: '', steps: ['Limpieza: agua tibia, o Etude SoonJung Whip Cleanser si te levantas con grasa.', '147: solo si notas tirantez, y solo en las zonas secas.', 'Relief Sun SPF50+: dos dedos para cara y cuello. Espera unos minutos.', 'Maquillaje.'] });
    const sal = d >= SAL1 && (wd === 0 || wd === 3), sal2 = d >= add(SAL1, 14) && (wd === 2 || wd === 4), first = d === SAL1;
    const st = [];
    if (sw >= 2) st.push('Beauty of Joseon Radiance Cleansing Balm: masajea con la cara y las manos secas 30 a 60 segundos, añade agua hasta que se vuelva lechoso y aclara.');
    st.push('Etude Whip Cleanser: 30 segundos, aclara y seca sin frotar.');
    if (sal || sal2) st.push('Salicílico: capa fina en nariz, frente y barbilla, con la piel bien seca. Evita ojos y labios.');
    st.push('147: en las zonas secas. Nada en nariz, frente ni barbilla.');
    const k0 = diff(SKIN1, d), note = k0 === 0 ? 'Semana 1 de skincare: de noche solo el Etude. El bálsamo entra dentro de una semana.' : k0 === 7 ? 'Semana 2: desde hoy usas también el bálsamo. El salicílico entra la semana que viene.' : k0 === 14 ? 'Semana 3: el salicílico empieza el ' + fmtL(SAL1) + ' (lunes y jueves).' : first ? 'Primer día de salicílico. Si ya lo usabas sin problemas, no lo pares. Haz la foto de antes (más abajo).' : sal2 ? 'Opcional: solo si llevas 2 semanas de salicílico sin picor ni descamación. Si has notado algo, sigue con lunes y jueves.' : sal && d === add(SAL1, 14) ? 'Si en estas 2 semanas no ha habido picor ni descamación, desde esta semana puedes subir a lunes, miércoles y viernes (los miércoles y viernes salen como opcionales).' : '';
    const tN = Math.min(bed - 35, Math.max(bed - 60, cenT + 50));
    it.push({ t: tN, key: 'skinpm', kind: 'chk', title: 'Skincare de noche' + (sal || sal2 ? ' · con salicílico' : ''), opt: !sal && sal2, sub: '', steps: st, note, tip: sal || sal2 ? 'Si notas picor, escozor o descamación, pausa el salicílico unos días y vuelve a empezar más espaciado.' : '' });
    if (first) it.push({ t: tN + 5, key: 'skinfoto0', kind: 'chk', title: 'Foto de antes: puntos negros', sub: 'Sin maquillaje, con luz natural o la misma luz siempre, de frente y de cerca (nariz y barbilla). Guárdala en tu álbum de Fotos: la compararás dentro de 6 semanas.' });
    if (d === add(SAL1, 42)) it.push({ t: tN + 5, key: 'skinfoto1', kind: 'chk', title: 'Foto de después: puntos negros', sub: 'Hazla igual que la de antes (misma luz, mismo ángulo, sin maquillaje) y compárala con la del ' + fmtL(SAL1) + '. Si ves poca mejoría, repite a las 8 semanas antes de cambiar nada.' });
    if (d === add(SAL1, 56)) it.push({ t: tN + 5, key: 'skinfoto2', kind: 'chk', title: 'Foto a las 8 semanas', opt: true, sub: 'Solo si a las 6 semanas aún no tenías claro el cambio. Misma luz y ángulo que la primera.' });
  }
  it.push({ t: bed - 45, key: 'close', kind: 'close', title: 'Cierre del día', sub: 'Cómo te has sentido' });
  it.push({ t: bed - 20, key: 'sleepr', kind: 'routine', rid: 'sleep', title: 'Rutina para dormir', sub: rtMin(RT('sleep')) + ' min', opt: true });
  it.push({ t: bed, key: 'bed', kind: 'chk', title: 'A dormir', sub: 'Objetivo: 7-8 horas' });
  return it.sort((a, b) => a.t - b.t);
}
function isDone(x, d) {
  switch (x.kind) {
    case 'work': return false;
    case 'run': return !!S.done[d];
    case 'meal': return !!((S.meals[d] || 0) & (1 << x.i));
    case 'water': return (S.water[d] || 0) >= waterGoal(d);
    case 'close': return !!(S.log[d] && S.log[d].energy);
    case 'link': return !!x.auto || ckGet(d, x.key);
    default: return ckGet(d, x.key);
  }
}
function dayScore(d) {
  const pl = dayPlan(d).filter(x => !x.opt), n = pl.length;
  const k = pl.filter(x => isDone(x, d)).length;
  return { k, n, pct: n ? k / n : 0 };
}
function tlBody(x, d) {
  const s = SES.get(d), wd = dow(d), M = D.menu[wd], L = S.log[d] || {};
  if (x.kind === 'work') {
    const W = x.W, a = W ? fh(W.s) : '09:00', b = W ? fh(W.e) : '17:00';
    return `<div class="stack"><div class="grid2"><label class="f">Entrada<input type="time" id="wk-s" data-date="${d}" value="${a}"></label><label class="f">Salida<input type="time" id="wk-e" data-date="${d}" value="${b}"></label></div>
      <div class="row wrap">${W ? `<button class="btn ghost sm" data-act="wkoff" data-date="${d}">Hoy no trabajo</button>` : `<button class="btn ghost sm" data-act="wkon" data-date="${d}">Hoy sí trabajo</button>`}${S.wk[d] ? `<button class="btn ghost sm" data-act="wkreset" data-date="${d}">Volver al horario habitual</button>` : ''}</div><p class="small mute">El cambio solo afecta a este día. El horario habitual está en Rutinas › Mis horarios.</p></div>`;
  }
  if (x.kind === 'run') {
    const dn = S.done[d], km = s.k === 'race' ? '21,1' : dec(s.km), su = sunTimes(d), dk = x.t < su.rise - 15 || x.t + durOf(s) > su.set + 15;
    return `${x.note ? `<div class="alert small" style="margin-bottom:8px">${esc(x.note)}</div>` : ''}${dk ? '<div class="alert small" style="margin-bottom:8px">Con esta hora saldrás con poca luz (amanecer ' + fh(su.rise) + ', atardecer ' + fh(su.set) + '). Chaleco reflectante o frontal, y mejor por zona iluminada.</div>' : ''}<p class="note">${esc(s.n)}</p>${paceHTML(s) ? `<div style="margin-top:8px">${paceHTML(s)}</div>` : ''}
      ${dn ? `<label class="f" style="margin-top:10px">Km reales (opcional)<input type="text" inputmode="decimal" id="km-real" data-date="${d}" value="${dn.k ?? ''}" placeholder="${km.replace(',', '.')}"></label>` : ''}`;
  }
  if (x.kind === 'meal') {
    const m = M.m[x.i];
    return `<ul class="list">${m.i.map(a => `<li>${esc(a[0])}</li>`).join('')}</ul>${x.racebf ? '<p class="small mute" style="margin-top:6px">Hoy cambia el desayuno por el de carrera. Lo que sigue en el menú, normal.</p>' : ''}${recBtn(wd, x.i)}`;
  }
  if (x.kind === 'water') {
    const goal = waterGoal(d), wn = S.water[d] || 0;
    return `<p class="small mute">${dec(wn * 0.3)} de ${dec(goal * 0.3)} litros · vasos de 300 ml</p><div class="water" style="margin-top:8px;grid-template-columns:repeat(${goal / 2},1fr)">${Array.from({ length: goal }, (_, i) => `<button data-act="water" data-date="${d}" data-n="${i + 1}" aria-pressed="${wn > i}" aria-label="${i + 1} vasos">${i + 1}</button>`).join('')}</div>`;
  }
  if (x.kind === 'routine') {
    const r = RT(x.rid);
    return `<p class="small mute">${esc(r.desc)}</p><button class="btn sm" data-act="play" data-id="${r.id}" data-date="${d}" style="margin-top:8px">Empezar · ${rtMin(r)} min</button>`;
  }
  if (x.kind === 'link') return `<button class="btn ghost sm" data-act="${x.go === 'compra' ? 'gocompra' : 'tab'}" data-tab="${x.go}">${esc(x.cta)}</button>`;
  if (x.kind === 'wake') return `<label class="f">Horas dormidas anoche (opcional)<input type="text" inputmode="decimal" id="lg-sleep" data-date="${d}" value="${L.sleep ?? ''}" placeholder="7,5"></label>`;
  if (x.kind === 'close') {
    const ch = (arr, cur, a) => arr.map(o => `<button class="pill2" data-act="${a}" data-date="${d}" data-v="${o[0]}" aria-pressed="${cur === o[0]}">${o[1]}</button>`).join('');
    return `<div class="stack"><div><div class="small mute">Energía de hoy</div><div class="seg2">${ch([[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], L.energy, 'energy')}</div></div>
      <div><div class="small mute">Molestias</div><div class="seg2 s3">${ch([['no', 'Ninguna'], ['leve', 'Leves'], ['fuerte', 'Fuertes']], L.pain, 'pain')}</div></div>
      ${L.pain === 'fuerte' ? '<div class="alert small">Si el dolor es agudo, dura más de unos días o te cambia la forma de caminar, para y consulta. Mira "Dolor: ¿sigo o paro?" en Rutinas.</div>' : ''}</div>`;
  }
  if (x.steps) return `${x.note ? `<p class="small mute" style="margin-bottom:6px">${esc(x.note)}</p>` : ''}<ol class="list" style="list-style:decimal;padding-left:20px">${x.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>${x.tip ? `<p class="small mute" style="margin-top:6px">${esc(x.tip)}</p>` : ''}`;
  return x.sub ? `<p class="small mute">${esc(x.sub)}</p>` : '';
}
function chkBtn(x, d, done) {
  const lab = esc(x.title);
  if (x.kind === 'run') return `<button class="chk" data-act="done" data-date="${d}" aria-pressed="${done}" aria-label="Marcar sesión hecha">${CHECK}</button>`;
  if (x.kind === 'meal') return `<button class="chk" data-act="meal" data-date="${d}" data-i="${x.i}" aria-pressed="${done}" aria-label="Marcar ${lab}">${CHECK}</button>`;
  if (x.kind === 'water') return `<button class="chk" data-act="waterall" data-date="${d}" aria-pressed="${done}" aria-label="Agua completa">${CHECK}</button>`;
  if (x.kind === 'work') return `<span class="wkdot" aria-hidden="true"></span>`;
  if (x.kind === 'close' || (x.kind === 'link' && x.auto)) return `<span class="chk" aria-pressed="${done}" aria-hidden="true">${CHECK}</span>`;
  return `<button class="chk" data-act="tick" data-date="${d}" data-key="${x.key}" aria-pressed="${done}" aria-label="Marcar ${lab}">${CHECK}</button>`;
}
function focusOf(pl, d) {
  const fk = V.focus[d], f = fk && pl.find(i => i.key === fk);
  if (f) return f;
  const td = todayISO(), now = new Date().getHours() * 60 + new Date().getMinutes();
  const todo = pl.filter(i => !i.opt && !isDone(i, d));
  if (d === td) return todo.find(i => i.t >= now - 20) || todo[0] || null;
  return todo[0] || null;
}
const s_k = d => { const s = SES.get(d); return s ? s.k : 'rest'; };
/* ---------- luz solar en Copenhague ---------- */
function eu(y, m, d) { // horario de verano UE (último domingo de marzo a último de octubre)
  const last = mo => { const x = new Date(Date.UTC(y, mo + 1, 0)); return x.getUTCDate() - x.getUTCDay(); };
  const a = last(2), b = last(9); const v = m * 100 + d;
  return v >= 300 + a && v < 900 + 100 + b ? 120 : 60;
}
function sunTimes(iso) {
  const [y, m, d] = iso.split('-').map(Number), r = Math.PI / 180, lat = 55.676, lon = 12.568;
  const doy = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1, g = 2 * Math.PI / 365 * (doy - 1 + 0.0);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(lat * r) * Math.cos(de)) - Math.tan(lat * r) * Math.tan(de)) / r;
  const off = eu(y, m, d);
  return { rise: 720 - 4 * (lon + ha) - eq + off, set: 720 - 4 * (lon - ha) - eq + off };
}
function kcalInner(d) {
  const wd = dow(d), M = D.menu[wd], mask = S.meals[d] || 0;
  const eaten = sumMeals(wd, mask), pct = Math.round(100 * eaten.k / M.k), di = dietInfo(d), T = targets();
  let tgt = '';
  if (d < DIET) tgt = `<div class="alert info small">La dieta empieza el ${fmtL(DIET)}. Hasta entonces puedes ir probando el menú.</div>`;
  else if (!T) tgt = `<div class="alert info small">Pon tu peso, altura y edad en <button class="lnk" data-act="gocal">Comer › Calorías</button> para ver cuántas calorías te tocan.</div>`;
  else {
    const goal = kcalFor(T, di.pct), delta = goal - M.k, u = Math.round(Math.abs(delta) / 85);
    tgt = `<div class="alert info small"><b>Objetivo de hoy: ≈ ${int(Math.round(goal / 10) * 10)} kcal</b> (Fase ${di.n} · ${di.name}${di.tag ? ' · ' + di.tag : ''}). El menú aporta ${int(M.k)}.` +
      (Math.abs(delta) > 120 ? ` ${delta > 0 ? `Añade ≈ ${int(Math.round(delta / 10) * 10)} kcal` : `Quita ≈ ${int(Math.round(-delta / 10) * 10)} kcal`}: unas ${u} cucharadas de aceite o rebanadas de pan.` : ' Casi clavado: sigue el menú tal cual.') + '</div>';
  }
  return `<div class="stack"><div class="row between"><b>Comida de hoy</b><span class="chip">${int(eaten.k)} / ${int(M.k)} kcal</span></div>
    <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>${tgt}
    <div class="macros"><span>Proteína <b>${M.p} g</b></span><span>Hidratos <b>${M.c} g</b></span><span>Grasa <b>${M.g} g</b></span></div></div>`;
}
function quickTiles() {
  const q = [['book', 'Recetas', 'rec', ''], ['cart', 'Compra', 'gocompra', ''], ['scale', 'Peso', 'tab', 'progreso']];
  return `<div class="quick">${q.map(t => `<button data-act="${t[2]}" ${t[2] === 'play' ? `data-id="${t[3]}" data-date="${clamp(todayISO(), START, RACE)}"` : t[2] === 'tab' ? `data-tab="${t[3]}"` : ''}>${icon(t[0])}<span>${t[1]}</span></button>`).join('')}</div>`;
}
function nextCard(d) {
  const n = SESS.find(s => s.d > d && !s.opt);
  if (!n) return '';
  return `<button class="dayrow k-${n.k}" data-act="goto" data-date="${n.d}" style="grid-template-columns:1fr auto"><div><div class="small mute">Siguiente sesión · ${fmtD(n.d)}</div><b>${esc(n.t)}</b></div><span class="num" style="font-size:1.3rem">${n.k === 'race' ? '21,1' : dec(n.km)} km</span></button>`;
}
function pilOf(d) {
  if (SES.get(d)) return null;
  const wd = dow(d), w = weekOf(d);
  if ((wd !== 1 && wd !== 6) || d < PLAN1 || w > 35) return null;
  const x = dayPlan(d).find(i => i.key === 'pilates');
  return x ? { c: pilClass(wd, w), opt: wd === 6, done: ckGet(d, 'pilates') } : null;
}
function weekStrip(d) {
  const m = add(d, -dow(d)), td = todayISO();
  return `<div class="wnav"><button class="wa" data-act="day" data-n="-7" aria-label="Semana anterior">‹</button><div class="wstrip" role="group" aria-label="Días de la semana">${Array.from({ length: 7 }, (_, n) => {
    const x = add(m, n), s = SES.get(x), off = x < START || x > RACE, pl = off ? null : pilOf(x);
    const ok = s ? S.done[x] : pl && pl.done, miss = s && !ok && x < td && !s.opt;
    const mark = ok ? '✓' : miss ? '–' : '';
    return `<button class="wd ${x === d ? 'sel' : ''} ${x === td ? 'tdy' : ''} ${s ? 'k-' + s.k : pl ? 'k-pil' : ''} ${ok ? 'dn' : ''}" ${off ? 'disabled' : `data-act="goto" data-date="${x}"`} aria-label="${fmtL(x)}" ${x === d ? 'aria-current="date"' : ''}><span>${'LMXJVSD'[n]}</span><b class="num">${dnum(x)}</b><i>${off ? '' : mark}</i></button>`;
  }).join('')}</div><button class="wa" data-act="day" data-n="7" aria-label="Semana siguiente">›</button></div>`;
}
function rowHTML(x, d, nextKey) {
  const done = isDone(x, d), key = 'row' + d + x.key, nx = x.key === nextKey, sub = x.kind === 'chk' || x.kind === 'wake' ? '' : x.sub;
  const kc = x.kind === 'run' ? ` k-${s_k(d)}` : '';
  return `<div class="it ${done ? 'done' : ''} ${nx ? 'next' : ''}${kc}"><span class="t num">${fh(x.t)}</span>
    <details data-key="${key}" ${op(key, nx)}><summary><span class="ttl"><b>${esc(x.title)}</b>${sub ? `<span class="small mute">${esc(sub)}</span>` : ''}</span>${nx ? '<span class="nxt">Siguiente</span>' : ''}</summary><div class="ib">${tlBody(x, d)}</div></details>${chkBtn(x, d, done)}</div>`;
}
function viewHoy() {
  const d = V.date, td = todayISO();
  let banner = '';
  if (td < START) banner = `<div class="alert info"><b>Tu plan empieza el ${fmtL(START)}</b> (faltan ${diff(td, START)} días). Esto es lo que te espera el primer día; la dieta empieza el ${fmtL(DIET)}.</div>`;
  else if (td > RACE) banner = `<div class="alert info">La media maratón fue el ${fmtL(RACE)}. Aquí queda todo tu plan.</div>`;
  const di = dietInfo(d), sc = dayScore(d), pl = dayPlan(d), nx = focusOf(pl, d), s = SES.get(d), w = weekOf(d);
  const opts = pl.filter(x => x.opt && x.kind !== 'work' && x.key !== (nx && nx.key)), shown = pl.filter(x => !x.opt || x.kind === 'work' || V.showOpt || (nx && x.key === nx.key));
  const pld = pilOf(d), head = s ? `${KIND[s.k]}${s.opt ? ' (opcional)' : ''} · ${s.t} · ${s.k === 'race' ? '21,1' : dec(s.km)} km` : pld ? `Día de pilates${pld.opt ? ' (opcional)' : ''} · ${pld.c.m} min` : 'Descanso';
  const M = D.menu[dow(d)], T = targets(), eaten = sumMeals(dow(d), S.meals[d] || 0).k;
  const goalK = T && d >= DIET ? Math.round(kcalFor(T, di.pct) / 10) * 10 : M.k;
  return `${banner}
  ${weekStrip(d)}
  <div class="dayh"><h1>${fmtL(d)}</h1><div class="sub k-${s ? s.k : pld ? 'pil' : 'rest'}"><b>${esc(head)}</b></div>
    ${d !== td && td >= START && td <= RACE ? '<button class="lnk" data-act="today">Volver a hoy</button> · ' : ''}<div class="small mute" style="display:inline">${d === td ? 'Hoy' : d < td ? 'Hace ' + diff(d, td) + (diff(d, td) === 1 ? ' día' : ' días') : 'En ' + diff(td, d) + (diff(td, d) === 1 ? ' día' : ' días')} · semana ${w} · ${phaseTr(w).toLowerCase()}${DELOAD.has(w) ? ' fácil' : ''}${di.n ? ' · dieta fase ' + di.n : ''} · amanecer ${fh(sunTimes(d).rise)}, atardecer ${fh(sunTimes(d).set)}</div></div>
  <div class="prog"><div class="bar thin" role="progressbar" aria-valuenow="${Math.round(sc.pct * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(sc.pct * 100)}%"></i></div><span class="small mute">${sc.k} de ${sc.n}</span></div>
  <div class="its">${shown.map(x => rowHTML(x, d, nx && nx.key)).join('')}</div>
  ${opts.length ? `<button class="lnk opt" data-act="showopt">${V.showOpt ? 'Ocultar' : 'Mostrar'} opcionales (${opts.length})</button>` : ''}
  ${freeEat(d) ? '' : `<details class="sec flat" data-key="kc${d}" ${op('kc' + d, 0)}><summary><span>Calorías</span><b class="num">${int(eaten)} / ${int(goalK)}</b></summary>${kcalInner(d)}</details>`}
  ${quickTiles()}
  ${nextCard(d)}
  <p class="small mute" style="text-align:center">${S.profile.dawn !== false ? 'Sales al amanecer' : 'Horario fijo'}${workOf(d) ? ' · trabajas ' + fh(workOf(d).s) + '-' + fh(workOf(d).e) : ''} · <button class="lnk" data-act="gosettings">Cambiar horarios</button></p>`;
}

function viewSemana() {
  const w = V.week, a = weekStart(w), b = weekEnd(w), td = todayISO();
  const ss = weekSess(w), plan = weekKm(w);
  const done = ss.filter(s => S.done[s.d]).reduce((x, s) => x + (S.done[s.d].k || s.km), 0);
  const req = ss.filter(s => !s.opt), nd = req.filter(s => S.done[s.d]).length;
  const days = []; for (let i = a; i <= b; i = add(i, 1)) days.push(i);
  const rows = days.map(i => {
    const s = SES.get(i), mask = S.meals[i] || 0, n = D.menu[dow(i)].m.length;
    const dots = Array.from({ length: n }, (_, j) => `<i class="${mask & (1 << j) ? 'on' : ''}"></i>`).join('');
    const pl = pilOf(i), ok = s ? S.done[i] : pl && pl.done, miss = s && !ok && i < td && !s.opt;
    const st = s || pl ? `<span class="state ${ok ? 'ok' : miss ? 'miss' : ''}" aria-label="${ok ? 'hecha' : miss ? 'sin hacer' : 'pendiente'}">${ok ? CHECK : ''}</span>` : '';
    return `<button class="dayrow k-${s ? s.k : pl ? 'pil' : 'rest'} ${s || pl ? '' : 'rest'} ${i === td ? 'today' : ''}" data-act="goto" data-date="${i}">
      <div class="d">${DS[dow(i)]}<b>${dnum(i)}</b></div>
      <div><div style="font-weight:700">${s ? esc(s.t) : pl ? 'Pilates' + (pl.opt ? ' suave' : '') : 'Descanso'}</div><div class="small mute">${s ? KIND[s.k] + (s.opt ? ' · opcional' : '') + ' · ' + (s.k === 'race' ? '21,1' : dec(s.km)) + ' km' : pl ? esc(pl.c.t) + ' · ' + pl.c.m + ' min' + (pl.opt ? ' · opcional' : '') : 'Paseo opcional'}</div><div class="dots" title="Comidas marcadas">${dots}</div></div>${st}</button>`;
  }).join('');
  const notes = [];
  if (DELOAD.has(w)) notes.push('Semana fácil: menos kilómetros para asimilar el trabajo anterior.');
  if (ss.some(s => s.k === 'test')) notes.push('Esta semana hay test. Descansa bien el día antes.');
  if (w === 37) notes.push('Semana de carrera: todo suave y corto. Prepara dorsal, ropa y desayuno.');
  const di = dietInfo(a < DIET ? DIET : a);
  if (maintWeeks.has(w) && w >= 5) notes.push('Dieta: esta semana vuelves a calorías de mantenimiento.');
  return `<div class="daynav"><button class="iconbtn" data-act="week" data-n="-1" aria-label="Semana anterior" ${w <= 0 ? 'disabled style="opacity:.35"' : ''}>‹</button>
    <div class="t"><b>${w === 0 ? 'Arranque' : 'Semana ' + w}</b><span class="small mute">${fmtS(a)} – ${fmtS(b)} · fase ${phaseTr(w).toLowerCase()}</span></div>
    <button class="iconbtn" data-act="week" data-n="1" aria-label="Semana siguiente" ${w >= 37 ? 'disabled style="opacity:.35"' : ''}>›</button></div>
  <div class="tiles"><div class="tile"><b>${req.length ? nd + '/' + req.length : '–'}</b><span>sesiones hechas</span></div><div class="tile"><b>${dec(plan)}</b><span>km planificados</span></div><div class="tile"><b>${dec(done)}</b><span>km hechos</span></div></div>
  ${notes.map(n => `<div class="alert info small">${esc(n)}</div>`).join('')}
  <div class="stack">${rows}</div>
  <p class="foot">Los puntos bajo cada día son las comidas marcadas. Toca un día para abrirlo.</p>`;
}

function barChart() {
  const W = 380, H = 130, L = 8, bw = (W - L * 2) / 38, cw = weekOf(clamp(todayISO(), START, RACE));
  const mx = 45, bars = [];
  for (let w = 0; w <= 37; w++) {
    const plan = weekKm(w), ok = weekSess(w).filter(s => S.done[s.d]).reduce((x, s) => x + (S.done[s.d].k || s.km), 0);
    const x = L + w * bw, h = plan / mx * (H - 30), h2 = Math.min(ok, plan * 1.3) / mx * (H - 30);
    const cur = w === cw && todayISO() >= START && todayISO() <= RACE;
    bars.push(`<rect x="${(x + 1).toFixed(1)}" y="${(H - 18 - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="var(--surf2)" stroke="${cur ? 'var(--acc)' : 'none'}" stroke-width="1.5"/>`);
    if (ok > 0) bars.push(`<rect x="${(x + 1).toFixed(1)}" y="${(H - 18 - h2).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h2.toFixed(1)}" rx="2" fill="var(--acc)"/>`);
  }
  const lab = [0, 4, 8, 12, 16, 20, 24, 28, 32, 37].map(w => `<text x="${(L + w * bw + bw / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle">S${w}</text>`).join('');
  const grid = [10, 20, 30, 40].map(v => `<line class="grid" x1="${L}" x2="${W - L}" y1="${(H - 18 - v / mx * (H - 30)).toFixed(1)}" y2="${(H - 18 - v / mx * (H - 30)).toFixed(1)}"/><text x="${W - L}" y="${(H - 21 - v / mx * (H - 30)).toFixed(1)}" text-anchor="end">${v} km</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kilómetros por semana: gris planificados, verde hechos. Máximo 42 km en las semanas 31 y 34.">${grid}${bars.join('')}${lab}</svg>`;
}
function viewCal() {
  const td = todayISO(), cw = weekOf(clamp(td, START, RACE));
  const ms = MILES.map(m => { const n = diff(td, m[0]); const when = n > 0 ? `en ${n} días` : n === 0 ? 'hoy' : 'hecho'; return `<div class="ms"><div><b>${esc(m[1])}</b><div class="small mute">${fmtL(m[0])}</div></div><div class="when" style="color:${n < 0 ? 'var(--mute)' : 'var(--acc)'}">${when}</div></div>`; }).join('');
  const groups = [[0, 12, 'Fase 1 · Base'], [13, 24, 'Fase 2 · Construcción'], [25, 37, 'Fase 3 · Específica y puesta a punto']];
  const gh = groups.map(g => {
    let rows = '';
    for (let w = g[0]; w <= g[1]; w++) {
      const ss = weekSess(w), tags = [];
      if (DELOAD.has(w)) tags.push('fácil'); if (ss.some(s => s.k === 'test')) tags.push('test'); if (w === 33) tags.push('ensayo'); if (w === 37) tags.push('carrera');
      const dots = ss.filter(s => !s.opt).map(s => `<i class="${S.done[s.d] ? 'on' : ''}"></i>`).join('');
      rows += `<button class="weekrow ${w === cw && td >= START && td <= RACE ? 'cur' : ''}" data-act="gotoweek" data-w="${w}"><span class="w">${w === 0 ? 'S0' : 'S' + w}</span>
        <span><span class="small">${fmtS(weekStart(w))} – ${fmtS(weekEnd(w))}</span>${tags.length ? ' <span class="chip acc">' + tags.join(' · ') + '</span>' : ''}<span class="dots">${dots}</span></span>
        <span class="num" style="font-size:1.2rem;font-weight:700">${dec(weekKm(w))} km</span></button>`;
    }
    const gk = 'g' + g[0], isCur = cw >= g[0] && cw <= g[1];
    return `<details class="sec card" data-key="${gk}" ${op(gk, isCur ? 1 : 0)}><summary><h3>${g[2]}</h3></summary>${rows}</details>`;
  }).join('');
  const tot = SESS.filter(s => s.k !== 'race').reduce((a, s) => a + s.km, 0) + 21.1;
  return `<section class="card stack"><h2>Fechas clave</h2><div>${ms}</div></section>
  <section class="card stack"><div class="row between"><h2>Kilómetros por semana</h2><span class="small mute" style="white-space:nowrap">${int(tot)} km en total</span></div>${barChart()}
    <p class="small mute">Gris: planificado. Verde: hecho. El pico son 42 km en las semanas 31 y 34, y las semanas bajas (S4, S8…) son de descarga.</p></section>
  ${gh}
  <p class="foot">Toca una semana para ver sus días.</p>`;
}


const RECIPES = [
  { id: 'porridge', n: 'Porridge de avena con plátano', t: '5 min', ing: ['50 g de copos de avena', '200 ml de leche semidesnatada', '1 plátano', '15 g de nueces (los jueves, 1 cucharada de crema de cacahuete en su lugar)'],
    steps: ['Pon la avena y la leche en un cazo a fuego medio y remueve 3-4 minutos, hasta que espese.', 'Si prefieres no cocinar: mézclalas en un bote la noche anterior y déjalas en la nevera.', 'Sirve con el plátano en rodajas y las nueces troceadas (o la crema de cacahuete por encima).'], tip: 'Una pizca de canela lo endulza sin añadir azúcar.' },
  { id: 'pollo-arroz', n: 'Pollo a la plancha con arroz y verduras salteadas', t: '25 min', ing: ['150 g de pechuga de pollo', '90 g de arroz (crudo)', '200 g de verduras variadas (calabacín, pimiento, brócoli)', '1 cucharada de aceite de oliva', 'Sal, pimienta, ajo en polvo o pimentón'],
    steps: ['Cuece el arroz en agua con sal 12-15 minutos, según el paquete, y escúrrelo.', 'Corta las verduras en trozos medianos y saltéalas en una sartén con media cucharada de aceite 6-8 minutos.', 'Sazona el pollo, aplánalo un poco y hazlo a la plancha con el resto del aceite 5-6 minutos por lado, hasta que no quede rosa por dentro.', 'Sirve todo junto.'], tip: 'Cuece el doble de arroz y guarda la mitad en la nevera para otra comida (hasta 3 días).' },
  { id: 'tortilla', n: 'Tortilla de huevo con ensalada', t: '10 min', ing: ['Cena del lunes: 2 huevos, 150 g de ensalada, 2 rebanadas de pan integral, 1 tomate y 1 cucharada de aceite', 'Desayuno del domingo: 3 huevos (o 2 + 2 claras), 1 rebanada de pan integral, 1 tomate y 1 naranja'],
    steps: ['Bate los huevos con una pizca de sal.', 'Calienta una sartén antiadherente con una gota de aceite a fuego medio y vierte el huevo.', 'Cuando cuaje por abajo, dobla la tortilla y déjala 1 minuto más. Para más volumen, añade antes espinacas o champiñones salteados.', 'Aliña la ensalada con el resto del aceite y sirve con el pan y el tomate.'], tip: 'Las claras añaden proteína sin sumar casi calorías.' },
  { id: 'huevos-tostada', n: 'Tostadas con huevos revueltos y tomate', t: '8 min', ing: ['3 rebanadas de pan integral', '2 huevos', '1 tomate', '1 naranja', 'Sal y pimienta'],
    steps: ['Tuesta el pan.', 'Bate los huevos con sal y cuájalos en una sartén antiadherente a fuego bajo, removiendo, 1-2 minutos: mejor cremosos que secos.', 'Ralla o corta el tomate sobre las tostadas y pon encima los huevos.', 'Acompaña con la naranja.'], tip: 'Fuego bajo y sin dejar de remover: así quedan cremosos sin necesidad de aceite.' },
  { id: 'lentejas', n: 'Lentejas estofadas con verduras', t: '25 min (con lentejas cocidas)', ing: ['280 g de lentejas cocidas (de bote o hechas en casa)', '60 g de pavo en lonchas', '150 g de verdura o ensalada al lado', '1 cucharada de aceite de oliva', '1 zanahoria, ½ cebolla, ½ pimiento, 1 diente de ajo, laurel y pimentón'],
    steps: ['Pica la cebolla, la zanahoria y el pimiento y pocha con el aceite 8 minutos a fuego medio.', 'Añade el ajo y una cucharadita de pimentón, remueve 20 segundos y suma las lentejas escurridas, el laurel y un vaso de agua.', 'Cocina 10-12 minutos a fuego suave. Añade el pavo troceado al final.', 'Sirve con la ensalada.'], tip: 'Si las haces desde cero, 1 hora de cocción y rinden para varios días. Si usas bote, acláralas bien.' },
  { id: 'merluza', n: 'Merluza al horno con patata y brócoli', t: '30 min', ing: ['200 g de merluza o bacalao', '200 g de patata', '200 g de brócoli o judías verdes', '1 cucharada de aceite de oliva', 'Limón, ajo y perejil'],
    steps: ['Precalienta el horno a 200 °C. Cuece la patata en rodajas 15-20 minutos en agua con sal.', 'Pon el pescado en una bandeja con un poco de aceite, ajo laminado, perejil, sal y zumo de limón.', 'Hornea 12-15 minutos, hasta que se separe en láminas.', 'Cuece el brócoli al vapor o en agua 5-6 minutos y sirve todo con el resto del aceite.'], tip: 'Si el pescado es congelado, descongélalo en la nevera la noche anterior.' },
  { id: 'pasta-carne', n: 'Pasta integral con carne y tomate', t: '25 min', ing: ['Miércoles: 70 g de pasta integral (cruda), 150 g de ternera picada magra, 200 g de verduras, 1 cucharada de aceite', 'Sábado (tirada larga): 110 g de pasta (cruda), 150 g de pollo o ternera magra, 200 g de verduras, 1 cucharada de aceite, 15 g de frutos secos o queso rallado', 'Salsa: ½ cebolla, 1 diente de ajo, 200 g de tomate triturado, orégano'],
    steps: ['Pocha la cebolla y el ajo con el aceite 5 minutos. Sube el fuego y dora la carne desmenuzándola, 5 minutos.', 'Añade las verduras en trozos pequeños y el tomate. Cocina 10-12 minutos a fuego suave con orégano y sal.', 'Mientras, cuece la pasta según el paquete (unos 10 minutos) y mézclala con la salsa.', 'El sábado, si usas pollo, córtalo en dados y dóralo igual.'], tip: 'La carne picada magra suelta poca grasa: no hace falta escurrirla.' },
  { id: 'tostada-atun', n: 'Tostada de atún con tomate', t: '5 min', ing: ['1 rebanada de pan integral', '1 lata pequeña de atún al natural (80 g)', '100 g de tomate', '1 plátano (aparte)'],
    steps: ['Tuesta el pan.', 'Escurre el atún y mézclalo con el tomate troceado, sal y pimienta.', 'Pon la mezcla sobre la tostada y toma el plátano de postre.'], tip: 'Un poco de limón o mostaza le da mucho sabor sin calorías.' },
  { id: 'wok-tofu', n: 'Wok de tofu y verduras con arroz', t: '25 min', ing: ['150 g de tofu firme (o 2 huevos)', '250 g de verduras para wok (zanahoria, pimiento, col, setas)', '50 g de arroz (crudo)', '1 cucharada de aceite', '10 g de cacahuetes o anacardos', 'Salsa de soja, jengibre y ajo'],
    steps: ['Cuece el arroz 12-15 minutos y escúrrelo.', 'Seca el tofu con papel de cocina, córtalo en dados y dóralo en el aceite 5-6 minutos hasta que esté dorado. Resérvalo.', 'En la misma sartén, saltea las verduras a fuego fuerte 4-5 minutos con ajo y jengibre.', 'Vuelve a añadir el tofu, un chorrito de soja y los frutos secos; sirve con el arroz.'], tip: 'Con la soja ya no necesitas sal.' },
  { id: 'salmon', n: 'Salmón con patata asada y ensalada', t: '40 min', ing: ['Jueves (comida): 130 g de salmón, 250 g de patata o boniato, 150 g de ensalada, 1 cucharadita de aceite', 'Domingo (cena): 120 g de salmón, 300 g de verduras, 150 g de patata cocida, 1 cucharadita de aceite'],
    steps: ['Precalienta el horno a 200 °C. Corta la patata en gajos, ponla con sal, pimentón y la mitad del aceite, y hornea 30-35 minutos.', 'Haz el salmón a la plancha 3-4 minutos por lado con la piel hacia abajo primero, o 12 minutos al horno.', 'El domingo, hornea las verduras en la misma bandeja y sirve con la patata cocida.', 'Aliña la ensalada con limón y el resto del aceite.'], tip: 'El salmón ya es graso: casi no necesita aceite para hacerse.' },
  { id: 'salteado-pollo', n: 'Salteado de pollo con garbanzos y verduras', t: '20 min', ing: ['150 g de pechuga de pollo', '250 g de verduras (calabacín, pimiento, cebolla)', '160 g de garbanzos cocidos', '1 cucharada de aceite', 'Comino, pimentón, ajo y limón'],
    steps: ['Corta el pollo en tiras y sazónalo con comino, pimentón y sal.', 'Dóralo a fuego fuerte con la mitad del aceite 5-6 minutos y resérvalo.', 'Saltea las verduras con el resto del aceite 6-7 minutos.', 'Añade los garbanzos escurridos y el pollo, calienta 2 minutos y termina con zumo de limón.'], tip: 'Es un buen plato para hacer doble y llevar de táper.' },
  { id: 'aguacate', n: 'Tostadas con aguacate y huevos pochados', t: '10 min', ing: ['2 rebanadas de pan integral', '½ aguacate pequeño (50 g)', '2 huevos', '1 manzana', 'Sal, pimienta y unas gotas de limón'],
    steps: ['Tuesta el pan y chafa el aguacate con limón, sal y pimienta.', 'Hierve agua con un chorrito de vinagre, baja el fuego y desliza los huevos de uno en uno. Cocina 3 minutos y sácalos con una espumadera.', 'Unta el aguacate en las tostadas y pon los huevos encima.', 'Acompaña con la manzana.'], tip: 'Si no te sale el pochado, hazlos a la plancha con un poco de agua y tapa.' },
  { id: 'garbanzos', n: 'Garbanzos con espinacas y atún', t: '15 min', ing: ['250 g de garbanzos cocidos', '150 g de espinacas frescas', '1 lata de atún al natural (100 g)', '100 g de ensalada', '1 cucharada de aceite', '1 diente de ajo, comino y pimentón'],
    steps: ['Dora el ajo laminado en el aceite 30 segundos y añade una cucharadita de pimentón y otra de comino.', 'Suma las espinacas y deja que se reduzcan 2 minutos.', 'Añade los garbanzos escurridos y un chorrito de agua; cocina 5 minutos.', 'Incorpora el atún escurrido al final y sirve con la ensalada.'], tip: 'Con espinacas congeladas, descongélalas y escúrrelas bien.' },
  { id: 'pollo-boniato', n: 'Pollo con boniato y verduras al horno', t: '40 min', ing: ['150 g de pechuga de pavo o pollo', '250 g de boniato', '200 g de verduras (calabacín, pimiento, cebolla)', '1 cucharada de aceite', 'Pimentón, tomillo y sal'],
    steps: ['Precalienta el horno a 200 °C.', 'Corta el boniato en dados y las verduras en trozos, mézclalos con el aceite y las especias en una bandeja y hornea 15 minutos.', 'Añade el pollo en filetes gruesos y hornea otros 15-20 minutos, hasta que no quede rosa.', 'Sirve con los jugos de la bandeja.'], tip: 'Todo en una bandeja: ideal para días con poco tiempo.' },
  { id: 'pescado-patata', n: 'Pescado blanco con patata al horno', t: '35 min', ing: ['200 g de pescado blanco o gambas', '300 g de patata', '150 g de ensalada', '1 cucharada de aceite', '1 manzana de postre', 'Limón, ajo y perejil'],
    steps: ['Corta la patata en rodajas finas y hornéala a 200 °C con la mitad del aceite 20 minutos.', 'Envuelve el pescado con ajo, perejil, limón y sal en papel de horno, formando un paquete.', 'Hornea el paquete junto a las patatas 12-15 minutos.', 'Sirve con la ensalada aliñada con el resto del aceite.'], tip: 'Es una cena sencilla y fácil de digerir la noche después de la tirada larga.' },
  { id: 'pollo-asado', n: 'Pollo asado con legumbre y ensalada', t: '35 min', ing: ['120 g de pollo (pechuga o contramuslo sin piel)', '200 g de lentejas o garbanzos cocidos', '200 g de ensalada grande', '1 cucharada de aceite', 'Ajo, pimentón, tomillo y limón'],
    steps: ['Precalienta el horno a 200 °C. Adoba el pollo con ajo, pimentón, tomillo, limón y sal.', 'Hornéalo 25-30 minutos, dándole la vuelta a la mitad, hasta que el interior esté blanco y los jugos salgan claros.', 'Calienta la legumbre con un chorrito de agua y especias.', 'Sirve con la ensalada aliñada con el aceite.'], tip: 'Asa de más y tendrás pollo para ensaladas y bocadillos de la semana.' },
  { id: 'bowl', n: 'Bowl de yogur con avena y frutos rojos', t: '3 min', ing: ['200 g de yogur griego o skyr', '40 g de copos de avena', '100 g de frutos rojos', '1 cucharadita de miel'],
    steps: ['Pon el yogur en un bol.', 'Añade la avena y los frutos rojos (si son congelados, descongélalos 5 minutos antes o caliéntalos 30 segundos en el microondas).', 'Termina con la miel.'], tip: 'Después de la tirada larga del sábado, tómalo en la hora siguiente a correr.' }
];
const RECMAP = { '0-0': 'porridge', '0-1': 'pollo-arroz', '0-3': 'tortilla', '1-0': 'huevos-tostada', '1-1': 'lentejas', '1-3': 'merluza', '2-0': 'bowl', '2-1': 'pasta-carne', '2-2': 'tostada-atun', '2-3': 'wok-tofu', '3-0': 'porridge', '3-1': 'salmon', '3-3': 'salteado-pollo', '4-0': 'aguacate', '4-1': 'garbanzos', '4-3': 'pollo-boniato', '5-1': 'bowl', '5-2': 'pasta-carne', '5-3': 'pescado-patata', '6-0': 'tortilla', '6-1': 'pollo-asado', '6-3': 'salmon' };
const recBtn = (wd, i) => RECMAP[wd + '-' + i] ? `<button class="btn ghost sm" data-act="recipe" data-id="${RECMAP[wd + '-' + i]}" style="margin-top:8px">Ver receta</button>` : '';
function recipesHTML() {
  return `<div class="stack"><p class="small mute">Cantidades de una ración, las mismas del menú. Toca "Ver receta" en cualquier comida de Hoy o del menú para llegar aquí.</p>` +
    RECIPES.map(r => `<details class="card" id="rec-${r.id}" data-key="r-${r.id}" ${op('r-' + r.id, 0)} style="padding:12px 14px"><summary><b>${esc(r.n)}</b><span class="small mute" style="white-space:nowrap">${esc(r.t)}</span></summary>
      <div class="stack" style="margin-top:10px"><div><b>Ingredientes</b><ul class="list">${r.ing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><b>Preparación</b><ol class="list">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <div class="alert info small">${esc(r.tip)}</div></div></details>`).join('') + '</div>';
}

const RULES = [
  ['Proteína en cada comida', '25-35 g: carne magra, pescado, huevos, lácteos, legumbres o tofu. Objetivo: 1,6-2 g por kg de peso al día.'],
  ['Medio plato de verdura', 'En comida y cena. Sacia y casi no tiene calorías.'],
  ['Hidratos donde los necesitas', 'Alrededor de la carrera y de las sesiones fuertes (series y tirada larga). Más el sábado y algo menos el domingo.'],
  ['Grasa buena, medida', 'Aceite de oliva, frutos secos, aguacate, pescado azul (≈ 0,8-1 g por kg).'],
  ['Nunca por debajo de 1.500 kcal', 'Y no hagas ayunos largos si sales a correr.'],
  ['Bebe y duerme', '2-2,5 litros de líquidos al día (más en tirada larga) y 7-8 horas de sueño.']
];
const SWAP = [
  ['Proteína (≈ 25-30 g)', '130 g de pechuga de pollo o pavo (crudo) · 120 g de salmón · 100 g de atún al natural · 150 g de merluza o bacalao · 2 huevos + 1 clara · 200 g de yogur griego, skyr o quark · 200 g de tofu firme'],
  ['Hidratos (≈ 45-55 g)', '65 g de arroz o pasta (crudos) · 250 g de patata o boniato · 3 rebanadas de pan integral · 250 g de legumbre cocida · 60 g de avena'],
  ['Grasa (≈ 10 g)', '1 cucharada de aceite de oliva · 15-20 g de frutos secos · ½ aguacate pequeño · 1 cucharada de crema de cacahuete'],
  ['Fruta (1 pieza ≈ 150 g)', 'Manzana, naranja, 2 mandarinas, 1 plátano pequeño, 150 g de frutos rojos, 1 kiwi grande'],
  ['≈ 100 kcal', '1 cucharada de aceite (90) · 1 rebanada de pan integral (80) · 1 plátano (90) · 15 g de frutos secos (90) · 1 yogur griego (100)']
];
const AJUSTES = [
  ['Tras 3 semanas el peso y la cintura no bajan', 'Baja ≈ 100 kcal al día (1 cucharada de aceite o media ración de hidratos en los días suaves). No toques las tiradas largas.'],
  ['Pierdes más de 0,5 kg por semana durante 2 semanas, o vas muy justa de energía', 'Sube ≈ 150-200 kcal: pierdes músculo y rendimiento.'],
  ['Hambre constante', 'Más verdura y proteína; reparte en 4-5 tomas; duerme más. No quites hidratos antes de las sesiones fuertes.'],
  ['Te quedas sin fuerzas en series o tirada larga', 'Más hidratos el día anterior y 2 h antes; revisa el gel durante la carrera.'],
  ['Semana con celebración, viaje o evento', 'Come normal, sin compensar. Una comida no estropea el plan; saltarte la siguiente, sí.'],
  ['Ciclo irregular, cansancio extremo o lesiones repetidas', 'Sube la comida y consulta con tu médico: son señales de que falta energía.']
];
function resultsHTML() {
  const T = targets(), di = dietInfo(clamp(todayISO(), DIET, RACE)), cur = todayISO() < DIET ? 0 : di.n;
  const bmi = T ? T.kg / Math.pow(Number(prof().cm) / 100, 2) : 0;
  const head = T ? (bmi < 22 ? `<div class="alert info small">Tu IMC es ≈ ${dec(bmi)}: ya estás en un peso saludable y esbelto. Por eso el déficit es pequeño: el objetivo es tonificar y correr fuerte, más que bajar de peso.</div>` : '') + `<div class="grid2"><div class="tile"><b>${int(T.bmr)}</b><span>kcal metabolismo basal</span></div><div class="tile"><b>${int(T.mant)}</b><span>kcal mantenimiento (×1,55)</span></div></div>` : '<div class="alert info small">Escribe tu peso, altura y edad para calcular tus calorías. Si no los sabes exactos, pon aproximados.</div>';
  const rows = PHASES.map(p => {
    const k = T ? int(Math.round(kcalFor(T, p[4]) / 10) * 10) + ' kcal' : '—';
    const pr = T ? Math.round(T.prot) + ' g' : '—';
    return `<tr class="${p[0] === cur ? 'cur' : ''}"><td><b>${p[0]} · ${p[1]}</b><div class="small mute">${fmtS(p[2])} – ${fmtS(p[3])}</div></td><td class="num">${p[4] === 0 ? '0 %' : (p[4] * 100).toFixed(0).replace('-', '−') + ' %'}</td><td class="num">${k}</td></tr>`;
  }).join('');
  return `${head}<div class="scroll"><table><tr><th>Fase</th><th>Déficit</th><th>Objetivo diario</th></tr>${rows}</table></div>
    ${T ? `<p class="small mute">Reparto orientativo: proteína ${Math.round(T.prot)} g · grasa ${Math.round(T.fat)} g · el resto en hidratos. Fase 3: sábado y domingo a mantenimiento (${int(Math.round(T.mant / 10) * 10)} kcal).</p>` : ''}`;
}
function shopHTML() {
  const all = D.shop.reduce((a, c) => a + c[1].length, 0), on = D.shop.reduce((a, c) => a + c[1].filter(it => S.shop[it[0]]).length, 0);
  return `<section class="card stack"><div class="row between"><h2>Lista de la compra</h2><span class="chip acc">${on} de ${all}</span></div>
    <p class="small mute">Para una semana de menú, una persona. Añade sal, especias, ajo, cebolla, limón, café y té. Toca un producto para tacharlo.</p>
    ${D.shop.map(c => `<div><h3 style="margin:10px 0 2px">${esc(c[0])}</h3>${c[1].map(it => `<button class="shop ${S.shop[it[0]] ? 'on' : ''}" data-act="shop" data-k="${it[0]}" aria-pressed="${!!S.shop[it[0]]}"><span class="chk" aria-pressed="${!!S.shop[it[0]]}" aria-hidden="true">${CHECK}</span><span class="t">${esc(it[1])}</span></button>`).join('')}</div>`).join('')}
    <button class="btn ghost sm" data-act="shopreset" style="align-self:flex-start">Desmarcar todo</button></section>`;
}
function menuHTML() {
  const M = D.menu[V.dietDay];
  const pills = D.menu.map((m, i) => `<button class="pill" data-act="dietday" data-i="${i}" aria-pressed="${i === V.dietDay}">${DS[i]}</button>`).join('');
  const meals = M.m.map((m, i) => `<div style="border-top:1px solid var(--line);padding:10px 0"><div class="row between"><b>${esc(m.n)}</b><span class="num mute">${m.k} kcal</span></div><ul class="list">${m.i.map(x => `<li>${esc(x[0])}</li>`).join('')}</ul>${recBtn(V.dietDay, i)}</div>`).join('');
  return `<section class="card stack"><div class="pills" role="group" aria-label="Día del menú">${pills}</div>
    <div class="row between wrap"><b style="text-transform:capitalize;font-family:var(--f-d);font-size:1.4rem">${DIAS[V.dietDay]}</b><span class="chip k k-${D.ses[M.d] === 'rest' && (V.dietDay === 1 || V.dietDay === 6) ? 'pil' : D.ses[M.d]}">${D.ses[M.d] === 'rest' ? (V.dietDay === 1 ? 'Pilates' : V.dietDay === 6 ? 'Pilates (opcional)' : 'Descanso') : D.ses[M.d] === 'easy' ? 'Carrera suave' : D.ses[M.d] === 'quality' ? 'Carrera de calidad' : 'Tirada larga'}</span><span class="num"><b>${int(M.k)}</b> kcal</span></div>
    <div>${meals}</div>
    <div class="macros"><span>Proteína <b>${M.p} g</b></span><span>Hidratos <b>${M.c} g</b></span><span>Grasa <b>${M.g} g</b></span></div>
    <p class="small mute">El sábado lleva más hidratos por la tirada larga. Bebidas: agua, café o té sin azúcar. Alcohol, lo mínimo y nunca la noche antes de una tirada larga.</p></section>`;
}
function recListHTML(q) {
  const n = norm2(q || ''), ws = n.split(' ').filter(Boolean);
  const list = RECIPES.filter(r => ws.every(w => norm2(r.n + ' ' + r.ing.join(' ')).includes(w)));
  if (!list.length) return '<p class="small mute">No hay recetas con esa palabra.</p>';
  return list.map(r => `<details class="card" id="rec-${r.id}" data-key="r-${r.id}" ${op('r-' + r.id, 0)} style="padding:12px 14px"><summary><b>${esc(r.n)}</b><span class="small mute" style="white-space:nowrap">${esc(r.t)}</span></summary>
    <div class="stack" style="margin-top:10px"><div><b>Ingredientes</b><ul class="list">${r.ing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div><b>Preparación</b><ol class="list">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div class="alert info small">${esc(r.tip)}</div></div></details>`).join('');
}
function recetasHTML() {
  return `<section class="stack"><label class="f">Buscar receta<input type="text" id="rec-q" value="${esc(V.recQ || '')}" placeholder="pollo, lentejas, rápido…" autocomplete="off"></label>
    <p class="small mute">Cantidades de una ración, las mismas del menú.</p><div class="stack" id="rec-list">${recListHTML(V.recQ)}</div></section>`;
}
function calHTML() {
  const pr = prof();
  return `<section class="card stack"><h2>Tus calorías</h2><div class="grid3">
      <label class="f">Peso (kg)<input type="text" inputmode="decimal" id="p-kg" value="${pr.kg}" placeholder="65"></label>
      <label class="f">Altura (cm)<input type="text" inputmode="numeric" id="p-cm" value="${pr.cm}" placeholder="165"></label>
      <label class="f">Edad<input type="text" inputmode="numeric" id="p-age" value="${pr.age}" placeholder="32"></label></div>
    <div class="stack" id="res">${resultsHTML()}</div>
    <p class="small mute">Estimación con la fórmula Mifflin-St Jeor para mujer y actividad moderada. Empiezas con 53 kg (estimado entre 52 y 54): cuando te peses, cámbialo aquí o registra tu peso en Progreso.</p></section>`;
}
function guiaHTML() {
  return `<details class="sec card" data-key="s-reglas" ${op('s-reglas', 1)}><summary><h3>Las 6 reglas</h3></summary><ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px">${RULES.map(r => `<li><b>${esc(r[0])}.</b> ${esc(r[1])}</li>`).join('')}</ol></details>
  <details class="sec card" data-key="s-antes" ${op('s-antes', 0)}><summary><h3>Antes, durante y después de correr</h3></summary><div class="stack note">
    <div><b>Antes.</b> Hasta 60 min: basta con haber comido bien; si sales a primera hora, un plátano o una tostada pequeña 30-45 min antes. Series, tempo y tirada larga: come 2-3 h antes (tostadas con miel y queso fresco, avena con plátano) y sin exceso de fibra o grasa. No hagas en ayunas las series ni la tirada larga.</div>
    <div><b>Durante.</b> Hasta 75 min: agua. Desde 75-80 min: 30-45 g de hidratos por hora (un gel, 3-4 dátiles o un plátano) y un sorbo de agua cada 15 min.</div>
    <div><b>Después.</b> En la hora siguiente, 25-30 g de proteína con hidratos: yogur con avena y fruta, tostadas con huevo, bocadillo de pavo.</div>
    <div><b>Semana de la carrera.</b> Sin déficit. Viernes y sábado, más hidratos (arroz, pasta, patata, pan) y menos fibra y grasa. Desayuno de carrera 2-3 h antes: el que ensayaste en las tiradas largas (≈ 1 g de hidratos por kg). Gel hacia el km 10-12 si vas a tardar más de 1 h 40. Al terminar, camina 10 min, come y bebe.</div></div></details>
  <details class="sec card" data-key="s-inter" ${op('s-inter', 0)}><summary><h3>Intercambios</h3></summary><div class="stack">${SWAP.map(s => `<div><b>${esc(s[0])}</b><div class="small mute">${esc(s[1])}</div></div>`).join('')}</div></details>
  <details class="sec card" data-key="s-ajust" ${op('s-ajust', 0)}><summary><h3>Cómo ajustar</h3></summary><div class="stack">${AJUSTES.map(a => `<div><b>${esc(a[0])}</b><div class="small mute">${esc(a[1])}</div></div>`).join('')}
    <p class="small mute">Este plan es orientativo y no sustituye a un médico ni a un dietista. Consulta antes de empezar si tienes alguna enfermedad, estás embarazada o en lactancia, tomas medicación o tienes antecedentes de trastornos de la conducta alimentaria.</p></div></details>`;
}
const EAT = [['menu', 'Menú'], ['rec', 'Recetas'], ['compra', 'Compra'], ['cal', 'Calorías'], ['guia', 'Guía']];
function viewComer() {
  const seg = `<div class="segscroll" role="tablist" aria-label="Comer">${EAT.map(e => `<button role="tab" data-act="eat" data-e="${e[0]}" aria-selected="${V.eatTab === e[0]}">${e[1]}</button>`).join('')}</div>`;
  const body = { menu: menuHTML, rec: recetasHTML, compra: shopHTML, cal: calHTML, guia: guiaHTML }[V.eatTab] || menuHTML;
  const madrid = todayISO() < DIET ? `<div class="alert info small"><b>Hasta el 13 de enero estás en Madrid:</b> no hay menú que seguir. Puedes mirar el menú, las recetas y la compra para ir viéndolos; empiezan el ${fmtL(DIET)}.</div>` : '';
  return seg + madrid + body();
}

function weightChart(ws) {
  if (ws.length < 2) return '';
  const W = 380, H = 150, L = 34, R = 10, T = 12, B = 22;
  const xs = ws.map(w => P(w.d)), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const ys = ws.map(w => w.kg), lo = Math.floor(Math.min(...ys) - 0.5), hi = Math.ceil(Math.max(...ys) + 0.5);
  const X = v => L + (x1 === x0 ? 0.5 : (v - x0) / (x1 - x0)) * (W - L - R), Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const pts = ws.map(w => `${X(P(w.d)).toFixed(1)},${Y(w.kg).toFixed(1)}`);
  const ticks = [lo, (lo + hi) / 2, hi].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text x="${L - 5}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end">${dec(v)}</text>`).join('');
  const last = ws[ws.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del peso, de ${dec(ws[0].kg)} a ${dec(last.kg)} kg">${ticks}
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    ${ws.map(w => `<circle cx="${X(P(w.d)).toFixed(1)}" cy="${Y(w.kg).toFixed(1)}" r="3" fill="var(--acc)"/>`).join('')}
    <text x="${X(x0).toFixed(1)}" y="${H - 6}" text-anchor="start">${fmtS(ws[0].d)}</text><text x="${X(x1).toFixed(1)}" y="${H - 6}" text-anchor="end">${fmtS(last.d)}</text></svg>`;
}
function stats() {
  const td = todayISO(), past = SESS.filter(s => !s.opt && s.d <= td);
  const dn = past.filter(s => S.done[s.d]).length;
  const kmDone = SESS.filter(s => S.done[s.d]).reduce((a, s) => a + (S.done[s.d].k || s.km), 0);
  let mealsOk = 0, mealsAll = 0;
  for (let i = DIET; i <= td && i <= RACE; i = add(i, 1)) { const n = D.menu[dow(i)].m.length; mealsAll += n; const m = S.meals[i] || 0; for (let j = 0; j < n; j++) if (m & (1 << j)) mealsOk++; }
  return { dn, np: past.length, kmDone, mealsPct: mealsAll ? Math.round(100 * mealsOk / mealsAll) : null };
}
function goalHTML() {
  const ts = S.tests.slice().sort((a, b) => a.d < b.d ? -1 : 1), last = ts[ts.length - 1];
  const now = last ? predHM(last) : null;
  let est, gap = '', bar = '';
  if (now) {
    est = fmtT(now); const g = now - GOAL;
    gap = g > 0 ? `Te faltan ≈ ${Math.round(g / 60)} min para las 2 h (≈ ${Math.round(g / 21.0975)} s por km).` : 'Con tu último test, ya vas por debajo de las 2 h.';
    if (ts.length > 1) { const base = predHM(ts[0]), pct = Math.max(0, Math.min(100, Math.round(100 * (base - now) / Math.max(1, base - GOAL)))); bar = `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><p class="small mute">${pct} % del camino desde tu primer test.</p>`; }
  } else { est = '2:20-2:28'; gap = 'Estimación inicial a partir de tus 6 km a 6:30. Con el test del 28 de enero la afino.'; }
  return `<section class="card stack"><h2>Objetivo: media en 2 h</h2>
    <div class="tiles"><div class="tile"><b>2:00</b><span>objetivo</span></div><div class="tile"><b>${mmss(GOALP)}</b><span>ritmo por km</span></div><div class="tile"><b style="font-size:${now ? '1.6rem' : '1.4rem'}">${est}</b><span>${now ? 'media hoy, según tu último test' : 'media hoy (estimado)'}</span></div></div>
    <p class="note">${gap}</p>${bar}
    <details data-key="goal-ruta" ${op('goal-ruta', 0)}><summary><span class="small" style="color:var(--acc);font-weight:700">Cómo ir comprobando que vas bien</span></summary><div class="stack" style="margin-top:8px">
      <div><b>5 km · 28 de enero.</b> Punto de partida. Lo normal es 30-31 min.</div>
      <div><b>10 km · 22 de abril.</b> Para ir bien: 58-60 min (≈ 5:50-6:00 por km).</div>
      <div><b>10 km · 15 de julio.</b> Para ir bien: 55-56 min (≈ 5:30-5:35 por km).</div>
      <div><b>Ensayo · 21 de agosto.</b> Los últimos 6 km hacia 5:45-5:50 por km, sin ir a tope.</div>
      <p class="small mute">Si en julio tu 10 km queda por encima de 57 minutos, el objetivo realista para septiembre sería 2:05-2:10: lo decidimos con los números. Para las 2 h hacen falta ≈ 26 min en 5 km o 54 min en 10 km. Las predicciones usan la fórmula de Riegel y son orientativas. En el día de la carrera, los primeros 3 km un poco más lentos que 5:41.</p></div></details></section>`;
}
function viewProgreso() {
  const st = stats(), ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1), td = todayISO();
  let info = '';
  if (ws.length >= 2) {
    const l = ws[ws.length - 1], ref7 = ws.slice().reverse().find(w => diff(w.d, l.d) >= 6) || ws[0];
    const dd = diff(ref7.d, l.d), wk = dd ? (l.kg - ref7.kg) / (dd / 7) : 0;
    info = `<div class="tiles"><div class="tile"><b>${dec(l.kg)}</b><span>kg ahora</span></div><div class="tile"><b>${(l.kg - ws[0].kg > 0 ? '+' : '−') + dec(Math.abs(l.kg - ws[0].kg))}</b><span>kg desde el inicio</span></div><div class="tile"><b>${dd ? (wk > 0 ? '+' : '−') + dec(Math.abs(wk), 2) : '–'}</b><span>kg por semana</span></div></div>`;
    if (wk < -0.5) info += '<div class="alert small">Bajas más de 0,5 kg por semana. Con tu peso es demasiado rápido: sube ≈ 150-200 kcal para no perder músculo ni rendimiento.</div>';
  }
  const wrows = ws.slice().reverse().map(w => `<tr><td>${fmtD(w.d)}</td><td class="num">${dec(w.kg)} kg</td><td class="num">${w.waist ? dec(w.waist) + ' cm' : '–'}</td><td><button class="btn danger sm" data-act="delw" data-d="${w.d}" aria-label="Borrar registro del ${fmtS(w.d)}">Borrar</button></td></tr>`).join('');
  const ts = S.tests.slice().sort((a, b) => a.d < b.d ? 1 : -1);
  const pc = paces();
  const trows = ts.map(t => `<tr><td>${fmtD(t.d)}</td><td>${t.dist} km</td><td class="num">${t.sec >= 3600 ? Math.floor(t.sec / 3600) + ':' : ''}${mmss(t.sec % 3600)}</td><td class="num">${mmss(t.sec / t.dist)} /km</td><td><button class="btn danger sm" data-act="delt" data-d="${t.d}" data-s="${t.sec}" aria-label="Borrar test del ${fmtS(t.d)}">Borrar</button></td></tr>`).join('');
  const prow = pc ? `<div class="scroll"><table><tr><th>Tipo</th><th>Ritmo</th></tr>
    <tr><td>Suave y tirada larga</td><td class="num">${rg(pc.easy)}</td></tr><tr><td>Tempo</td><td class="num">${rg(pc.tempo)}</td></tr><tr><td>Ritmo de media maratón</td><td class="num">${rg(pc.hm)}</td></tr><tr><td>Series fuertes (10K)</td><td class="num">${rg(pc.hard)}</td></tr></table></div>
    <p class="small mute">Calculado con tu test del ${fmtS(pc.t.d)}. En los días de carrera verás el ritmo de cada sesión.</p>` : (easyRange() ? `<div class="pace">Ritmo suave provisional: <b>${rg(easyRange().r)}</b><div class="small mute">Sale de tu ritmo suave actual. Cuando registres un test (5 km el 28 de enero, 10 km el 22 de abril y el 15 de julio), aquí aparecerán todos tus ritmos, y también dentro de cada sesión.</div></div>` : '<p class="small mute">Cuando registres un test (5 km el 28 de enero, 10 km el 22 de abril y el 15 de julio), aquí aparecerán tus ritmos y también dentro de cada sesión.</p>');
  return `<div class="tiles"><div class="tile"><b>${st.dn}<small style="font-size:1rem;color:var(--mute)">/${st.np}</small></b><span>sesiones hechas</span></div><div class="tile"><b>${dec(st.kmDone)}</b><span>km corridos</span></div><div class="tile"><b>${st.mealsPct === null ? '–' : st.mealsPct + ' %'}</b><span>comidas seguidas</span></div></div>
  ${td < START ? '<div class="alert info small">Aún no ha empezado el plan: los números se irán llenando desde el 1 de enero.</div>' : ''}
  ${goalHTML()}
  ${habitHTML()}
  <section class="card stack"><h2>Peso y cintura</h2>${info}${weightChart(ws)}
    <form id="wf" class="stack"><label class="f">Fecha<input type="date" id="w-date" value="${td}" min="2026-01-01" max="2027-12-31"></label><div class="grid2"><label class="f">Peso (kg)<input type="text" inputmode="decimal" step="0.1" id="w-kg" required placeholder="53,0"></label><label class="f">Cintura (cm)<input type="text" inputmode="decimal" step="0.5" id="w-waist" placeholder="opcional"></label></div>
      <button class="btn" type="submit">Guardar registro</button></form>
    <p class="small mute">Pésate una vez por semana, el mismo día, en ayunas. Mide la cintura cada 2 semanas.</p>
    ${ws.length ? `<div class="scroll"><table><tr><th>Fecha</th><th>Peso</th><th>Cintura</th><th></th></tr>${wrows}</table></div>` : ''}</section>
  <section class="card stack"><h2>Tests y ritmos</h2>${prow}
    <label class="f">Mi ritmo suave actual, el que me deja hablar (min/km)<input type="text" inputmode="numeric" id="p-pace" value="${mmss(paceDef() || 420)}" placeholder="7:00"></label>
    <form id="tf" class="stack"><div class="grid2"><label class="f">Fecha<input type="date" id="t-date" value="${td}"></label><label class="f">Distancia<select id="t-dist"><option value="5">5 km</option><option value="10">10 km</option></select></label></div>
      <div class="grid2"><label class="f">Minutos<input type="text" inputmode="numeric" id="t-min" min="10" max="120" required placeholder="25"></label><label class="f">Segundos<input type="text" inputmode="numeric" id="t-sec" min="0" max="59" placeholder="30"></label></div>
      <button class="btn" type="submit">Guardar test</button></form>
    ${ts.length ? `<div class="scroll"><table><tr><th>Fecha</th><th>Test</th><th>Tiempo</th><th>Ritmo</th><th></th></tr>${trows}</table></div>` : ''}</section>
  ${self.STANDALONE ? backupHTML() : ''}
  <p class="foot">Qué medir: peso semanal (media de 3 mañanas), cintura cada 2 semanas, una foto al mes. Si te cuesta terminar las sesiones o duermes mal varios días, come más.</p>`;
}

const SEMANA = [
  ['Lunes', 'Carrera suave', 'easy'], ['Martes', 'Pilates (30-50 min) y movilidad', 'pil'], ['Miércoles', 'Carrera suave corta', 'easy'],
  ['Jueves', 'Calidad (series, tempo o ritmo de media)', 'quality'], ['Viernes', 'Descanso y movilidad', 'rest'], ['Sábado', 'Tirada larga', 'long'], ['Domingo', 'Pilates suave opcional (30-40 min), paseo y compra', 'pil']
];
function viewRutinas() {
  const td = clamp(todayISO(), START, RACE), P = S.profile;
  const cards = X.routines.map(r => {
    const open = V.open['rt-' + r.id];
    return `<section class="card stack" id="rt-${r.id}"><div class="row between"><div><h3>${esc(r.n)}</h3><div class="small mute">${esc(r.when)} · ${rtMin(r)} min</div></div>
      <button class="btn sm" style="flex:none" data-act="play" data-id="${r.id}" data-date="${td}">Empezar</button></div>
      <p class="small">${esc(r.desc)}</p>
      <details data-key="rt-${r.id}" ${open ? 'open' : ''}><summary><span class="small" style="color:var(--acc);font-weight:700">Ver los ${r.steps.length} pasos</span></summary><ol class="list">${r.steps.map(s => `<li><b>${esc(s[0])}</b> · ${s[1]} s<div class="small mute">${esc(s[2])}</div></li>`).join('')}</ol></details></section>`;
  }).join('');
  const guias = X.guides.map(g => `<details class="sec card" id="gd-${g.id}" data-key="gd-${g.id}" ${op('gd-' + g.id, 0)}><summary><span><h3 style="display:inline">${esc(g.n)}</h3><div class="small mute">${esc(g.sub)}</div></span></summary><div class="stack">${g.blocks.map(b => `${b.h ? `<b>${esc(b.h)}</b>` : ''}${b.p ? `<p class="note">${esc(b.p)}</p>` : ''}${b.ul ? `<ul class="list" style="margin:0">${b.ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`).join('')}</div></details>`).join('');
  const sem = `<section class="card stack"><h3>Tu semana tipo</h3>${SEMANA.map(s => `<div class="row between" style="border-top:1px solid var(--line);padding-top:8px"><b style="min-width:84px">${s[0]}</b><span class="small grow">${s[1]}</span><span class="chip k k-${s[2]}">${KIND[s[2]]}</span></div>`).join('')}
    <p class="small mute">Cada día de carrera lleva: calentamiento, sesión, estiramientos y comida de recuperación. Los de descanso, movilidad y paseo.</p></section>`;
  const dawnOn = P.dawn !== false, su = sunTimes(td), ex = Math.min(570, Math.max(360, Math.round((su.rise - 15) / 15) * 15));
  const set = `<section class="card stack" id="ajustes"><h3>Mis horarios</h3>
    <label class="row between" style="gap:12px"><span style="font-weight:600">Salir al amanecer</span><input type="checkbox" id="set-dawn" ${dawnOn ? 'checked' : ''} style="width:26px;height:26px;accent-color:var(--acc)"></label>
    ${dawnOn ? `<p class="small mute">Sales 15 minutos antes de que amanezca, nunca antes de las 06:00 ni después de las 09:30 (para ${fmtL(td)}: ${fh(ex)}). En invierno serán las 08:30 y en verano las 06:00. El día de la carrera sale a las 09:30.</p>` :
    `<div class="stack">${[['runE', 'Sesión suave', '07:00'], ['runH', 'Calidad y tirada larga', '09:30']].map(x => `<label class="row between" style="gap:12px"><span style="font-weight:600">${x[1]}</span><input type="time" id="set-${x[0]}" value="${esc(P[x[0]] || x[2])}" style="width:140px"></label>`).join('')}</div>`}
    <label class="row between" style="gap:12px"><span style="font-weight:600">Acostarte</span><input type="time" id="set-bed" value="${esc(P.bed || '23:00')}" style="width:140px"></label>
    <p class="small mute">Con estas horas se recalcula "Tu día": cuándo levantarte, desayunar, calentar y cenar. Los avisos del iPhone siguen a las 07:00; si quieres cambiarlos, pídemelo.</p></section>
  <section class="card stack" id="trabajo"><h3>Horario de trabajo</h3>
    <p class="small mute">Pon tu horario de cada día. Si un día es distinto o no trabajas, desmárcalo aquí, o cámbialo solo para ese día desde "Tu día" en Hoy.</p>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => { const w = workPattern()[i]; return `<div class="wkrow"><label class="row" style="gap:8px;min-width:78px"><input type="checkbox" id="wd-${i}" ${w ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--acc)"><b>${DS[i]}</b></label><input type="time" id="ws-${i}" value="${w ? w[0] : '09:00'}" ${w ? '' : 'disabled'} aria-label="Entrada ${DIAS[i]}"><input type="time" id="we-${i}" value="${w ? w[1] : '17:00'}" ${w ? '' : 'disabled'} aria-label="Salida ${DIAS[i]}"></div>`; }).join('')}
    <label class="row between" style="gap:12px"><span style="font-weight:600">Minutos entre terminar de correr y entrar a trabajar<span class="small mute" style="display:block;font-weight:400">Ducha, desayuno y trayecto</span></span><input type="text" inputmode="numeric" id="set-buf" value="${P.buf || 60}" style="width:76px;text-align:center"></label>
    <p class="small mute">Los días de trabajo, la sesión se coloca al amanecer si cabe; si no, se adelanta hasta las 06:00 como pronto; y si tampoco cabe, pasa a después del trabajo.</p></section>`;
  return `<h2>Rutinas</h2><p class="small mute" style="margin-top:-6px">Calentar, estirar, moverte y dormir bien. Toca <b>Empezar</b> y te va guiando con temporizador.</p>${cards}${sem}<h2>Guías rápidas</h2>${guias}${set}`;
}

/* ---------- reproductor de rutinas ---------- */
const PL = { r: null, i: 0, end: 0, left: 0, run: false, tm: null, date: null, done: false, ac: null, wl: null };
function beep(n) {
  try {
    if (!PL.ac) PL.ac = new (window.AudioContext || window.webkitAudioContext)();
    const ac = PL.ac; if (ac.state === 'suspended') ac.resume();
    for (let k = 0; k < (n || 1); k++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); const t0 = ac.currentTime + k * 0.22; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16); o.start(t0); o.stop(t0 + 0.18); }
  } catch (e) { /* sin audio */ }
  try { navigator.vibrate && navigator.vibrate(n > 1 ? [120, 80, 120] : 120); } catch (e) { /* sin vibración */ }
}
function plHTML() {
  const r = PL.r, st = r.steps[PL.i], n = r.steps.length, nx = r.steps[PL.i + 1];
  if (PL.done) return `<div class="pl-in"><div class="pl-top"><b>${esc(r.n)}</b><button class="iconbtn" data-act="plclose" aria-label="Cerrar">×</button></div>
    <div class="pl-mid"><div class="pl-big num" style="font-size:4rem">¡Hecho!</div><p class="note">${esc(r.n)} completada. Buen trabajo.</p></div>
    <div class="pl-bot"><button class="btn" data-act="plfinish">Marcar como hecha y cerrar</button></div></div>`;
  return `<div class="pl-in"><div class="pl-top"><span class="small mute">Paso ${PL.i + 1} de ${n} · ${esc(r.n)}</span><button class="iconbtn" data-act="plclose" aria-label="Cerrar">×</button></div>
    <div class="pl-mid"><h2 id="pl-name" style="font-size:1.9rem">${esc(st[0])}</h2><div class="pl-big num" id="pl-time" aria-live="off">${mmss(PL.left)}</div>
      <div class="bar" style="width:100%"><i id="pl-bar" style="width:${Math.round(100 * (1 - PL.left / st[1]))}%"></i></div>
      <p class="note" style="margin-top:6px">${esc(st[2])}</p>${nx ? `<p class="small mute">Siguiente: ${esc(nx[0])}</p>` : '<p class="small mute">Último paso</p>'}</div>
    <div class="pl-bot"><button class="iconbtn big" data-act="plprev" aria-label="Paso anterior" ${PL.i === 0 ? 'disabled style="opacity:.35"' : ''}>‹</button>
      <button class="btn" data-act="plpause" id="pl-pause">${PL.run ? 'Pausa' : 'Seguir'}</button>
      <button class="iconbtn big" data-act="plnext" aria-label="Paso siguiente">›</button></div></div>`;
}
function plPaint() { const el = document.getElementById('player'); if (el) { el.innerHTML = plHTML(); } }
function plTick() {
  if (!PL.run) return;
  const st = PL.r.steps[PL.i]; PL.left = Math.max(0, (PL.end - Date.now()) / 1000);
  const t = document.getElementById('pl-time'), b = document.getElementById('pl-bar');
  if (t) t.textContent = mmss(Math.ceil(PL.left)); if (b) b.style.width = Math.round(100 * (1 - PL.left / st[1])) + '%';
  if (PL.left <= 0.05) plGo(PL.i + 1, true);
}
function plGo(i, auto) {
  const n = PL.r.steps.length;
  if (i >= n) { PL.done = true; PL.run = false; clearInterval(PL.tm); beep(3); plPaint(); return; }
  PL.i = Math.max(0, i); PL.left = PL.r.steps[PL.i][1]; PL.end = Date.now() + PL.left * 1000; PL.run = true;
  if (auto) beep(1);
  plPaint();
}
async function plOpen(id, date) {
  const r = RT(id); if (!r) return;
  PL.r = r; PL.date = date || clamp(todayISO(), START, RACE); PL.done = false;
  let el = document.getElementById('player');
  if (!el) { el = document.createElement('div'); el.id = 'player'; el.className = 'player'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', r.n); document.body.appendChild(el); }
  document.body.classList.add('noscroll');
  clearInterval(PL.tm); PL.tm = setInterval(plTick, 250);
  beep(0);
  plGo(0, false);
  try { if (navigator.wakeLock) PL.wl = await navigator.wakeLock.request('screen'); } catch (e) { /* sin wake lock */ }
}
function plClose() {
  clearInterval(PL.tm); PL.run = false; PL.r = null;
  const el = document.getElementById('player'); if (el) el.remove();
  document.body.classList.remove('noscroll');
  try { if (PL.wl) { PL.wl.release(); PL.wl = null; } } catch (e) { /* ignorar */ }
}

/* ---------- hábitos (Progreso) ---------- */
function habitHTML() {
  const td0 = todayISO(); if (td0 < START) return '';
  const td = clamp(td0, START, RACE), days = [];
  for (let i = 0; i < 14; i++) { const d = add(td, -i); if (d >= START) days.push(d); }
  days.reverse();
  const sc = days.map(d => ({ d, p: dayScore(d).pct }));
  let streak = 0, i = sc.length - 1; if (sc[i] && sc[i].p < 0.7) i--;
  for (; i >= 0 && sc[i].p >= 0.7; i--) streak++;
  const last7 = sc.slice(-7), avg7 = last7.length ? Math.round(100 * last7.reduce((a, x) => a + x.p, 0) / last7.length) : 0;
  const L = days.slice(-7).map(d => S.log[d]).filter(Boolean);
  const sl = L.filter(x => x.sleep > 0), en = L.filter(x => x.energy);
  const slA = sl.length ? sl.reduce((a, x) => a + x.sleep, 0) / sl.length : null, enA = en.length ? en.reduce((a, x) => a + x.energy, 0) / en.length : null;
  const W = 380, H = 84, bw = (W - 12) / 14, bars = sc.map((x, k) => { const h = Math.max(2, x.p * (H - 22)); return `<rect x="${(6 + k * bw + 2).toFixed(1)}" y="${(H - 16 - h).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${x.p >= 0.7 ? 'var(--acc)' : 'var(--surf2)'}"/><text x="${(6 + k * bw + bw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">${dnum(x.d)}</text>`; }).join('');
  return `<section class="card stack"><h2>Constancia</h2>
    <div class="tiles"><div class="tile"><b>${streak}</b><span>días seguidos cumpliendo</span></div><div class="tile"><b>${avg7} %</b><span>media de los últimos 7 días</span></div>
      <div class="tile"><b>${slA ? dec(slA) + ' h' : '–'}</b><span>sueño medio${enA ? ' · energía ' + dec(enA) + '/5' : ''}</span></div></div>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Porcentaje del día cumplido en los últimos 14 días">${bars}</svg>
    <p class="small mute">Cada barra es un día: verde si cumpliste al menos el 70 % de "Tu día" (sin contar lo opcional); la racha cuenta esos días seguidos. Apunta las horas de sueño y tu energía en el cierre del día.</p></section>`;
}

/* ---------- buscador ---------- */
const norm2 = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
let IDX = null;
function buildIdx() {
  const a = [], cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  SESS.forEach(s => a.push({ k: 'Sesión', t: s.t, s: `${cap(fmtL(s.d))} · semana ${s.w}`, h: norm2(`${s.t} ${s.n} ${fmtL(s.d)} ${KIND[s.k]} semana ${s.w} s${s.w}`), act: 'goto', d: s.d }));
  RECIPES.forEach(r => a.push({ k: 'Receta', t: r.n, s: r.t, h: norm2(r.n + ' ' + r.ing.join(' ') + ' ' + r.steps.join(' ')), act: 'recipe', id: r.id }));
  D.menu.forEach((M, wd) => M.m.forEach((m, i) => a.push({ k: 'Menú', t: `${M.d} · ${m.n}`, s: m.i.map(x => x[0]).join(', ').slice(0, 90), h: norm2(`${M.d} ${m.n} ${m.i.map(x => x[0]).join(' ')} menu`), act: 'menuday', i: wd })));
  X.routines.forEach(r => a.push({ k: 'Rutina', t: r.n, s: `${rtMin(r)} min · ${r.when}`, h: norm2(r.n + ' ' + r.when + ' ' + r.desc + ' ' + r.steps.map(s => s[0] + ' ' + s[2]).join(' ')), act: 'gortn', id: r.id }));
  X.guides.forEach(g => a.push({ k: 'Guía', t: g.n, s: g.sub, h: norm2(g.n + ' ' + g.sub + ' ' + g.blocks.map(b => (b.h || '') + ' ' + (b.p || '') + ' ' + (b.ul || []).join(' ')).join(' ')), act: 'gogd', id: g.id }));
  RULES.forEach(r => a.push({ k: 'Dieta', t: r[0], s: r[1].slice(0, 90), h: norm2(r[0] + ' ' + r[1]), act: 'goguia', key: 's-reglas' }));
  SWAP.forEach(r => a.push({ k: 'Intercambio', t: r[0], s: r[1].slice(0, 90), h: norm2(r[0] + ' ' + r[1]), act: 'goguia', key: 's-inter' }));
  AJUSTES.forEach(r => a.push({ k: 'Ajuste', t: r[0], s: r[1].slice(0, 90), h: norm2(r[0] + ' ' + r[1]), act: 'goguia', key: 's-ajust' }));
  D.shop.forEach(c => c[1].forEach(it => a.push({ k: 'Compra', t: it[1], s: c[0], h: norm2(it[1] + ' ' + c[0] + ' compra'), act: 'gocompra' })));
  MILES.forEach(m => a.push({ k: 'Fecha', t: m[1], s: cap(fmtL(m[0])), h: norm2(m[1] + ' ' + fmtL(m[0]) + ' fechas clave'), act: 'gotoplan' }));
  [['Registrar mi peso', 'Progreso', 'peso cintura registrar pesarse', 'tab', 'progreso'], ['Registrar un test', 'Progreso', 'test ritmos 5 km 10 km tiempo', 'tab', 'progreso'], ['Mis horarios y horario de trabajo', 'Rutinas', 'horario hora levantarme acostarme correr ajustes trabajo oficina jornada', 'gosettings', ''], ['Calcular mis calorías', 'Comer', 'calorias peso altura edad objetivo', 'gocal', ''], ['Kilómetros por semana', 'Plan', 'grafica calendario semanas plan completo', 'gotoplan', '']].forEach(x => a.push({ k: 'Ir a', t: x[0], s: x[1], h: norm2(x[0] + ' ' + x[2]), act: x[3], tab: x[4] }));
  return a;
}
const QUICKQ = ['tempo', 'test', 'calentamiento', 'dolor', 'gel', 'lentejas', 'pasta', 'compra', 'peso', 'semana 12'];
function searchResHTML(q) {
  const n = norm2(q || '');
  if (!n) return `<p class="small mute">Prueba con:</p><div class="chips">${QUICKQ.map(w => `<button class="chip acc" data-act="sq" data-q="${esc(w)}">${esc(w)}</button>`).join('')}</div>`;
  if (!IDX) IDX = buildIdx();
  const ws = n.split(' ');
  let r = IDX.filter(e => ws.every(w => e.h.includes(w)));
  const rank = e => (norm2(e.t).includes(n) ? 0 : ws.every(w => norm2(e.t).includes(w)) ? 1 : 2);
  r.sort((x, y) => rank(x) - rank(y));
  const total = r.length; r = r.slice(0, 40);
  if (!r.length) return '<p class="small mute">No he encontrado nada con esa palabra. Prueba con otra más corta, o con "carrera", "receta" o "dolor".</p>';
  return `<p class="small mute">${total} resultado${total === 1 ? '' : 's'}${total > 40 ? ' (se muestran 40)' : ''}</p><div class="stack">${r.map(e => `<button class="res" data-act="${e.act}" ${e.d ? `data-date="${e.d}"` : ''} ${e.id ? `data-id="${e.id}"` : ''} ${e.i != null ? `data-i="${e.i}"` : ''} ${e.key ? `data-key="${e.key}"` : ''} ${e.tab ? `data-tab="${e.tab}"` : ''}><span class="chip">${esc(e.k)}</span><span class="grow"><b>${esc(e.t)}</b><span class="small mute" style="display:block">${esc(e.s || '')}</span></span></button>`).join('')}</div>`;
}
function viewBuscar() {
  return `<h2>Buscar</h2><label class="f">Sesiones, recetas, rutinas, guías, compra…<input type="text" inputmode="search" id="q" value="${esc(V.q || '')}" placeholder="Por ejemplo: tempo, merluza, dolor" autocomplete="off" autocapitalize="off"></label><div id="sres" class="stack">${searchResHTML(V.q)}</div>`;
}

/* ---------- render y eventos ---------- */
const TABS = [['hoy', 'Hoy'], ['plan', 'Plan'], ['comer', 'Comer'], ['rutinas', 'Rutinas'], ['progreso', 'Progreso']];
const ROUTES = { hoy: ['hoy'], semana: ['plan', 'sem'], plan: ['plan'], calendario: ['plan', 'cal'], dieta: ['comer'], comer: ['comer'], rutinas: ['rutinas'], progreso: ['progreso'], buscar: ['buscar'] };
function viewPlanTab() {
  const seg = `<div class="segscroll two" role="tablist" aria-label="Plan"><button role="tab" data-act="plantab" data-p="sem" aria-selected="${V.planTab === 'sem'}">Semana</button><button role="tab" data-act="plantab" data-p="cal" aria-selected="${V.planTab === 'cal'}">Todo el plan</button></div>`;
  return seg + (V.planTab === 'cal' ? viewCal() : viewSemana());
}
function renderTabs() {
  document.getElementById('tabs').innerHTML = TABS.map(t => `<button class="tab" data-act="tab" data-tab="${t[0]}" ${V.tab === t[0] ? 'aria-current="page"' : ''}>${IC[t[0]]}${t[1]}</button>`).join('');
  const sb = document.getElementById('srch'); if (sb) sb.setAttribute('aria-pressed', V.tab === 'buscar');
}
function renderHead() {
  const td = todayISO(), n = diff(td, RACE);
  document.getElementById('sub').textContent = n > 0 ? `Quedan ${n} días` : n === 0 ? '¡Hoy es la media maratón!' : 'Media maratón · 19 sep';
}
function backupHTML() {
  return `<section class="card stack"><h2>Copia de seguridad</h2>
    <p class="small mute">Tus datos (sesiones hechas, peso, tests, comidas) se guardan solo en este móvil. Si cambias de teléfono o borras los datos de Safari, se pierden. Copia tus datos de vez en cuando y guárdalos en Notas o en un mensaje a ti misma.</p>
    <button class="btn ghost" data-act="bkcopy">Copiar mis datos</button>
    <label class="f">Para restaurar, pega aquí la copia<textarea id="bk-text" rows="3" placeholder="Pega aquí el texto copiado" style="width:100%;border-radius:8px;border:1px solid var(--line);padding:8px 12px;font:inherit;background:var(--surf);color:var(--ink)"></textarea></label>
    <button class="btn ghost" data-act="bkrestore">Restaurar copia</button><p class="small" id="bk-msg" role="status"></p></section>`;
}
function bkMsg(t) { const m = document.getElementById('bk-msg'); if (m) m.textContent = t; }
async function bkCopy() {
  const txt = 'MEDIA-MARATON-COPIA:' + JSON.stringify(S);
  try { await navigator.clipboard.writeText(txt); bkMsg('Copiado. Pégalo en Notas para guardarlo.'); return; } catch (e) { /* alternativa */ }
  const ta = document.getElementById('bk-text'); if (!ta) return;
  ta.value = txt; ta.focus(); ta.select();
  try { document.execCommand('copy'); bkMsg('Copiado. Pégalo en Notas para guardarlo.'); } catch (e) { bkMsg('Selecciona el texto de la caja y cópialo a mano.'); }
}
function bkRestore() {
  const ta = document.getElementById('bk-text'); if (!ta) return;
  const t = ta.value.trim().replace(/^MEDIA-MARATON-COPIA:/, '');
  try {
    const o = JSON.parse(t);
    if (!o || typeof o !== 'object' || !('done' in o) || !('weights' in o)) throw new Error('formato');
    S = norm(o); S.updated = Date.now(); saveLocal(); render(); bkMsg('Copia restaurada.');
  } catch (e) { bkMsg('No he podido leer esa copia. Comprueba que has pegado todo el texto.'); }
}
function render() {
  const y = window.scrollY;
  const f = { hoy: viewHoy, plan: viewPlanTab, comer: viewComer, rutinas: viewRutinas, progreso: viewProgreso, buscar: viewBuscar }[V.tab] || viewHoy;
  document.getElementById('view').innerHTML = f();
  renderTabs(); renderHead(); setSync(syncMode);
  window.scrollTo(0, y);
}
function go(tab) { V.tab = tab; if (location.hash !== '#' + tab) { try { history.replaceState(null, '', '#' + tab); } catch (e) { location.hash = tab; } } render(); window.scrollTo(0, 0); }
function scrollTo2(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ block: 'start' }); }
const setLog = (d, k, v) => { const L = S.log[d] = S.log[d] || {}; if (L[k] === v) delete L[k]; else L[k] = v; if (!Object.keys(L).length) delete S.log[d]; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, d = b.dataset.date;
  switch (a) {
    case 'tab': return go(b.dataset.tab);
    case 'day': V.date = clamp(add(V.date, Number(b.dataset.n)), START, RACE); return render();
    case 'today': V.date = clamp(todayISO(), START, RACE); return render();
    case 'goto': V.date = d; return go('hoy');
    case 'week': V.week = clamp(V.week + Number(b.dataset.n), 0, 37); return render();
    case 'gotoweek': V.week = Number(b.dataset.w); V.planTab = 'sem'; return go('plan');
    case 'plantab': V.planTab = b.dataset.p; return render();
    case 'gotoplan': V.planTab = 'cal'; return go('plan');
    case 'showopt': V.showOpt = !V.showOpt; return render();
    case 'unfocus': delete V.focus[d]; return render();
    case 'focus': V.focus[d] = b.dataset.key; render(); return window.scrollTo(0, 0);
    case 'done': delete V.focus[d]; if (S.done[d]) delete S.done[d]; else S.done[d] = { k: null }; save(); return render();
    case 'meal': { delete V.focus[d]; const i = Number(b.dataset.i); S.meals[d] = (S.meals[d] || 0) ^ (1 << i); if (!S.meals[d]) delete S.meals[d]; save(); return render(); }
    case 'water': { const n = Number(b.dataset.n); S.water[d] = (S.water[d] || 0) === n ? n - 1 : n; if (!S.water[d]) delete S.water[d]; save(); return render(); }
    case 'waterall': { delete V.focus[d]; const g = waterGoal(d); if ((S.water[d] || 0) >= g) delete S.water[d]; else S.water[d] = g; save(); return render(); }
    case 'tick': delete V.focus[d]; ckSet(d, b.dataset.key, !ckGet(d, b.dataset.key)); save(); return render();
    case 'energy': setLog(d, 'energy', Number(b.dataset.v)); save(); return render();
    case 'pain': setLog(d, 'pain', b.dataset.v); save(); return render();
    case 'recipe': { const id = b.dataset.id; V.eatTab = 'rec'; V.recQ = ''; V.open['r-' + id] = true; go('comer'); scrollTo2('rec-' + id); return; }
    case 'rec': V.eatTab = 'rec'; return go('comer');
    case 'eat': V.eatTab = b.dataset.e; return render();
    case 'dietday': V.dietDay = Number(b.dataset.i); return render();
    case 'menuday': V.dietDay = Number(b.dataset.i); V.eatTab = 'menu'; return go('comer');
    case 'gocompra': V.eatTab = 'compra'; return go('comer');
    case 'gocal': V.eatTab = 'cal'; return go('comer');
    case 'goguia': V.eatTab = 'guia'; V.open[b.dataset.key] = true; return go('comer');
    case 'gortn': V.open['rt-' + b.dataset.id] = true; go('rutinas'); return scrollTo2('rt-' + b.dataset.id);
    case 'gogd': V.open['gd-' + b.dataset.id] = true; go('rutinas'); return scrollTo2('gd-' + b.dataset.id);
    case 'gosettings': go('rutinas'); return scrollTo2('ajustes');
    case 'sq': { V.q = b.dataset.q; render(); const q = document.getElementById('q'); if (q) q.focus(); return; }
    case 'shop': { const k = b.dataset.k; if (S.shop[k]) delete S.shop[k]; else S.shop[k] = 1; save(); return render(); }
    case 'bkcopy': bkCopy(); return;
    case 'bkrestore': bkRestore(); return;
    case 'shopreset': S.shop = {}; save(); return render();
    case 'delw': S.weights = S.weights.filter(w => w.d !== b.dataset.d); save(); return render();
    case 'delt': S.tests = S.tests.filter(t => !(t.d === b.dataset.d && String(t.sec) === b.dataset.s)); save(); return render();
    case 'wkoff': S.wk[d] = 'off'; save(); return render();
    case 'wkon': S.wk[d] = ['09:00', '17:00']; save(); return render();
    case 'wkreset': delete S.wk[d]; save(); return render();
    case 'play': return plOpen(b.dataset.id, d);
    case 'plclose': return plClose();
    case 'plpause': if (PL.run) { PL.run = false; PL.left = Math.max(0, (PL.end - Date.now()) / 1000); } else { PL.run = true; PL.end = Date.now() + PL.left * 1000; } return plPaint();
    case 'plprev': return plGo(PL.i - 1, false);
    case 'plnext': return plGo(PL.i + 1, false);
    case 'plfinish': delete V.focus[PL.date]; ckSet(PL.date, PL.r.key, true); save(); plClose(); return render();
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && PL.r) plClose(); });
document.addEventListener('toggle', e => {
  const k = e.target.dataset && e.target.dataset.key; if (k) V.open[k] = e.target.open;
}, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (/^p-(kg|cm|age)$/.test(t.id)) {
    const v = parseFloat(String(t.value).replace(',', '.'));
    S.profile[t.id.slice(2)] = isFinite(v) ? v : null; save();
    const r = document.getElementById('res'); if (r) r.innerHTML = resultsHTML();
  }
  if (t.id === 'rec-q') { V.recQ = t.value; const l = document.getElementById('rec-list'); if (l) l.innerHTML = recListHTML(t.value); }
  if (t.id === 'q') { V.q = t.value; const l = document.getElementById('sres'); if (l) l.innerHTML = searchResHTML(t.value); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'km-real') { const v = parseFloat(String(t.value).replace(',', '.')); if (S.done[t.dataset.date]) { S.done[t.dataset.date].k = v > 0 && v < 100 ? v : null; save(); } }
  if (t.id === 'lg-sleep') {
    const v = parseFloat(String(t.value).replace(',', '.')), d = t.dataset.date, L = S.log[d] = S.log[d] || {};
    if (v > 0 && v <= 16) L.sleep = v; else delete L.sleep;
    if (!Object.keys(L).length) delete S.log[d]; save();
  }
  if (t.id === 'wk-s' || t.id === 'wk-e') {
    const d = t.dataset.date, s0 = document.getElementById('wk-s').value, e0 = document.getElementById('wk-e').value;
    if (hm(s0) != null && hm(e0) != null && hm(e0) > hm(s0)) { S.wk[d] = [s0, e0]; save(); render(); }
  }
  const mw = /^(wd|ws|we)-([0-6])$/.exec(t.id);
  if (mw) {
    const i = Number(mw[2]), wp = workPattern(), cur = wp[i] || ['09:00', '17:00'];
    if (mw[1] === 'wd') wp[i] = t.checked ? cur : null; else if (/^\d{1,2}:\d{2}$/.test(t.value)) wp[i] = mw[1] === 'ws' ? [t.value, cur[1]] : [cur[0], t.value];
    S.profile.work = wp; save(); render();
  }
  if (t.id === 'set-buf') { const v = parseInt(t.value, 10); S.profile.buf = v >= 15 && v <= 180 ? v : null; save(); render(); }
  if (t.id === 'p-pace') {
    const m = /^\s*(\d{1,2})\s*:\s*(\d{1,2})\s*$/.exec(t.value);
    const v = m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
    if (v >= 240 && v <= 720) { S.profile.pace0 = v; save(); render(); } else { t.value = mmss(paceDef() || 420); }
  }
  if (t.id === 'set-dawn') { S.profile.dawn = t.checked; save(); render(); }
  const m = /^set-(runE|runH|bed)$/.exec(t.id);
  if (m && /^\d{1,2}:\d{2}$/.test(t.value)) { S.profile[m[1]] = t.value; save(); render(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'wf') {
    const kg = parseFloat(document.getElementById('w-kg').value.replace(',', '.')), d = document.getElementById('w-date').value;
    const wa = parseFloat(String(document.getElementById('w-waist').value).replace(',', '.'));
    if (!(kg > 30 && kg < 250) || !d) return;
    S.weights = S.weights.filter(w => w.d !== d); S.weights.push({ d, kg, waist: wa > 40 && wa < 200 ? wa : null }); save(); render();
  }
  if (f.id === 'tf') {
    const d = document.getElementById('t-date').value, dist = Number(document.getElementById('t-dist').value);
    const m = parseInt(document.getElementById('t-min').value, 10), s = parseInt(document.getElementById('t-sec').value || '0', 10);
    const sec = m * 60 + (isFinite(s) ? s : 0);
    if (!d || !(m > 0) || sec < dist * 150 || sec > dist * 900) return;
    S.tests.push({ d, dist, sec }); save(); render();
  }
});
function routeHash() {
  const r = ROUTES[location.hash.slice(1)]; if (!r) return false;
  if (r[1] === 'sem' || r[1] === 'cal') V.planTab = r[1];
  V.tab = r[0]; return true;
}
window.addEventListener('hashchange', () => { const p = V.tab; if (routeHash() && V.tab !== p) render(); else if (location.hash) render(); });

function start(h) {
  h = h || {};
  if (h.tab) Object.assign(V, { tab: h.tab, date: h.date || V.date, week: h.week ?? V.week, dietDay: h.dietDay ?? V.dietDay, planTab: h.planTab || V.planTab, eatTab: h.eatTab || V.eatTab });
  routeHash();
  if (!ROUTES[V.tab]) V.tab = 'hoy';
  V.week = V.week || weekOf(V.date);
  render(); initSync();
}
try { const hot = self.claude && self.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ tab: V.tab, date: V.date, week: V.week, dietDay: V.dietDay, planTab: V.planTab, eatTab: V.eatTab })); } catch (e) { /* ignorar */ }
const hot = self.claude && self.claude.hot;
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
