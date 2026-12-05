"use strict";
// ======================================================
//  Логика боя
// ======================================================
let G = null;            // состояние текущего боя
const TS = 1.15;         // масштаб фигур бойцов
const FIGC = {};         // кэш фигур бойцов по уровням
function unitFig(k, lv) { FIGC[k] = FIGC[k] || []; if (!FIGC[k][lv]) { const f = UF[k](lv); f.L = figLen(f) * TS; let x0 = 1e9, x1 = -1e9, y0 = 1e9; for (const s of f) for (const p of s.p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]) } f.bw = x1 - x0; f.bh = -y0; f.cx = (x0 + x1) / 2; FIGC[k][lv] = f } return FIGC[k][lv] }
function enemyDef(ty) { return ENEMIES[ty] || BOSSES[ty] }
function enemyFig(ty, ph) { return EF[ty](ph) }

// ---------- построение уровня ----------
function buildPath(pts) {
  const S = [], CL = [0], RL = [], RR = [];
  function cr(a, b, c, d, t) { const t2 = t * t, t3 = t2 * t; return [0, 1].map(j => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3)) }
  const n = pts.length; for (let i = 0; i < n - 1; i++) { const a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[Math.min(i + 2, n - 1)]; for (let k = 0; k < 20; k++) S.push(cr(a, b, c, d, k / 20)) } S.push(pts[n - 1]);
  for (let i = 1; i < S.length; i++) CL.push(CL[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  for (let i = 0; i < S.length; i++) { const a = S[Math.max(i - 1, 0)], b = S[Math.min(i + 1, S.length - 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; RL.push([S[i][0] - ty * 30, S[i][1] + tx * 30]); RR.push([S[i][0] + ty * 30, S[i][1] - tx * 30]) }
  for (const E of [RL, RR]) for (let it = 0; it < 8; it++) { const c = E.map(p => p.slice()); for (let i = 1; i < E.length - 1; i++) { E[i][0] = (c[i - 1][0] + c[i][0] * 2 + c[i + 1][0]) / 4; E[i][1] = (c[i - 1][1] + c[i][1] * 2 + c[i + 1][1]) / 4 } }
  return { S, CL, RL, RR, PL: CL[CL.length - 1], EL: figLen([{ p: RL }]) }
}
function pathAt(d) { const { S, CL, PL } = G; if (d <= 0) return S[0]; if (d >= PL) return S[S.length - 1]; let lo = 0, hi = CL.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CL[m] <= d) lo = m; else hi = m } const f = (d - CL[lo]) / ((CL[hi] - CL[lo]) || 1); return [S[lo][0] + (S[hi][0] - S[lo][0]) * f, S[lo][1] + (S[hi][1] - S[lo][1]) * f] }
function distPath(x, y) { let m = 1e9, bi = 0; for (let i = 0; i < G.S.length; i += 2) { const d = (G.S[i][0] - x) ** 2 + (G.S[i][1] - y) ** 2; if (d < m) { m = d; bi = i } } return [Math.sqrt(m), G.CL[bi]] }
function roadFill(c, a) {
  c.save(); c.globalAlpha = a; c.fillStyle = G.lv.snow ? 'rgba(250,252,255,.95)' : 'rgba(240,232,214,.93)'; c.beginPath(); G.RL.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = G.RR.length - 1; i >= 0; i--) c.lineTo(G.RR[i][0], G.RR[i][1]); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(120,100,70,.55)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 4; i < G.S.length - 4; i += 5) { const a = G.S[i - 1], b = G.S[i + 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    for (const o of [-12, 12]) { const x = G.S[i][0] - ty * o, y = G.S[i][1] + tx * o; c.beginPath(); c.moveTo(x - tx * 5, y - ty * 5); c.lineTo(x + tx * 5, y + ty * 5); c.stroke() } }
  c.restore()
}
function snowify(c) { c.save(); c.fillStyle = 'rgba(235,242,255,.38)'; c.fillRect(-100, 0, LW + 200, VH); const r = mulberry(77); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(80,100,140,.5)'; c.lineWidth = 1.2;
  for (let i = 0; i < 70; i++) { const x = r() * LW, y = 120 + r() * (VH - 280), w = 14 + r() * 30; c.beginPath(); c.ellipse(x, y, w, w * .3, 0, P, 2 * P); c.fill(); c.stroke() } c.restore() }
function buildLevelBG() {
  for (const k of ['bgA', 'bgB']) {
    const b = G[k] || (G[k] = document.createElement('canvas')); b.width = cv.width; b.height = cv.height; const c = b.getContext('2d'); gridPaper(c); c.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
    drawPage(c, IMGS[G.lv.img], 'cover'); if (G.lv.snow) snowify(c);
    if (k === 'bgB') { roadFill(c, 1); bgStroke(c, G.RL, K, 3.6, 3, .4); bgStroke(c, G.RR, K, 3.6, 9, .4) }
  }
}
// ---------- генерация волн (детерминированная) ----------
function genWaves(n) {
  const rnd = mulberry(n * 1013 + 7), pool = enemiesFor(n), lv = LEVELS[n], dc = diffCfg(), out = [];
  for (let w = 1; w <= lv.waves; w++) {
    let budget = (9 + 7 * (w - 1)) * (1 + .17 * (n - 1)) * dc.budget; const groups = [];
    if (lv.newE && w <= lv.waves) { const c = Math.max(2, Math.round(3 / ENEMIES[lv.newE].cost) + w - 1); groups.push([lv.newE, c]); budget -= c * ENEMIES[lv.newE].cost }
    let guard = 0; while (budget > 0 && guard++ < 40) {
      const opts = pool.filter(t => ENEMIES[t].cost <= Math.max(1, budget) && (w > 1 || ENEMIES[t].cost <= 3)); const ty = opts[Math.floor(rnd() * opts.length)] || 'inf'; const e = ENEMIES[ty];
      const cnt = Math.max(1, Math.min(e.cost >= 5 ? 2 : 7, Math.round(budget / e.cost * (.3 + rnd() * .3)))); groups.push([ty, cnt]); budget -= cnt * e.cost
    }
    for (let i = groups.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); if (i !== groups.length - 1 || j) [groups[i], groups[j]] = [groups[j], groups[i]] }
    const q = []; let t = .5;
    groups.forEach((g, gi) => { const e = ENEMIES[g[0]], gap = e.cost >= 5 ? 3 : e.sp > 70 ? .6 : 1.1; for (let k = 0; k < g[1]; k++) { q.push({ t, ty: g[0] }); t += gap } t += 2;
      if (w === lv.waves && gi === Math.floor(groups.length * .45)) { q.push({ t, ty: lv.boss, boss: 1 }); t += 4 } });
    if (w === lv.waves && !q.some(x => x.boss)) q.push({ t, ty: lv.boss, boss: 1 });
    out.push(q)
  }
  return out
}
// ---------- старт уровня ----------
function startLevel(n, squad) {
  // карта растягивается на весь экран: координаты дороги и базы масштабируются вместе с картинкой
  const lv = LEVELS[n], m = VH / LH, mx = x => 360 + (x - 360) * m, my = y => y * m;
  const pts = lv.path.map(([x, y]) => [mx(x), my(y)]), bs = lv.base.s, base = { x: clamp(mx(lv.base.x), 90 * bs, LW - 102 * bs), y: Math.min(my(lv.base.y), VH - 172), s: bs };
  const last = pts[pts.length - 1]; last[0] += base.x - mx(lv.base.x); last[1] += base.y - my(lv.base.y);
  const p = buildPath(pts), dc = diffCfg();
  G = Object.assign(p, {
    n, lv, squad: squad.slice(0, 5), towers: [], enemies: [], fx: [], ground: [], mines: [], waves: genWaves(n), wave: 0, waveRun: false, queue: [], waveT: 0, spd: 1,
    ink: 80 + 6 * (n - 1) + dc.ink, inkShown: 0, maxHp: 20 + 3 * shopLv('fort'), hp: 0, sel: null, ghost: null, popup: null, banner: null, endT: 0, baseShake: 0, inkBump: 0, shake: 0,
    picked: 0, loseWhy: '', phase: 'intro', introT: 0, time: 0, weather: lv.weather || null, w: 0, wPrev: 0, wp: [], flash: 0, bgunCool: 0, result: null, tutPages: null, tutI: 0,
    spf: clamp(p.PL / 2000, .5, 1.25), maxLv: maxUnitLv(n), inkIcon: [420, 58]
  });
  G.hp = G.maxHp; G.inkShown = G.ink; G.base = base; G.baseC = [base.x, base.y - 70 * base.s]; G.VH = VH; G.M = m;
  if (WEATHER[G.weather] && WEATHER[G.weather].cosmetic) G.w = 1;
  scr = 'battle'; viewKey = ''; computeView();
  if (TUTORIALS[n] && !SAVE.seen[tutKey(n)]) { G.phase = 'tut'; G.tutPages = TUTORIALS[n]; G.tutI = 0 }
  scr = 'battle'; ambBoomT = 4;
}
function endIntro() { G.phase = 'play'; G.introT = 99; scribble(false); showBanner(Tx('УРОВЕНЬ ') + G.n, K, Tx(G.lv.name), 2.2); sfx('bugle') }
function showBanner(text, col, sub, dur) { G.banner = { text, col: col || K, sub, t: 0, dur: dur || 2 } }
function startWave() {
  if (G.waveRun || G.wave >= G.waves.length || G.phase !== 'play') return; G.queue = G.waves[G.wave].slice(); G.wave++; G.waveT = 0; G.waveRun = true; G.popup = null;
  showBanner(Tx('ВОЛНА ') + G.wave, K, G.endless ? (G.wave % 5 ? null : Tx('Идёт босс!')) : G.wave === G.waves.length ? Tx('Готовься — идёт босс: ') + Tx(BOSSES[G.lv.boss].name) + '!' : null); sfx('bugle');
  const bm = shopLv('bmine'); for (let i = 0; i < bm; i++) { const d = G.PL - 90 - i * 55; if (d > 0) { const p = pathAt(d); G.mines.push({ x: p[0], y: p[1], d, dmg: 150, aoe: 55, own: null }) } }
}
// ---------- враги ----------
function spawn(ty, atD, boss) {
  const d = enemyDef(ty), dc = diffCfg(), lvMul = 1 + .13 * (G.n - 1), hp = boss ? d.hp * dc.boss * (1 + (eraHpm() - 1) * .25) * (BOSS_LV[G.n] || 1) : d.hp * lvMul * dc.hp * eraHpm() * (G.lv.hpm || 1) * (LV_HPM[G.n] || 1) * ((EARLY[SAVE ? SAVE.diff : 'easy'] || [])[G.n] || 1);
  const e = { ty, hp, max: hp, sp: d.sp * (.95 + Math.random() * .1) * dc.sp, arm: d.arm + (boss ? 0 : Math.floor((G.n - 1) / 4)) + (dc.arm && G.n >= 3 ? dc.arm : 0), ink: Math.round(d.ink * dc.reward * (1 + .05 * shopLv('ink'))), dmg: d.dmg || 1, hy: d.hy, sc: d.sc, boss: !!boss, air: !!d.air, veh: !!d.veh,
    d: atD || 0, x: 0, y: 0, ph: Math.random() * 6, flip: false, seed: Math.random() * 100, cool: rr(1.5, 3), cool2: 4, burn: 0, burnT: 0, drop: 0, summoned: false };
  if (e.air) { e.A = [-110, 260 * G.M + rr(-40, 40)]; e.B = [G.baseC[0], G.baseC[1] - 30]; e.LA = Math.hypot(e.B[0] - e.A[0], e.B[1] - e.A[1]); e.x = e.A[0]; e.y = e.A[1]; e.flip = e.B[0] < e.A[0]; sfx(ERA === 'med' ? (d.veh ? 'bugle' : 'roar') : ERA === 'now' ? 'heli' : ERA === 'fut' ? 'hum' : 'plane') }
  else { const p = pathAt(e.d); e.x = p[0]; e.y = p[1] }
  if (d.para || (atD && !boss && ty === 'para')) { e.drop = 1.6 }
  G.enemies.push(e);
  if (boss) { showBanner(Tx(BOSSES[ty].name).toUpperCase() + '!', RED, ERA === 'med' ? 'Не подпускай к замку!' : ERA === 'ww2' ? 'Не дай доехать до базы!' : 'Не подпускай к базе!', 2.6); sfx('alarm') }
  return e
}
function enemyProg(e) { return e.air ? e.d / e.LA : e.d / G.PL }
function enemyPos(e) { return [e.x, e.y - e.hy * e.sc - (e.air ? 0 : 0)] }
// ---------- бойцы ----------
function canPlace(x, y) {
  if (y < 125 + SAFE || y > VH - 175 || x < 44 || x > 700) return false; const b = G.base;
  if (x > b.x - 105 * b.s && x < b.x + 105 * b.s && y > b.y - 175 * b.s && y < b.y + 10) return false;
  if (distPath(x, y - 12)[0] < 58) return false; for (const t of G.towers) if (Math.hypot(t.x - x, t.y - y) < 50) return false; return true
}
function towerAt(p) { let b = null, bd = 36; for (const t of G.towers) { const d = Math.hypot(p[0] - t.x, p[1] - (t.y - 22)); if (d < bd) { bd = d; b = t } } return b }
function ghostAt(p) { const x = p[0], y = p[1] - 62; return { x, y, ok: canPlace(x, y), rich: G.ink >= UNITS[G.sel].cost } }
function place(g) {
  const u = UNITS[G.sel];
  if (!g.ok || !g.rich) { sfx('error'); txt(g.x, g.y - 70, g.rich ? 'Тут нельзя!' : 'Мало чернил!', RED, 28); return }
  G.ink -= u.cost; G.towers.push({ k: G.sel, lv: 1, x: g.x, y: g.y, prog: 0, building: true, cool: .3, flip: g.x > 360, seed: Math.random() * 50, spent: u.cost, stun: 0, kills: 0 }); G.sel = null
}
function upgrade(t) { if (t.lv >= G.maxLv) return; const c = upCost(t.k, t.lv); if (G.ink < c) { sfx('error'); return } G.ink -= c; t.spent += c; t.prog = unitFig(t.k, t.lv).L; t.lv++; t.building = true; G.popup = null; sfx('upgrade') }
function erase(t) { const back = Math.floor(t.spent / 2); G.ink += back; G.towers = G.towers.filter(o => o !== t); G.mines = G.mines.filter(m => m.own !== t); G.popup = null; G.fx.push({ k: 'er', t, life: .6, max: .6 }); txt(t.x, t.y - 70, '+' + back, INK, 30); sfx('erase') }
function txt(x, y, s, col, size, life) { G.fx.push({ k: 'txt', x, y, s, col, size, life: life || 1, max: life || 1 }) }
// ---------- частицы и эффекты ----------
function part(o) { o.k = 'p'; o.max = o.life; G.fx.push(o) }
function blood(x, y, n, floor) { for (let i = 0; i < n; i++) part({ t: 'blood', x, y, vx: rr(-70, 70), vy: rr(-150, -40), g: 520, r: rr(1.5, 3.2), life: rr(.6, 1.1), floor: floor + rr(-6, 6) }) }
function stain(x, y, s) { const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * P, r = s * rr(.6, 1.15); pts.push([Math.cos(a) * r, Math.sin(a) * r * .5]) } const dots = []; for (let i = 0; i < 4; i++) dots.push([rr(-s * 1.8, s * 1.8), rr(-s * .7, s * .7), rr(1.5, 3)]); G.ground.push({ k: 'stain', x, y, pts, dots, life: 12, max: 12 }); if (G.ground.length > 70) G.ground.shift() }
function fireBurst(x, y, n, sp) { for (let i = 0; i < n; i++) part({ t: 'fire', x: x + rr(-sp, sp), y: y + rr(-sp / 2, sp / 2), vx: rr(-40, 40), vy: rr(-120, -30), g: -20, r: rr(6, 15), life: rr(.4, .9) }) }
function smokeBurst(x, y, n, sp) { for (let i = 0; i < n; i++) part({ t: 'smoke', x: x + rr(-sp, sp), y: y + rr(-sp / 2, sp / 2), vx: rr(-25, 25), vy: rr(-60, -20), g: -5, r: rr(8, 16), life: rr(1, 2) }) }
function explosion(x, y, big, noScorch) {
  G.fx.push({ k: 'ring', x, y, life: big ? .6 : .35, max: big ? .6 : .35, R: big ? 140 : 55 }); G.fx.push({ k: 'flash', x, y, life: .15, max: .15, R: big ? 90 : 35 });
  fireBurst(x, y, big ? 40 : 12, big ? 44 : 14); smokeBurst(x, y - 10, big ? 16 : 5, big ? 40 : 14);
  if (big) for (let i = 0; i < 18; i++) part({ t: 'fire', x: x + rr(-30, 30), y: y + rr(-20, 10), vx: rr(-90, 90), vy: rr(-220, -60), g: -10, r: rr(14, 26), life: rr(.7, 1.3) });
  for (let i = 0; i < (big ? 14 : 5); i++) part({ t: 'debris', x, y, vx: rr(-260, 260), vy: rr(-360, -120), g: 620, r: rr(4, 10), a: rr(0, 6), va: rr(-12, 12), life: rr(.8, 1.4), floor: y + rr(0, 30) });
  for (let i = 0; i < (big ? 20 : 6); i++) part({ t: 'spark', x, y, vx: rr(-300, 300), vy: rr(-300, 100), g: 300, r: 2, life: rr(.2, .5) });
  if (!noScorch) G.ground.push({ k: 'scorch', x, y: y + 8, s: big ? 46 : 20, life: big ? 14 : 7, max: big ? 14 : 7, seed: Math.random() * 9 });
  G.shake = Math.max(G.shake, big ? 1 : .3);
}
function stunAt(x, y, r, dur) { for (const t of G.towers) if (!t.building && Math.hypot(t.x - x, t.y - 15 - y) < r) t.stun = Math.max(t.stun, dur) }
function enemyShell(e, t, stun, range) {
  const gx = e.x + (e.flip ? -60 : 60) * e.sc, gy = e.y - 40 * e.sc; if (ERA === 'med') sfx({ m_tower: 'bow', m_turtle: 'xbow', m_king: 'roar' }[e.ty] || 'catapult'); else if (ERA === 'fut') { G.fx.push({ k: 'fl', x: gx, y: gy, a: 0, r: 16, life: .1, max: .1 }); sfx('plasma') } else { G.fx.push({ k: 'fl', x: gx, y: gy, a: 0, r: 22, life: .12, max: .12 }); smokeBurst(gx, gy, 3, 6); sfx('cannon') }
  G.fx.push({ k: 'shell2', x0: gx, y0: gy, x1: t.x + rr(-10, 10), y1: t.y - 10, t: 0, dur: .3, stun })
}
function nearestTower(x, y, r) { let b = null, bd = r * r; for (const t of G.towers) { if (t.building) continue; const d = (t.x - x) ** 2 + (t.y - y) ** 2; if (d < bd) { bd = d; b = t } } return b }
// ---------- урон ----------
function hurt(e, raw, u, tw) {
  if (e.dead || e.drop > 0) return; let d = raw;
  if (u) { if (e.air) d *= u.airx || 1; else d *= u.groundx || 1; if (e.veh) d *= u.vb || 1; if (tw) d *= tw.dmgMul || 1 }
  const arm = u && u.ap ? 0 : e.arm; d = Math.max(1, d - arm); e.hp -= d; e.hit = .08;
  if (e.hp <= 0) { kill(e); if (tw) tw.kills++ }
}
function aoeHit(x, y, r, dmg, u, tw, noAir) { for (const e of G.enemies) { if (e.dead || (noAir && e.air)) continue; const p = enemyPos(e); if (Math.hypot(p[0] - x, p[1] - y) < r + 10 * e.sc) hurt(e, dmg, u, tw) } }
function dropInk(e) {
  const total = e.ink, auto = Math.ceil(total * (.4 + .06 * shopLv('hands'))); let rest = total - auto;
  G.fx.push({ k: 'drop', x0: e.x, y0: e.y - e.hy * e.sc, t: 0, dur: .75, amt: auto });
  const n = e.boss ? 8 : (e.ink >= 14 ? 2 : 1), life = 7.5 + 1.2 * shopLv('hands') + (G.weather === 'smog' ? 3 : 0) + (diffCfg().drop || 0);
  for (let i = 0; i < n; i++) { const a = i === n - 1 ? rest : Math.floor((total - auto) / n); rest -= a; if (a <= 0) continue;
    const sp = e.boss ? 90 : 45; const tx = clamp(e.x + rr(-sp, sp), 40, 690), ty = clamp(e.y + rr(-sp / 2, sp / 1.5), 130, VH - 180);
    G.fx.push({ k: 'gdrop', x0: e.x, y0: e.y - e.hy * e.sc, x: tx, y: ty, t: 0, fall: .45, life, amt: a, landed: false }) }
}
function collectAt(p, r) { let got = false; for (const f of G.fx) if (f.k === 'gdrop' && !f.done && f.t > .2 && Math.hypot(f.x - p[0], f.y - 6 - p[1]) < r) { f.done = 1; got = true; G.picked++;
  G.fx.push({ k: 'drop', x0: f.x, y0: f.y, t: 0, dur: .6, amt: f.amt }); txt(f.x, f.y - 30, '+' + f.amt, INK, 28, .7);
  for (let i = 0; i < 6; i++) part({ t: 'inkspark', x: f.x, y: f.y, vx: rr(-120, 120), vy: rr(-150, 20), g: 300, r: rr(2, 3.5), life: .4 }); sfx('pickup') } return got }
function kill(e) {
  e.dead = true; const def = enemyDef(e.ty);
  if (e.veh || (e.boss && ERA !== 'med')) {
    sfx(e.boss ? 'bigboom' : 'expl'); explosion(e.x, e.y - 20 * e.sc, e.boss);
    if (e.boss) { txt(e.x, e.y - 120, 'БАБАХ!', RED, 90, 1.6); engine(false) }
    if (!e.air) G.ground.push({ k: 'wreck', ty: e.ty, x: e.x, y: e.y, flip: e.flip, ph: e.ph, sc: e.sc, life: e.boss ? 11 : 6, max: e.boss ? 11 : 6, ft: 0 });
    else for (let i = 0; i < 3; i++) setTimeout(() => G && explosion(e.x + rr(-60, 60), e.y + rr(-20, 40), false), i * 220);
    if (def.spawnDeath) for (let i = 0; i < def.spawnDeath; i++) { const n = spawn('inf', Math.max(0, e.d - i * 14)); n.ph = i }
  } else {
    G.fx.push({ k: 'fall', ty: e.ty, ph: e.ph, x: e.x, y: e.y, flip: e.flip, seed: e.seed, sc: e.sc, life: 1.4, max: 1.4 });
    blood(e.x, e.y - e.hy * e.sc, 12, e.y); stain(e.x + (e.flip ? 14 : -14), e.y + 2, 9 * e.sc); sfx('die'); sfx('splat');
    if (e.boss) { for (let i = 0; i < 4; i++) blood(e.x + rr(-30, 30), e.y - rr(20, 80) * e.sc, 14, e.y); stain(e.x, e.y + 4, 26); txt(e.x, e.y - 120, 'ПОВЕРЖЕН!', RED, 80, 1.6); sfx('bigboom'); engine(false) }
  }
  dropInk(e);
}
// ---------- выстрел бойца ----------
function towerFire(t, e, st) {
  const u = UNITS[t.k], m = u.muz, mx = t.x + (t.flip ? -m[0] : m[0]) * TS, my = t.y + m[1] * TS, p = enemyPos(e), ex = p[0] + rr(-4, 4), ey = p[1] + rr(-5, 5);
  sfx(u.snd); t.shotAt = G.time;
  if (u.lob) { const dur = u.r > 1000 ? 1.3 : u.r > 300 ? .95 : .55; G.fx.push({ k: 'lob', x0: mx, y0: my, x1: e.air ? e.x : e.x, y1: e.air ? e.y : e.y - 6, t: 0, dur, st, u, tw: t, big: u.aoe > 80 }); G.fx.push({ k: 'fl', x: mx, y: my, a: Math.random() * P, r: 10, life: .06, max: .06 }); return }
  if (u.flame) { for (let i = 0; i < 6; i++) part({ t: 'fire', x: mx, y: my, vx: (ex - mx) * rr(1.6, 2.4), vy: (ey - my) * rr(1.6, 2.4) - 10, g: -30, r: rr(4, 8), life: rr(.3, .5) });
    for (const o of G.enemies) { if (o.dead || o.air) continue; const q = enemyPos(o); if (Math.hypot(q[0] - p[0], q[1] - p[1]) < st.aoe + 10) { hurt(o, st.d, u, t); o.burn = Math.max(o.burn, st.burn * (t.dmgMul || 1)); o.burnT = 2 } } return }
  if (u.proj === 'laser' || u.proj === 'rail' || u.proj === 'ion') { const w = u.proj === 'ion' ? 5 : u.proj === 'rail' ? 3 : 1.8, l = u.proj === 'ion' ? .22 : u.proj === 'rail' ? .16 : .08; G.fx.push({ k: 'beam', x0: mx, y0: my, x1: ex, y1: ey, w, life: l, max: l, col: u.proj === 'ion' ? '#7c3aed' : RED }) }
  else if (u.proj) { const dist = Math.hypot(ex - mx, ey - my); const thr = u.proj === 'knife' || u.proj === 'stone' || u.proj === 'spear'; G.fx.push({ k: 'arw', kind: u.proj, x0: mx, y0: my, x1: ex, y1: ey, t: 0, dur: thr ? clamp(dist / 700, .16, .42) : clamp(dist / 1300, .05, .3) }); if (u.proj === 'ball') { G.fx.push({ k: 'fl', x: mx, y: my, a: Math.random() * P, r: 16, life: .06, max: .06 }); smokeBurst(mx, my, 2, 5) } }
  else { G.fx.push({ k: 'tr', x0: mx, y0: my, x1: ex, y1: ey, w: u.snd === 'sniper' || u.snd === 'cannon' ? 2.6 : u.snd === 'mg' || u.snd === 'smg' ? 1.5 : 2, life: .09, max: .09, col: u.snd === 'rocket' ? GREY : K });
  G.fx.push({ k: 'fl', x: mx, y: my, a: Math.random() * P, r: u.snd === 'cannon' ? 18 : u.snd === 'sniper' ? 14 : 9, life: .06, max: .06 }) }
  if (!u.proj && u.snd !== 'mg' && u.snd !== 'smg' && u.snd !== 'hmg' && u.snd !== 'aa') part({ t: 'shell', x: mx - (t.flip ? -12 : 12), y: my, vx: (t.flip ? 1 : -1) * rr(20, 60), vy: rr(-120, -60), g: 500, r: 2, life: .5, floor: t.y });
  if (u.aoe) { explosion(ex, ey, false, e.air); aoeHit(ex, ey, st.aoe, st.d, u, t, !e.air) }
  else hurt(e, st.d, u, t);
  if (u.pierce) { let best = null, bd = 1e9; for (const o of G.enemies) { if (o === e || o.dead) continue; const q = enemyPos(o), d = Math.hypot(q[0] - ex, q[1] - ey); if (d < 120 && d < bd) { bd = d; best = o } } if (best) { const q = enemyPos(best); G.fx.push({ k: 'tr', x0: ex, y0: ey, x1: q[0], y1: q[1], w: 2, life: .09, max: .09, col: K }); hurt(best, st.d, u, t) } }
  if (!e.veh && !e.air && !u.aoe && (u.snd !== 'mg' && u.snd !== 'smg' || Math.random() < .4)) blood(ex, ey, u.snd === 'sniper' ? 8 : 3, e.y);
  if (e.veh) for (let i = 0; i < 3; i++) part({ t: 'spark', x: ex, y: ey, vx: rr(-160, 160), vy: rr(-160, 60), g: 300, r: 2, life: .25 });
  if (u.snd === 'sniper' && !u.proj && Math.random() < .4) txt(mx + (t.flip ? -20 : 20), my - 26, 'БАХ!', RED, 30, .5);
}
// ---------- погода ----------
function weatherMod(key) { const w = WEATHER[G.weather]; if (!w || w.cosmetic || !w[key]) return 1; return 1 - (1 - w[key]) * G.w }
function updateWeather(dt) {
  const wd = WEATHER[G.weather]; if (!wd) return;
  if (!wd.cosmetic) { const p = (G.time + 8) % 38; G.w = p < 12 ? 0 : p < 15 ? (p - 12) / 3 : p < 31 ? 1 : p < 34 ? 1 - (p - 31) / 3 : 0;
    if (G.w > 0 && G.wPrev === 0) { showBanner(Tx(wd.name).toUpperCase() + '!', INK, wd.desc ? (Tx(wd.desc).split(':')[1] || '').trim() : null, 2.6); sfx('whistle') } G.wPrev = G.w }
  // фоновые звуки погоды
  const ww = G.w; if (G.weather === 'rain' || G.weather === 'storm') ambLoop('rain', .25 * ww); if (['sand', 'blizzard', 'storm', 'snow'].includes(G.weather)) ambLoop('wind', (G.weather === 'snow' ? .08 : .3) * ww);
  // молнии
  if ((G.weather === 'rain' || G.weather === 'storm') && ww > .7 && Math.random() < dt * .08) { G.flash = .35; sfx('thunder'); const live = G.enemies.filter(e => !e.dead && !e.air); if (live.length) { const e = live[Math.floor(Math.random() * live.length)]; G.fx.push({ k: 'bolt', x: e.x, y: e.y - 20, life: .3, max: .3, seed: Math.random() * 9 }); hurt(e, 80); explosion(e.x, e.y, false) } }
  // частицы погоды
  const want = { snow: 70, sand: 90, rain: 140, fog: 14, blizzard: 160, storm: 150, smog: 18, night: 0 }[G.weather] * ww | 0;
  while (G.wp.length < want) G.wp.push(newWP(true)); if (G.wp.length > want) G.wp.length = want;
  const wind = { sand: 420, blizzard: 260, storm: 180, snow: 30, rain: 60, fog: 18, smog: 25 }[G.weather] || 0;
  for (const q of G.wp) { q.x += (q.vx + wind) * dt; q.y += q.vy * dt; q.a += dt; if (q.x > LW + 60 || q.y > VH + 40) Object.assign(q, newWP(false)) }
  // ветер шторма сдувает капли
  if (G.weather === 'storm' && ww > 0) for (const f of G.fx) if (f.k === 'gdrop' && f.landed) f.x += 18 * ww * dt;
}
function newWP(any) {
  const t = G.weather, x = any ? rr(-60, LW) : rr(-200, -20), y = any ? rr(0, VH) : rr(-40, VH);
  if (t === 'rain' || t === 'storm') return { x: any ? rr(0, LW) : rr(-100, LW), y: any ? rr(0, VH) : -20, vx: 80, vy: rr(700, 900), a: 0, s: rr(10, 18) };
  if (t === 'snow' || t === 'blizzard') return { x: any ? rr(0, LW) : rr(-100, LW), y: any ? rr(0, VH) : -10, vx: rr(-20, 20), vy: rr(40, 90) * (t === 'blizzard' ? 2 : 1), a: rr(0, 6), s: rr(2, 4.5) };
  if (t === 'fog' || t === 'smog') return { x, y: rr(100, VH - 180), vx: rr(5, 20), vy: 0, a: 0, s: rr(70, 150) };
  return { x, y, vx: rr(100, 200), vy: rr(-10, 25), a: 0, s: rr(6, 22) }
}
// ---------- главный шаг боя ----------
function battleUpdate(rdt) {
  const g = G; if (g.banner) { g.banner.t += rdt; if (g.banner.t > g.banner.dur) g.banner = null }
  if (g.phase === 'intro') { g.introT += rdt; scribble(g.introT < 5.6 && !(g.introT > 3.4 && g.introT < 3.8)); if (g.introT > 6.2) endIntro(); updateWeather(rdt); return }
  if (g.phase === 'tut') { scribble(false); return }
  if (g.phase !== 'play') { scribble(false); engine(false); if (g.phase !== 'pause') stepFx(rdt); return }
  const dt = rdt * g.spd; g.time += dt; if (g.skills) extrasTick(g, dt); updateWeather(dt); ambTick(rdt, true);
  g.inkShown += (g.ink - g.inkShown) * Math.min(1, rdt * 10); g.inkBump = Math.max(0, g.inkBump - rdt * 3); g.baseShake = Math.max(0, g.baseShake - rdt); g.flash = Math.max(0, g.flash - rdt);
  // ауры поддержки
  for (const t of g.towers) { t.rateMul = 1; t.dmgMul = 1 }
  for (const s of g.towers) { const u = UNITS[s.k]; if (s.building || s.stun > 0 || (u.support !== 'radio' && u.support !== 'officer')) continue; const st = unitStats(s.k, s.lv);
    for (const t of g.towers) if (t !== s && Math.hypot(t.x - s.x, t.y - s.y) < st.r) { if (u.support === 'radio') t.rateMul = Math.max(t.rateMul, 1.3 + .1 * (s.lv - 1)); else t.dmgMul = Math.max(t.dmgMul, 1.35 + .1 * (s.lv - 1)) } }
  let drawing = false;
  for (const t of g.towers) { t.stun = Math.max(0, t.stun - dt); if (t.building) { const L = unitFig(t.k, t.lv).L; t.prog += unitFig(t.k, 2).L / 1.15 * rdt; drawing = true; if (t.prog >= L * 1.04) { t.building = false; sfx('place') } } }
  scribble(drawing);
  if (g.waveRun) { g.waveT += dt; while (g.queue.length && g.queue[0].t <= g.waveT) { const q = g.queue.shift(); if (q.ty === 'para') spawn('para', g.PL * rr(.25, .65)); else spawn(q.ty, 0, q.boss) } }
  const esp = weatherMod('esp');
  // ---- враги ----
  for (const e of g.enemies) {
    if (e.dead) continue; const def = enemyDef(e.ty); e.hit = Math.max(0, (e.hit || 0) - dt);
    if (e.burnT > 0) { e.burnT -= dt; hurt(e, e.burn * dt); if (Math.random() < dt * 8) part({ t: 'fire', x: e.x + rr(-6, 6), y: e.y - rr(10, 40), vx: 0, vy: -50, g: -10, r: rr(4, 7), life: .4 }); if (e.dead) continue }
    if (def.regen) e.hp = Math.min(e.max, e.hp + def.regen * dt);
    if (e.drop > 0) { e.drop -= dt; continue }
    let sp = e.sp * esp * (e.aura ? 1.3 : 1) * (g.blots ? blotSlow(e) : 1); e.aura = false; if (!e.air) sp *= g.spf;
    e.d += sp * dt; e.ph += dt * e.sp * .13;
    if (e.air) {
      const u = Math.min(1, e.d / e.LA); e.x = lerp(e.A[0], e.B[0], u); e.y = lerp(e.A[1], e.B[1], u) + Math.sin(g.time * 2) * 4;
      if (u >= 1) { reachBase(e); continue }
    } else {
      if (e.d >= g.PL) { reachBase(e); continue }
      const p = pathAt(e.d), p2 = pathAt(e.d + 10); if (p2[0] < p[0] - .5) e.flip = true; else if (p2[0] > p[0] + .5) e.flip = false; e.x = p[0]; e.y = p[1];
    }
    // мины
    if (!e.air) for (const m of g.mines) if (!m.boom && Math.hypot(m.x - e.x, m.y - e.y) < 20) { m.boom = 1; if (ERA === 'med') { sfx('trap'); txt(m.x, m.y - 40, 'КЛАЦ!', K, 30, .6); for (let i = 0; i < 6; i++) part({ t: 'debris', x: m.x, y: m.y, vx: rr(-120, 120), vy: rr(-200, -60), g: 500, r: rr(3, 6), a: rr(0, 6), life: .6 }) } else { explosion(m.x, m.y, false); sfx('expl') } aoeHit(m.x, m.y - 15, m.aoe, m.dmg, { ap: 1 }, m.own) }
    // способности
    e.cool -= dt;
    if (def.flamer && e.cool <= 0) { const t = nearestTower(e.x, e.y, 95); if (t) { e.cool = 3; t.stun = Math.max(t.stun, 1.2); sfx('flame'); flameJet(e, t) } else e.cool = .5 }
    if (def.healer && e.cool <= 0) { e.cool = 1; let any = false; for (const o of g.enemies) if (o !== e && !o.dead && !o.air && Math.hypot(o.x - e.x, o.y - e.y) < 90 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + 12); any = true; part({ t: 'heal', x: o.x, y: o.y - 40, vx: 0, vy: -40, g: 0, r: 5, life: .6 }) } }
    if (def.sapper && e.cool <= 0) { const t = nearestTower(e.x, e.y, 85); if (t) { e.cool = 5; G.fx.push({ k: 'dyn', x0: e.x, y0: e.y - 30, x1: t.x, y1: t.y - 10, t: 0, dur: .6, tw: t }) } else e.cool = .5 }
    if (def.shooter && e.cool <= 0) { const t = nearestTower(e.x, e.y, 230); if (t) { e.cool = 4; G.fx.push({ k: 'tr', x0: e.x, y0: e.y - 30, x1: t.x, y1: t.y - 25, w: 2, life: .12, max: .12, col: EN }); t.stun = Math.max(t.stun, 1.6); sfx(ERA === 'med' ? 'xbow' : ERA === 'fut' ? 'laser' : 'sniper') } else e.cool = .5 }
    if (def.gunner && e.cool <= 0) { const t = nearestTower(e.x, e.y, e.boss ? 270 : 200); if (t) { e.cool = e.boss ? 4 : 4.2; enemyShell(e, t, e.boss ? 1.2 : 1.3) } else e.cool = .5 }
    if (def.artillery && e.cool <= 0) { const t = nearestTower(e.x, e.y, 400); if (t) { e.cool = 2.4; enemyShell(e, t, 2.1) } else e.cool = .6 }
    if (def.burner && e.cool <= 0) { e.cool = 3; let any = false; for (const t of g.towers) if (!t.building && Math.hypot(t.x - e.x, t.y - e.y) < 120) { t.stun = Math.max(t.stun, 1.8); flameJet(e, t); any = true } if (any) sfx('flame') }
    if (def.bomber && e.cool <= 0) { const t = nearestTower(e.x, e.y + 40, 120); if (t) { e.cool = 1.3; G.fx.push({ k: 'bomb', x: e.x, y: e.y, y1: t.y - 5, vx: (e.B[0] - e.A[0]) / e.LA * e.sp * .6, t: 0 }); sfx('whistle') } else e.cool = .4 }
    if (def.dropper && e.cool <= 0) { e.cool = 5; const [, d] = distPath(e.x, e.y + 100); const n = spawn('para', clamp(d, 40, g.PL - 120)); n.drop = 1.6; n.fromAir = 1 }
    if (def.aura) { for (const o of g.enemies) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 130) { o.aura = true; o.hp = Math.min(o.max, o.hp + 5 * dt) } if (e.cool <= 0) { e.cool = 6; for (let i = 0; i < 2; i++) spawn('inf', Math.max(0, e.d - 30 - i * 15)) } }
    if (def.summoner) { if (!e.summoned && e.hp < e.max * .5) { e.summoned = true; spawn('lighttank', Math.max(0, e.d - 60)); spawn('lighttank', Math.max(0, e.d - 140)); showBanner('ПОДКРЕПЛЕНИЕ!', RED, null, 1.6) } e.cool2 -= dt; if (e.cool2 <= 0) { e.cool2 = 8; for (let i = 0; i < 3; i++) spawn('inf', Math.max(0, e.d - 40 - i * 15)) } }
  }
  // ---- бойцы ----
  const rngM = weatherMod('rng'), rateM = weatherMod('rate');
  for (const t of g.towers) {
    if (t.building || t.stun > 0) continue; const u = UNITS[t.k], st = unitStats(t.k, t.lv); if (!g.waveRun && (u.support === 'medic' || u.support === 'supply' || u.support === 'miner')) continue; t.cool -= dt * rateM * t.rateMul; if (t.cool > 0) continue;
    if (u.support === 'medic') { t.cool = st.rt; if (g.hp < g.maxHp) { g.hp++; txt(g.baseC[0], g.baseC[1] - 60, '+1 HP', GREEN, 28); sfx('heal') } for (const o of g.towers) if (Math.hypot(o.x - t.x, o.y - t.y) < st.r && o.stun > 0) { o.stun = 0; part({ t: 'heal', x: o.x, y: o.y - 50, vx: 0, vy: -40, g: 0, r: 6, life: .7 }) } continue }
    if (u.support === 'supply') { t.cool = st.rt; const a = 4 + 2 * t.lv, side = Math.random() < .5 ? -1 : 1, tx = clamp(t.x + side * rr(34, 58), 40, 690), ty = clamp(t.y + rr(-14, 22), 130, VH - 180);
      G.fx.push({ k: 'gdrop', x0: t.x + side * 14, y0: t.y - 30, x: tx, y: ty, t: 0, fall: .45, life: 12 + 1.2 * shopLv('hands'), amt: a, landed: false }); sfx('drop'); continue }
    if (u.support === 'miner') { t.cool = st.rt; const mine = g.mines.filter(m => m.own === t && !m.boom); if (mine.length < 2 + t.lv) { for (let tries = 0; tries < 8; tries++) { const d = rr(0, g.PL); const p = pathAt(d); if (Math.hypot(p[0] - t.x, p[1] - t.y) < st.r) { g.mines.push({ x: p[0] + rr(-10, 10), y: p[1] + rr(-8, 8), d, dmg: st.d * (t.dmgMul || 1), aoe: st.aoe, own: t }); sfx('click'); break } } } continue }
    if (u.support) { t.cool = 1; continue }
    const R = st.r * rngM, minR = st.min || 0; let best = null, bp = -1;
    for (const e of g.enemies) { if (e.dead || e.drop > 0) continue; if (e.air && !u.air) continue; const p = enemyPos(e), dd = Math.hypot(p[0] - t.x, p[1] - (t.y - 20)); if (dd > R || dd < minR) continue; const pr = enemyProg(e) + (e.boss ? .02 : 0); if (pr > bp) { bp = pr; best = e } }
    if (!best) { t.cool = 0; continue } t.cool = st.rt; t.flip = best.x < t.x; towerFire(t, best, st);
  }
  // пулемёт базы
  const bg = shopLv('bgun'); if (bg) { g.bgunCool -= dt; if (g.bgunCool <= 0) { const R = 150 + 15 * bg; let best = null, bd = R; for (const e of g.enemies) { if (e.dead || e.drop > 0) continue; const p = enemyPos(e), d = Math.hypot(p[0] - g.baseC[0], p[1] - (g.baseC[1] - 40)); if (d < bd) { bd = d; best = e } }
    if (best) { g.bgunCool = .3 - .02 * bg; const p = enemyPos(best), gx = g.baseC[0] + 20, gy = g.baseC[1] - 55 * g.base.s; if (ERA === 'med') G.fx.push({ k: 'arw', kind: 'bolt', x0: gx, y0: gy, x1: p[0], y1: p[1], t: 0, dur: .12 }); else if (ERA === 'fut') G.fx.push({ k: 'beam', x0: gx, y0: gy, x1: p[0], y1: p[1], w: 1.6, life: .07, max: .07, col: RED }); else { G.fx.push({ k: 'tr', x0: gx, y0: gy, x1: p[0], y1: p[1], w: 1.5, life: .06, max: .06, col: K }); G.fx.push({ k: 'fl', x: gx, y: gy, a: 0, r: 8, life: .05, max: .05 }) } hurt(best, 6 + 4 * bg, { air: 1 }); sfx(ERA === 'med' ? 'xbow' : ERA === 'fut' ? 'pulse' : 'mg') } else g.bgunCool = .2 } }
  g.enemies = g.enemies.filter(e => !e.dead); g.mines = g.mines.filter(m => !m.boom);
  const boss = g.enemies.find(e => e.boss); engine(!!boss && (ERA !== 'med' || (boss.veh && !boss.air)), boss && boss.air ? 'air' : 'ground');
  stepFx(dt);
  if (g.waveRun && !g.queue.length && !g.enemies.length) { g.waveRun = false; g.spd = 1;
    if (g.endless) { g.waves.push(genEndless(g.wave + 1)); const bonus = 20 + g.wave; g.ink += bonus; g.inkBump = 1; showBanner(Tx('ВОЛНА ') + g.wave + Tx(' ОТБИТА!'), GREEN, '+' + bonus + Tx(' чернил'), 2.2); sfx('clear') } else if (g.wave >= g.waves.length) g.endT = 1.8; else { g.ink += 30; g.inkBump = 1; showBanner('ВОЛНА ПРОЙДЕНА!', GREEN, '+30 чернил', 2.2); sfx('clear') } }
  if (g.endT > 0) { g.endT -= rdt; if (g.endT <= 0) winLevel() }
  if (g.hp <= 0 && g.phase === 'play') loseLevel();
}
function reachBase(e) {
  e.dead = true; G.baseShake = .5;
  if (e.boss) { G.hp = 0; G.loseWhy = Tx(enemyDef(e.ty).name) + Tx(ERA === 'med' ? ' ворвался в замок!' : ' прорвался на базу!'); explosion(G.baseC[0], G.baseC[1], true); sfx('bigboom'); engine(false) }
  else { G.hp = Math.max(0, G.hp - e.dmg); sfx('castle'); txt(G.baseC[0], G.baseC[1] - 90, '-' + e.dmg + ' HP', RED, 36); if (G.hp <= 0) G.loseWhy = ERA === 'med' ? 'Враги захватили замок…' : 'Враги захватили базу…' }
}
function flameJet(e, t) { const fx0 = e.x + (e.flip ? -30 : 30) * e.sc, fy0 = e.y - 27 * e.sc, dx = t.x - fx0, dy = t.y - 20 - fy0; for (let i = 0; i < 18; i++) { const u = rr(.1, 1); part({ t: 'fire', x: fx0 + dx * u * .2, y: fy0 + dy * u * .2, vx: dx * rr(1.4, 2.2), vy: dy * rr(1.4, 2.2) - 20, g: -40, r: rr(4, 9), life: rr(.35, .6) }) } }
function stepFx(dt) {
  const g = G; g.shake = Math.max(0, g.shake - dt * 1.6);
  for (const q of g.ground) { q.life -= dt; if (q.k === 'wreck' && q.life > 3) { q.ft -= dt; if (q.ft <= 0) { q.ft = .09; fireBurst(q.x + rr(-30, 30) * q.sc, q.y - 30 * q.sc, 1, 6); if (Math.random() < .3) smokeBurst(q.x + rr(-20, 20), q.y - 55 * q.sc, 1, 6) } } }
  g.ground = g.ground.filter(q => q.life > 0);
  for (const f of g.fx) {
    if (f.k === 'drop') { f.t += dt; if (f.t >= f.dur) { f.done = 1; g.ink += f.amt; g.inkBump = 1; sfx('drop') } }
    else if (f.k === 'gdrop') { f.t += dt; if (!f.landed && f.t >= f.fall) { f.landed = true; sfx('land') } if (f.t >= f.life || f.x > LW + 20) { f.done = 1; smokeBurst(f.x, f.y, 2, 4) } }
    else if (f.k === 'beam') { f.life -= dt; if (f.life <= 0) f.done = 1 }
    else if (f.k === 'arw') { f.t += dt; if (f.t >= f.dur) { f.done = 1; if (f.kind === 'arrow' || f.kind === 'bolt' || f.kind === 'spear') G.ground.push({ k: 'stuck', x: f.x1 + rr(-8, 8), y: f.y1 + rr(14, 30), a: Math.atan2(f.y1 - f.y0, f.x1 - f.x0), life: 4, max: 4 }) } }
    else if (f.k === 'shell2') { f.t += dt; if (f.t >= f.dur) { f.done = 1; explosion(f.x1, f.y1, false); sfx('expl'); stunAt(f.x1, f.y1, 45, f.stun) } }
    else if (f.k === 'dyn') { f.t += dt; if (f.t >= f.dur) { f.done = 1; explosion(f.x1, f.y1, false); sfx('expl'); stunAt(f.x1, f.y1, 50, 2.5) } }
    else if (f.k === 'bomb') { f.t += dt; f.x += f.vx * dt; f.y += (80 + f.t * 600) * dt; if (f.y >= f.y1) { f.done = 1; explosion(f.x, f.y1, false); sfx('expl'); stunAt(f.x, f.y1, 60, 2.5) } }
    else if (f.k === 'lob') { f.t += dt; if (f.t >= f.dur) { f.done = 1; explosion(f.x1, f.y1, f.big); sfx('expl'); aoeHit(f.x1, f.y1 - 15, f.st.aoe, f.st.d, f.u, f.tw, true) } }
    else if (f.k === 'p') { f.life -= dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.a !== undefined) f.a += f.va * dt;
      if (f.floor !== undefined && f.y > f.floor && f.vy > 0) { f.y = f.floor; f.vx *= .3; f.vy = 0; f.g = 0; f.va = 0; if (f.t === 'blood') f.life = Math.min(f.life, .25) } if (f.life <= 0) f.done = 1 }
    else { f.life -= dt; if (f.k === 'txt') f.y -= 30 * dt; if (f.life <= 0) f.done = 1 }
  }
  g.fx = g.fx.filter(f => !f.done); if (g.fx.length > 700) g.fx.splice(0, g.fx.length - 700);
}
function winLevel() {
  const r = G.hp / G.maxHp, stars = r >= .9 ? 3 : r >= .5 ? 2 : 1; const res = finishLevel(G.n, stars); G.result = Object.assign({ stars }, res); G.phase = 'win'; sfx('win'); engine(false); scribble(false); ambStop()
}
function loseLevel() { G.phase = 'lose'; sfx('lose'); engine(false); scribble(false); ambStop() }
