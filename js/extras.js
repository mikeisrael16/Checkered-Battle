"use strict";
// ======================================================
//  Дополнительные режимы и системы:
//  карта кампании, звёздные испытания, бесконечный бой, ежедневное задание,
//  герои эпох, умения командира (Клякса и Ластик), альбом боссов,
//  ежедневный вход и сундуки за звёзды, характеристики бойца на поле.
// ======================================================
let MODE = null;            // null | {type:'chal', id} | {type:'endless'} | {type:'daily', plan}
const TODAY = () => new Date().toLocaleDateString('sv');
function eraIdx(e) { return Math.max(0, ERA_IDS.indexOf(e || ERA)) }
function eraMul(e) { return 1 + .3 * eraIdx(e) }
function ensureRoot() { if (!ROOT) return; ROOT.album = ROOT.album || {}; ROOT.endless = ROOT.endless || {} }

// ---------- звёздные испытания ----------
const CHALS = {
  nohp: { name: () => Tx('Без потерь'), desc: 'Не потеряй ни одного HP базы' },
  three: { name: () => Tx('Только 3 бойца'), desc: 'На поле не больше трёх бойцов' },
  noup: { name: () => Tx('Без улучшений'), desc: 'Бойцов нельзя улучшать' },
  nomg: { name: () => Tx('Без бойца «') + Tx(UNITS.mg.name) + '»', desc: 'Этот боец не идёт в бой' },
};
const CHAL_IDS = ['nohp', 'three', 'noup', 'nomg'];
function levelChal(n, e) { return CHAL_IDS[(n * 3 + eraIdx(e)) % 4] }
function chalDone(n, e) { return !!(SAVE && SAVE.chal[(e || ERA) + ':' + n]) }
function chalReward(e) { return Math.round(40 * eraMul(e)) }
function banned() { return MODE && MODE.type === 'chal' && MODE.id === 'nomg' ? ['mg'] : [] }

// ---------- герои эпох ----------
const HERO_COST = { med: 900, ww2: 1200, now: 1600, fut: 2000 };
UNITS.hero = { name: 'Герой', desc: 'Особый боец эпохи.', cost: 0, r: 200, d: 44, rt: .6, air: 1, ap: 1, aoe: 32, snd: 'rifle', muz: [30, -30], from: 99 };
function heroStar(f, x, y) { const pts = []; for (let i = 0; i <= 10; i++) { const a = -P / 2 + i * P / 5, q = i % 2 ? 2.6 : 6; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]) } f.add(pts, GOLD, 2.2) }
const HERO_UF = {
  med(lv) { const f = F(); f.add([[-4, -33], [-15, -10], [-8, -3]], RED, 2.8); mBody(f, 0, 'stand', 'great'); f.add(circ(-10, -24, 7, 12), K, 2.6).add(ln(-15, -24, -5, -24), GOLD, 1.8)
    .add([[0, -31], [9, -27], [15, -28]], K).add(ln(-6, -24, 26, -28), K, 3.4).add([[18, -38], [24, -28], [18, -18]], K, 2.8).add([[18, -38], [12, -27], [18, -18]], K, 1.2); heroStar(f, 0, -62); return f },
  ww2(lv) { const f = F(); bags(f, 4, -1); body(f, 0, 'stand', 'helmet'); f.add([[0, -31], [8, -26], [14, -28]], K).add(ln(-6, -24, 28, -28), K, 4).add(circ(6, -21, 5, 10), K, 2.4).add(ln(28, -28, 34, -29), GREY, 2).add(circ(-3, -27, 2, 6), GOLD, 2); heroStar(f, 0, -62); return f },
  now(lv) { const f = F(); nBody(f, 0, 'stand', 'mhn'); f.add(rc(-15, -36, -6, -18), K, 2.6).add(ln(-12, -36, -14, -48), K, 1.6).add([[0, -31], [8, -27], [14, -29]], K).add(ln(-6, -24, 30, -30), K, 3.6).add(rc(6, -36, 14, -31), K, 2).add(ln(10, -28, 11, -20), K, 2.6).add(circ(-2, -28, 2, 6), GOLD, 2); heroStar(f, 0, -62); return f },
  fut(lv) { const f = F(); f.add([[-4, -33], [-15, -10], [-8, -3]], RED, 2.8); fBody(f, 0, 'stand'); f.add([[0, -31], [8, -27], [14, -29]], K).add(ln(-8, -25, 40, -31), K, 2.6).add(ln(-8, -22, 40, -28), K, 2.6).add(rc(10, -34, 14, -24), K, 1.8).add(ln(38, -30, 44, -30), RED, 2.6).add(circ(-2, -28, 2, 6), GOLD, 2); heroStar(f, 0, -62); return f },
};
const HERO_U = {
  med: { name: 'Рыцарь-герой', desc: 'Легендарный рыцарь с тяжёлым арбалетом. Бьёт сильно, по площади и пробивает броню.', snd: 'xbow', muz: [26, -28], proj: 'bolt' },
  ww2: { name: 'Ветеран', desc: 'Прошёл всю войну. Мощная очередь по площади, пробивает броню.', snd: 'hmg', muz: [34, -29], proj: null },
  now: { name: 'Спецназовец «Гром»', desc: 'Лучший боец отряда. Бьёт сильно, по площади и пробивает броню.', snd: 'ar', muz: [32, -30], proj: null },
  fut: { name: 'Киборг X-7', desc: 'Боевой киборг с рельсотроном. Бьёт сильно, по площади и пробивает броню.', snd: 'rail', muz: [44, -30], proj: 'rail' },
};
for (const e of ERA_IDS) { ERA_DATA[e].uf.hero = HERO_UF[e]; ERA_DATA[e].units.hero = HERO_U[e] }
setEra(ERA);
const _unitStats = unitStats;
unitStats = function (k, lv) {
  const s = _unitStats(k, lv); if (k !== 'hero') return s;
  const n = G ? (G.endless ? 6 + Math.min(14, G.wave / 3) : G.n) : 1; s.d *= 1 + .2 * (n - 1); s.r = 200 + 6 * (n - 1); return s
};
function heroOwned(e) { return !!(SAVE && SAVE.heroes[e || ERA]) }

// ---------- бесконечный бой ----------
const ENDLESS_MAP = { med: 5, ww2: 4, now: 4, fut: 7 };
function endlessOpen(e) { return !!(SAVE && SAVE.eras[e] && SAVE.eras[e].cleared[10]) }
function anyEndless() { return ERA_IDS.some(endlessOpen) }
function genEndless(k) {
  const rnd = mulberry(k * 977 + (eraIdx() + 1) * 31), pool = enemiesFor(10), dc = diffCfg(); let budget = (6 + 6 * k + .25 * k * k) * dc.budget; const q = []; let t = .5, guard = 0;
  while (budget > 0 && guard++ < 60) { const opts = pool.filter(ty => ENEMIES[ty].cost <= Math.max(1, budget) && (k > 3 || ENEMIES[ty].cost <= 4)); const ty = opts[Math.floor(rnd() * opts.length)] || 'inf', e = ENEMIES[ty];
    const cnt = Math.max(1, Math.min(e.cost >= 5 ? 2 : 6, Math.round(budget / e.cost * (.3 + rnd() * .3)))); const gap = Math.max(.4, 1 - k * .03); for (let i = 0; i < cnt; i++) { q.push({ t, ty }); t += (e.cost >= 5 ? 3 : e.sp > 70 ? .6 : 1.05) * gap } t += 2 * gap; budget -= cnt * e.cost }
  if (k % 5 === 0) { const i = Math.floor(q.length * .5), b = LEVELS[((k / 5 - 1) % 10) + 1].boss; q.splice(i, 0, { t: q[i] ? q[i].t : t, ty: b, boss: 1 }) }
  return q
}
function endlessRecords(e) { ensureRoot(); return ROOT.endless[e] || [] }

// ---------- ежедневное задание ----------
function dailyPlan() {
  const d = TODAY(), rnd = mulberry(+d.replace(/-/g, '') + 17), eras = ERA_IDS.filter(e => eraOpen(e)), era = eras[Math.floor(rnd() * eras.length)];
  const n = 1 + Math.floor(rnd() * Math.max(1, SAVE.eras[era].unlocked)); let squad;
  if (n < 3) squad = ['rifle', 'sniper', 'mg']; else { const av = unitsFor(n).filter(k => !UNITS[k].support || k === 'medic'); squad = []; while (squad.length < 5 && av.length) squad.push(av.splice(Math.floor(rnd() * av.length), 1)[0]);
    const air = BOSSES[ERA_DATA[era].levels[n].boss].air; if (air && !squad.some(k => UNITS[k].air)) squad[4] = unitsFor(n).includes('aa') ? 'aa' : 'rifle' }
  return { date: d, era, n, squad, reward: Math.round(80 * eraMul(era)) }
}
function dailyDone() { return !!(SAVE && SAVE.daily.date === TODAY() && SAVE.daily.done) }
function grantToken() { SAVE.heroTok = (SAVE.heroTok | 0) + 1; let hero = null; if (SAVE.heroTok >= 3) { const e = ERA_IDS.find(x => eraOpen(x) && !SAVE.heroes[x]); if (e) { SAVE.heroes[e] = 1; SAVE.heroTok -= 3; hero = e } else SAVE.heroTok = 3 } return hero }

// ---------- запуск боя в разных режимах ----------
const _startLevel = startLevel;
startLevel = function (n, squad) {
  squad = squad.filter(k => k !== 'hero' && !banned().includes(k));
  _startLevel(n, squad);
  G.skills = { blot: 0, eraser: 0 }; G.blots = []; G.aim = null; G.erAnim = null;
  if (heroOwned() && G.squad.length < 6) G.squad.push('hero');
  if (MODE && MODE.type === 'endless') { G.endless = true; G.waves = [genEndless(1)]; G.maxLv = 4; G.ink = 160 + 15 * eraIdx(); if (G.phase === 'tut') G.phase = 'intro' }
  if (MODE && MODE.type === 'daily' && G.phase === 'tut') G.phase = 'intro';
  if (MODE && MODE.type === 'chal') G.chal = MODE.id;
};
function openLevelMode(n, mode) {
  MODE = mode || null; selLevel = n;
  if (n >= 3) { const av = loadoutUnits(n); squadSel = (SAVE.squad || []).filter(k => av.includes(k)).slice(0, 5); if (!squadSel.length) squadSel = av.slice(0, 5); infoUnit = null; unitInfo = null; scr = 'loadout' }
  else startLevel(n, ['rifle', 'sniper', 'mg'])
}
openLevel = function (n) { openLevelMode(n, null) };
function loadoutUnits(n) { return (MODE && MODE.type === 'endless' ? unitsFor(10) : unitsFor(n)).filter(k => !banned().includes(k)) }
function backFromBattle() { ambStop(); G = null; scr = MODE && MODE.type === 'endless' ? 'endless' : MODE && MODE.type === 'daily' ? 'daily' : 'levels' }

const _place = place;
place = function (g) {
  if (G.chal === 'three' && G.sel !== 'hero' && G.towers.filter(t => t.k !== 'hero').length >= 3) { sfx('error'); txt(g.x, g.y - 70, 'Только 3 бойца!', RED, 28); return }
  const wasHero = G.sel === 'hero'; const n0 = G.towers.length; _place(g);
  if (wasHero && G.towers.length > n0) { G.squad = G.squad.filter(k => k !== 'hero'); G.towers[G.towers.length - 1].hero = true; showBanner(Tx(UNITS.hero.name).toUpperCase() + '!', GOLD, 'Герой вступает в бой', 1.6); sfx('bugle') }
};
const _erase = erase;
erase = function (t) { const h = t.k === 'hero'; _erase(t); if (h && !G.towers.includes(t) && !G.squad.includes('hero')) G.squad.push('hero') };
const _upgrade = upgrade;
upgrade = function (t) { if (t.k === 'hero') return; if (G.chal === 'noup') { sfx('error'); txt(t.x, t.y - 70, 'Без улучшений!', RED, 28); return } _upgrade(t) };
const _spawn = spawn;
spawn = function (ty, atD, boss) {
  const e = _spawn(ty, atD, boss);
  if (G.endless) { const w = Math.max(0, G.wave - 1), m = boss ? Math.pow(1.1, w) : Math.pow(1.15, w); e.hp *= m; e.max *= m; if (!boss) e.arm += Math.floor(w / 8) }
  return e
};
const _kill = kill;
kill = function (e) { _kill(e); if (e.boss) { ensureRoot(); if (!ROOT.album[e.ty]) { ROOT.album[e.ty] = 1; writeSave(); txt(e.x, e.y - 170, 'Новый рисунок в альбоме!', INK, 30, 2) } } };
const _winLevel = winLevel;
winLevel = function () {
  if (MODE && MODE.type === 'daily') {
    const r = G.hp / G.maxHp, stars = r >= .9 ? 3 : r >= .5 ? 2 : 1, rw = MODE.plan.reward; SAVE.medals += rw; SAVE.daily = { date: MODE.plan.date, done: 1 }; const hero = grantToken(); writeSave();
    G.result = { stars, medals: rw, daily: true, hero }; G.phase = 'win'; sfx('win'); engine(false); scribble(false); ambStop(); return }
  _winLevel();
  if (G.chal) { const ok = G.chal !== 'nohp' || G.hp >= G.maxHp; G.result.chal = G.chal; G.result.chalOk = ok;
    if (ok && !chalDone(G.n)) { const m = chalReward(); SAVE.chal[ERA + ':' + G.n] = 1; SAVE.medals += m; G.result.chalMedals = m; writeSave() } }
};
const _loseLevel = loseLevel;
loseLevel = function () {
  _loseLevel();
  if (G.endless) { const w = Math.max(0, G.wave - 1), m = Math.round(w * 4 * eraMul()); SAVE.medals += m; ensureRoot(); const list = endlessRecords(ERA).concat([{ w, d: SAVE.diff, date: TODAY(), me: 1 }]).sort((a, b) => b.w - a.w).slice(0, 5);
    const rank = list.findIndex(x => x.me) + 1; list.forEach(x => delete x.me); ROOT.endless[ERA] = list; writeSave(); G.result = { waves: w, medals: m, rank } }
};
// волны в бесконечном режиме не заканчиваются; шаг каждый кадр — кулдауны умений
function extrasTick(g, dt) {
  for (const k in g.skills) g.skills[k] = Math.max(0, g.skills[k] - dt);
  for (const b of g.blots) b.life -= dt; g.blots = g.blots.filter(b => b.life > 0);
  if (g.erAnim) { g.erAnim.t += dt; if (g.erAnim.t > 1.2) g.erAnim = null }
  if (g.chal === 'nohp' && g.hp < g.maxHp && !g.chalFail) { g.chalFail = true; showBanner('Испытание провалено', RED, 'База получила урон', 2) }
}
function blotSlow(e) { if (e.air || !G.blots.length) return 1; for (const b of G.blots) if (Math.hypot(b.x - e.x, (b.y - e.y) * 1.6) < b.r) return .4; return 1 }

// ---------- умения командира ----------
const SKILLS = {
  blot: { name: 'Клякса', desc: 'Лужа чернил на дороге замедляет врагов на 60% (8 сек).', cost: 350, cd: 40 },
  eraser: { name: 'Ластик', desc: 'Стирает до трети врагов на поле (кроме боссов).', cost: 550, cd: 70 },
};
function skillsOn() { return G && (G.n >= 3 || G.endless || (MODE && MODE.type === 'daily')) }
function skillRects() { return { blot: [44, 1206, 164, 1266], eraser: [176, 1206, 296, 1266] } }
function hasSkills() { return !!(skillsOn() && SAVE && (SAVE.shop.blot || SAVE.shop.eraser)) }
function useBlot(p) { G.aim = null; G.skills.blot = SKILLS.blot.cd; G.blots.push({ x: p[0], y: p[1], life: 8, max: 8, r: 95, seed: Math.random() * 9 }); sfx('splat'); sfx('paper'); for (let i = 0; i < 14; i++) part({ t: 'inkspark', x: p[0], y: p[1], vx: rr(-200, 200), vy: rr(-220, 20), g: 400, r: rr(2, 5), life: .6 }) }
function useEraser() {
  const list = G.enemies.filter(e => !e.dead && !e.boss && !e.air && !(e.drop > 0)).sort((a, b) => enemyProg(b) - enemyProg(a)); const n = Math.max(Math.min(3, list.length), Math.ceil(list.length / 3));
  if (!list.length) { sfx('error'); showToast('Некого стирать'); return }
  G.skills.eraser = SKILLS.eraser.cd; const pts = [];
  for (const e of list.slice(0, n)) { e.dead = true; pts.push([e.x, e.y]); G.ink += Math.round(e.ink * .5); G.fx.push({ k: 'fall', ty: e.ty, ph: e.ph, x: e.x, y: e.y, flip: e.flip, seed: e.seed, sc: e.sc, life: .5, max: .5 });
    for (let i = 0; i < 6; i++) part({ t: 'debris', x: e.x, y: e.y - 10, vx: rr(-120, 120), vy: rr(-160, -40), g: 500, r: rr(2, 4), a: 0, va: 3, life: .7 }) }
  G.erAnim = { t: 0, pts: pts.sort((a, b) => a[1] - b[1]) }; G.inkBump = 1; sfx('erase'); sfx('paper')
}
function drawSkills() {
  if (!hasSkills()) return; const R = skillRects();
  for (const k of ['blot', 'eraser']) { if (!SAVE.shop[k]) continue; const r = R[k], cd = G.skills[k], ready = cd <= 0, on = G.aim === k, cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
    mbox(r, on ? RED : ready ? K : GREY, on ? 4 : 3, on ? '#fff5d1' : 'rgba(255,255,255,.85)', k === 'blot' ? 3 : 8);
    if (k === 'blot') { ctx.fillStyle = INK; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * 2 * P, q = 13 + (i % 2 ? 5 : 0); ctx.lineTo(cx - 30 + Math.cos(a) * q, cy + Math.sin(a) * q * .7) } ctx.fill() }
    else { ctx.save(); ctx.translate(cx - 30, cy); ctx.rotate(-.35); ctx.fillStyle = '#f9a8d4'; ctx.fillRect(-16, -9, 32, 18); ctx.fillStyle = '#1d4ed8'; ctx.fillRect(4, -9, 12, 18); ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.strokeRect(-16, -9, 32, 18); ctx.restore() }
    text(SKILLS[k].name, cx + 18, cy - 9, 19, ready ? K : GREY, 'center', 66); text(ready ? (on ? 'тапни карту' : 'готово') : Math.ceil(cd) + Tx(' с'), cx + 18, cy + 13, 16, ready ? GREEN : GREY, 'center', 66);
    if (!ready) { ctx.fillStyle = 'rgba(120,120,120,.18)'; ctx.fillRect(r[0], r[1], (r[2] - r[0]) * cd / SKILLS[k].cd, r[3] - r[1]) }
    addUI(r, () => { if (!ready) { sfx('error'); return } if (k === 'blot') { G.aim = G.aim === 'blot' ? null : 'blot'; G.sel = null; G.popup = null } else useEraser() }) }
}
function drawBlots() {
  for (const b of G.blots) { const a = Math.min(1, b.life / 1.2) * .5, rnd = mulberry(Math.floor(b.seed * 1000)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#0b1a5c'; ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const an = i / 16 * 2 * P, q = b.r * (.75 + rnd() * .3); ctx.lineTo(b.x + Math.cos(an) * q, b.y + Math.sin(an) * q * .62) } ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(b.x + (rnd() - .5) * b.r * 2.4, b.y + (rnd() - .5) * b.r, 4 + rnd() * 7, 0, 2 * P); ctx.fill() } ctx.restore() }
  if (G.aim === 'blot') { ctx.save(); ctx.globalAlpha = .55 + .3 * Math.sin(T * 6); text('Тапни по дороге — поставить кляксу', 360, 190 + SAFE, 26, RED, 'center', 600); ctx.restore() }
  const ea = G.erAnim; if (ea && ea.pts.length) { const k = Math.min(1, ea.t / .9), i = Math.min(ea.pts.length - 1, Math.floor(k * ea.pts.length)), p = ea.pts[i];
    ctx.save(); ctx.translate(p[0] + Math.sin(ea.t * 40) * 14, p[1] - 30); ctx.rotate(-.5 + Math.sin(ea.t * 40) * .2); ctx.fillStyle = '#f9a8d4'; ctx.fillRect(-28, -14, 56, 28); ctx.fillStyle = '#1d4ed8'; ctx.fillRect(10, -14, 18, 28); ctx.strokeStyle = K; ctx.lineWidth = 2.5; ctx.strokeRect(-28, -14, 56, 28); ctx.restore() }
}

// ---------- характеристики бойца вокруг него ----------
function drawUnitStats(t) {
  const u = UNITS[t.k], st = unitStats(t.k, t.lv), R = popupRects(t), below = R.up[1] > t.y, yt = t.y - 64, yb = below ? t.y + 90 : t.y + 16, xl = t.x - 50, xr = t.x + 50;
  const tag = (s, x, y, align, col) => { s = Tx(s); ctx.font = '16px ' + FN; const w = ctx.measureText(s).width + 12, x0 = align === 'right' ? x - w : x; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x0, y - 11, w, 22); ctx.strokeStyle = col || K; ctx.lineWidth = 1.4; ctx.strokeRect(x0, y - 11, w, 22); text(s, x0 + 6, y + 1, 16, col || K, 'left') };
  if (u.support) {
    const eff = { radio: '+' + Math.round((.3 + .1 * (t.lv - 1)) * 100) + Tx('% скорость'), officer: '+' + Math.round((.35 + .1 * (t.lv - 1)) * 100) + Tx('% урон'), medic: Tx('лечит базу'), miner: Tx('мины ') + Math.round(st.d), supply: '+' + (4 + 2 * t.lv) + Tx(' чернил') }[u.support] || '';
    tag('◎ ' + Math.round(st.r || 0), xr, yt, 'left'); tag(eff, xl, yt, 'right', INK); tag('⏱ ' + (st.rt || 1).toFixed(1) + Tx(' с'), xl, yb, 'right'); tag(ROMAN[t.lv], xr, yb, 'left', GREY); return }
  const dps = st.d / st.rt * (t.dmgMul || 1) * (t.rateMul || 1);
  tag('⚔ ' + Math.round(st.d * (t.dmgMul || 1)) + (u.aoe ? Tx(' по площади') : ''), xl, yt, 'right', RED);
  tag('◎ ' + (st.r > 1000 ? Tx('вся карта') : Math.round(st.r * weatherMod('rng'))), xr, yt, 'left');
  tag('⏱ ' + (st.rt / (t.rateMul || 1)).toFixed(2) + Tx(' с'), xl, yb, 'right');
  tag(Tx('урон/с ') + Math.round(dps) + (u.air ? ' ✈' : '') + (u.ap ? ' 🛡' : ''), xr, yb, 'left', INK);
}

// ---------- сундуки за звёзды и ежедневный вход ----------
const CHESTS = [10, 20, 30];
function eraStars(e) { let s = 0; for (let k = 1; k <= 10; k++) s += SAVE.eras[e].stars[k] | 0; return s }
function chestReward(i, e) { return Math.round([60, 120, 250][i] * eraMul(e)) }
const LOGIN = [20, 30, 40, 50, 70, 90, 150];
let loginPop = null;
function checkLogin() { if (!SAVE || loginPop) return; const t = TODAY(); if (SAVE.login.last === t) return; const y = new Date(Date.now() - 864e5).toLocaleDateString('sv'); const day = SAVE.login.last === y ? (SAVE.login.streak % 7) + 1 : 1; loginPop = { day } }
function drawLoginPop() {
  ui = []; cover(.7); const cy = VH / 2; mbox([60, cy - 300, 660, cy + 300], GOLD, 4, '#fff', 3); title('Ежедневная награда', 360, cy - 250, 50, K, 540);
  text('Заходи каждый день — награда растёт!', 360, cy - 196, 22, GREY, 'center', 520);
  for (let i = 0; i < 7; i++) { const c = i % 4, row = Math.floor(i / 4), x = row ? 135 + c * 150 : 60 + 40 + c * 140, y = cy - 150 + row * 150, r = [x - 2, y, x + 128, y + 128], d = i + 1, got = d < loginPop.day, now = d === loginPop.day;
    mbox(r, now ? RED : got ? GREEN : GREY, now ? 4 : 2.5, now ? '#fff5d1' : '#fff', i * 3); text(Tx('День ') + d, x + 63, y + 22, 22, K, 'center'); medalIcon(x + 40, y + 72, d === 7 ? 1.4 : 1.1); text('+' + LOGIN[i], x + 60, y + 74, 26, K, 'left');
    if (got) text('✓', x + 108, y + 22, 26, GREEN, 'center') }
  bigBtn([200, cy + 200, 520, cy + 274], Tx('ЗАБРАТЬ +') + LOGIN[loginPop.day - 1], GREEN, () => { SAVE.medals += LOGIN[loginPop.day - 1]; SAVE.login = { last: TODAY(), streak: loginPop.day }; writeSave(); sfx('buy'); showToast(Tx('Получено медалей: ') + LOGIN[loginPop.day - 1]); loginPop = null }, 40);
  addUI([-2000, -2000, -1999, -1999], () => { });
}

// ---------- главное меню ----------
drawMenu = function (dt) {
  bgImage('menu', 'cover'); const prev = menuT; menuT += dt;
  const S = 'Mikhail Game Studio', dur = 2.4, k = Math.min(1, menuT / dur), ty = 52 + SAFE;
  ctx.save(); fitF(S, 420, 36, TF, '700'); ctx.textAlign = 'center'; const tw = ctx.measureText(S).width, x0 = 360 - tw / 2;
  ctx.beginPath(); ctx.rect(x0 - 10, ty - 36, (tw + 20) * k, 70); ctx.clip(); ctx.fillStyle = K; ctx.fillText(S, 360, ty); ctx.restore();
  if (k < 1) { drawPen(x0 + tw * k, ty + Math.sin(menuT * 40) * 6, true); scribble(true) } else { if (prev < dur) scribble(false); drawStroke(ctx, [[x0, ty + 22], [360, ty + 19], [x0 + tw, ty + 23]], K, 2.5, 5, 1.5) }
  title('БИТВА В КЛЕТКУ', 360, ty + 78, 80, K, 600, -.03); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(268, ty + 118, 184, 30); text('Checkered Battle', 360, ty + 134, 28, RED, 'center');
  const top = Math.round(VH * .37); let y = top; mbox([128, top - 18, 592, top + 452], K, 2.5, 'rgba(255,255,255,.86)', 11);
  if (SAVE) { const le = ROOT.lastEra; bigBtn([150, y, 570, y + 70], 'ПРОДОЛЖИТЬ', K, () => { selectEra(le); MODE = null; scr = 'levels' }, 46); text(Tx(DIFF[SAVE.diff].name) + ' · ' + Tx(eraName(le)) + ' · ' + SAVE.medals + Tx(' медалей'), 360, y + 84, 19, GREY, 'center', 420); y += 100 }
  bigBtn([150, y, 570, y + 66], SAVE ? 'ГЛАВЫ ВОЙНЫ' : 'НОВАЯ ИГРА', SAVE ? INK : K, () => { scr = 'diff' }, 40); y += 80;
  const half = (r, lab, col, fn, badge, lock) => { mbox(r, lock ? GREY : col, 3, '#fff', r[0] + r[1]); fitF(Tx(lab), r[2] - r[0] - 20, 27, FN); ctx.textAlign = 'center'; ctx.fillStyle = lock ? GREY : K; ctx.fillText(Tx(lab), (r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 1);
    if (badge) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(r[2] - 6, r[1] + 6, 9, 0, 2 * P); ctx.fill() } if (lock) lockIcon(r[0] + 18, (r[1] + r[3]) / 2 + 4, .7); addUI(r, fn) };
  const need = () => showToast('Сначала начни новую игру');
  half([150, y, 352, y + 58], '🛒 Магазин', K, () => SAVE ? (scr = 'shop', shopTab = 0) : need());
  half([368, y, 570, y + 58], '📖 Альбом', K, () => SAVE ? (albumSel = null, albumEra = ERA, scr = 'album') : need()); y += 70;
  half([150, y, 352, y + 58], '📅 Задание дня', RED, () => SAVE ? (scr = 'daily') : need(), SAVE && !dailyDone());
  half([368, y, 570, y + 58], '∞ Бесконечный', INK, () => !SAVE ? need() : anyEndless() ? (scr = 'endless') : showToast('Откроется, когда пройдёшь эпоху до конца'), false, !(SAVE && anyEndless())); y += 76;
  smallBtn([150, y, 290, y + 44], A.music ? '♪ вкл' : '♪ выкл', K, () => { A.music = !A.music; writeSettings() }, 21);
  smallBtn([300, y, 440, y + 44], A.sfx ? '🔊 вкл' : '🔈 выкл', K, () => { A.sfx = !A.sfx; writeSettings(); if (!A.sfx) { scribble(false); engine(false) } }, 21);
  smallBtn([450, y, 570, y + 44], '🎬', RED, () => { scribble(false); startTrailer(() => { scr = 'menu'; menuT = 9 }) }, 24); y += 54;
  langSwitch(y + 4);
  if (k >= 1) checkLogin(); if (loginPop) drawLoginPop();
};

// ---------- карта кампании ----------
let mapAnim = null, lvlPick = null;
function mapNodes() { const top = 230 + SAFE, bot = VH - 140, out = [null]; for (let i = 1; i <= 10; i++) out.push([360 + Math.sin((i - 1) * 1.2 + .3) * 200, bot - (i - 1) * (bot - top) / 9]); return out }
function mapPath(nodes) { const pts = []; for (let i = 1; i < 10; i++) { const p0 = nodes[Math.max(1, i - 1)], p1 = nodes[i], p2 = nodes[i + 1], p3 = nodes[Math.min(10, i + 2)];
  for (let s = 0; s < 12; s++) { const t = s / 12, t2 = t * t, t3 = t2 * t; pts.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]) } }
  pts.push(nodes[10]); return pts }
function pathLenTo(pts, idx) { let L = 0; for (let i = 1; i <= idx && i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L }
drawLevels = function () {
  const im0 = IMGS[ERA_LIST.find(x => x.id === ERA).img]; bgImage(null); if (im0 && im0.width) { ctx.save(); ctx.globalAlpha = .13; drawPage(ctx, im0, 'cover'); ctx.restore() } drawSpiral(ctx);
  backBtn(() => { scr = 'era' }, '← Главы'); medalsPill(668, 52 + SAFE); title(Tx(eraName()), 400, 52 + SAFE, 44, K, 240);
  // сундуки за звёзды
  const st = eraStars(ERA); star(70, 128 + SAFE, 13, true); text(st + '/30', 90, 129 + SAFE, 24, K);
  CHESTS.forEach((need, i) => { const x = 250 + i * 150, y = 128 + SAFE, key = ERA + ':' + i, got = SAVE.chests[key], can = st >= need && !got, r = [x - 62, y - 24, x + 62, y + 24];
    mbox(r, can ? GOLD : got ? GREEN : GREY, can ? 4 : 2.5, can ? '#fff8db' : 'rgba(255,255,255,.85)', i * 5 + 1);
    ctx.save(); ctx.translate(x - 34, y + (can ? Math.sin(T * 6) * 2 : 0)); ctx.fillStyle = got ? '#ddd' : '#b45309'; ctx.fillRect(-13, -6, 26, 16); ctx.fillStyle = got ? '#bbb' : '#92400e'; ctx.fillRect(-14, -12, 28, 7); ctx.fillStyle = GOLD; ctx.fillRect(-3, -6, 6, 6); ctx.restore();
    text(got ? '✓' : '★' + need, x + 16, y + 1, 22, got ? GREEN : can ? K : GREY, 'center');
    addUI(r, () => { if (can) { const m = chestReward(i); SAVE.chests[key] = 1; SAVE.medals += m; writeSave(); sfx('buy'); showToast(Tx('Сундук! Медалей: +') + m) } else if (!got) showToast(Tx('Нужно звёзд: ') + need) }) });
  const nodes = mapNodes(), pts = mapPath(nodes), unl = SAVE.unlocked, seen = Math.min(unl, SAVE.mapSeen[ERA] || 1);
  if (seen < unl && (!mapAnim || mapAnim.era !== ERA)) mapAnim = { era: ERA, from: seen, to: unl, t: 0 };
  let drawn = pathLenTo(pts, (unl - 1) * 12);
  if (mapAnim && mapAnim.era === ERA) { mapAnim.t += 1 / 60; const k = Math.min(1, mapAnim.t / 1.6); const a = pathLenTo(pts, (mapAnim.from - 1) * 12), b = pathLenTo(pts, (mapAnim.to - 1) * 12); drawn = a + (b - a) * k; scribble(k < 1);
    if (k >= 1) { SAVE.mapSeen[ERA] = mapAnim.to; writeSave(); mapAnim = null; scribble(false); sfx('place') } }
  ctx.save(); ctx.setLineDash([6, 10]); ctx.strokeStyle = '#bbb'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.stroke(); ctx.restore();
  const ds = drawStroke(ctx, pts, K, 4.5, 77, 1.5, drawn); if (mapAnim && ds) drawPen(ds.tip[0], ds.tip[1], true);
  for (let n = 1; n <= 10; n++) {
    const [x, y] = nodes[n], L = LEVELS[n], open = n <= SAVE.unlocked && !(mapAnim && n > mapAnim.from && n <= mapAnim.to && mapAnim.t < 1.6), cur = open && !SAVE.cleared[n], im = IMGS[L.img], R = 40;
    ctx.save(); ctx.globalAlpha = open ? 1 : .4; ctx.beginPath(); ctx.arc(x, y, R, 0, 2 * P); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); if (im && im.width) ctx.drawImage(im, im.width * .15, im.height * .38, im.width * .7, im.width * .7, x - R, y - R, 2 * R, 2 * R); ctx.restore();
    if (cur) { ctx.save(); ctx.strokeStyle = RED; ctx.globalAlpha = .5 + .5 * Math.sin(T * 5); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, R + 9, 0, 2 * P); ctx.stroke(); ctx.restore() }
    drawStroke(ctx, circ(x, y, R, 18), open ? K : GREY, 3.5, n * 3, 1);
    ctx.fillStyle = open ? K : GREY; ctx.beginPath(); ctx.arc(x - R + 6, y - R + 6, 15, 0, 2 * P); ctx.fill(); text(n, x - R + 6, y - R + 7, 20, '#fff', 'center');
    if (!open) lockIcon(x, y + 4, 1.2);
    for (let s = 0; s < 3; s++) star(x - 22 + s * 22, y + R + 14, 9, (SAVE.stars[n] | 0) > s);
    const right = x < 360, tx = right ? x + R + 16 : x - R - 16, al = right ? 'left' : 'right';
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '22px ' + FN; const nw = Math.min(200, ctx.measureText(Tx(L.name)).width) + 10; ctx.fillRect(right ? tx - 4 : tx - nw + 4, y - 28, nw, 52);
    text(L.name, tx, y - 14, 22, open ? K : GREY, al, 200); text(Tx('Босс: ') + Tx(BOSSES[L.boss].name), tx, y + 12, 16, open ? RED : GREY, al, 200);
    if (SAVE.cleared[n]) { const done = chalDone(n); ctx.save(); ctx.translate(x + R - 4, y - R + 4); medalIcon(0, 6, .7); if (!done) { ctx.globalAlpha = .6 + .4 * Math.sin(T * 4); text('!', 12, -8, 22, RED, 'center') } else text('✓', 12, -8, 20, GREEN, 'center'); ctx.restore() }
    addUI([x - R - 6, y - R - 6, x + R + 6, y + R + 22], () => { if (!open) { showToast(Tx('Сначала пройди уровень ') + (n - 1)); return } if (SAVE.cleared[n]) { lvlPick = n; sfx('paper') } else openLevelMode(n, null) });
  }
  smallBtn([468, VH - 64, 668, VH - 22], '🛒 Магазин', K, () => { scr = 'shop'; shopTab = 0 }, 22); text(Tx(DIFF[SAVE.diff].name), 60, VH - 43, 22, SAVE.diff === 'war' ? RED : SAVE.diff === 'mid' ? AMBER : GREEN, 'left', 390);
  if (lvlPick) drawLvlPick();
};
function drawLvlPick() {
  ui = []; cover(.6); const n = lvlPick, L = LEVELS[n], cy = VH / 2, ch = levelChal(n), done = chalDone(n);
  mbox([80, cy - 260, 640, cy + 260], K, 4, '#fff', 9); title(n + '. ' + Tx(L.name), 360, cy - 212, 46, K, 520);
  const im = IMGS[L.img]; if (im && im.width) { ctx.drawImage(im, im.width * .05, im.height * .3, im.width * .9, im.height * .3, 120, cy - 170, 480, 170); ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.strokeRect(120, cy - 170, 480, 170) }
  bigBtn([130, cy + 20, 590, cy + 90], 'В БОЙ ▶', GREEN, () => { lvlPick = null; openLevelMode(n, null) }, 40);
  text(Tx('Испытание: ') + CHALS[ch].name(), 360, cy + 118, 24, done ? GREEN : RED, 'center', 520); text(CHALS[ch].desc, 360, cy + 146, 19, GREY, 'center', 520);
  bigBtn([130, cy + 168, 420, cy + 232], done ? 'ПРОЙДЕНО ✓' : Tx('ИСПЫТАНИЕ +') + chalReward(), done ? GREY : RED, () => { lvlPick = null; openLevelMode(n, { type: 'chal', id: ch }) }, 30);
  bigBtn([436, cy + 168, 590, cy + 232], 'ЗАКРЫТЬ', K, () => { lvlPick = null }, 26);
  addUI([-2000, -2000, -1999, -1999], () => { });
}

// ---------- экран «Бесконечный бой» ----------
function drawEndless() {
  bgImage(null); drawSpiral(ctx); backBtn(() => { scr = 'menu' }, '← Меню'); medalsPill(668, 52 + SAFE); title('Бесконечный бой', 390, 52 + SAFE, 40, K, 220);
  text('Волны без конца. Каждые 5 волн — босс. Сколько продержишься?', 360, 116 + SAFE, 21, GREY, 'center', 620);
  const top = 150 + SAFE, h = (VH - top - 40) / 4;
  ERA_LIST.forEach((E, i) => { const r = [54, top + i * h, 666, top + (i + 1) * h - 14], open = endlessOpen(E.id), im = IMGS[E.img], recs = endlessRecords(E.id);
    mbox(r, open ? K : GREY, 3, open ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.7)', i * 9 + 2); const th = r[3] - r[1] - 16;
    if (im && im.width) { ctx.save(); ctx.globalAlpha = open ? 1 : .35; ctx.drawImage(im, im.width * .1, im.height * .3, im.width * .8, im.width * .8 * th / 170, r[0] + 8, r[1] + 8, 170, th); ctx.restore() }
    const tx = r[0] + 194; text(E.name, tx, r[1] + 30, 30, open ? K : GREY, 'left', 270);
    if (!open) { lockIcon(r[0] + 93, r[1] + 8 + th / 2, 1.3); text(Tx('Пройди 10 уровней: ') + Tx(E.name), tx, r[1] + 66, 19, RED, 'left', 400); return }
    text(Tx('Рекорды:'), tx, r[1] + 62, 19, GREY);
    recs.slice(0, 3).forEach((x, j) => text((j + 1) + '. ' + x.w + Tx(' волн') + ' · ' + Tx(DIFF[x.d] ? DIFF[x.d].name : '') + ' · ' + x.date.slice(5), tx, r[1] + 88 + j * 24, 18, j ? K : RED, 'left', 270));
    if (!recs.length) text('пока нет — будь первым!', tx, r[1] + 88, 18, GREY);
    const b = [r[2] - 130, r[3] - 62, r[2] - 12, r[3] - 12]; bigBtn(b, 'ИГРАТЬ', RED, () => { selectEra(E.id); MODE = { type: 'endless' }; selLevel = ENDLESS_MAP[E.id]; const av = loadoutUnits(10); squadSel = (SAVE.squad || []).filter(k => av.includes(k)).slice(0, 5); if (squadSel.length < 5) squadSel = av.filter(k => !UNITS[k].support).slice(-5); unitInfo = null; scr = 'loadout' }, 26) });
}
// ---------- экран «Задание дня» ----------
function drawDaily() {
  bgImage(null); drawSpiral(ctx); backBtn(() => { scr = 'menu' }, '← Меню'); medalsPill(668, 52 + SAFE); title('Задание дня', 400, 52 + SAFE, 46, K, 300);
  const p = dailyPlan(), L = ERA_DATA[p.era].levels[p.n], done = dailyDone(), im = IMGS[L.img], cy = 130 + SAFE;
  mbox([54, cy, 666, cy + 520], RED, 3.5, 'rgba(255,255,255,.95)', 5);
  if (im && im.width) { ctx.drawImage(im, im.width * .05, im.height * .25, im.width * .9, im.height * .35, 74, cy + 20, 572, 220); ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.strokeRect(74, cy + 20, 572, 220) }
  text(Tx(eraName(p.era)) + ' · ' + Tx('уровень ') + p.n + ': ' + Tx(L.name), 360, cy + 268, 26, K, 'center', 580);
  text(Tx('Босс: ') + Tx(BOSSES[L.boss].name) + ' · ' + Tx(DIFF[SAVE.diff].name), 360, cy + 300, 20, RED, 'center', 580);
  text('Отряд дня (выбран случайно):', 360, cy + 334, 20, GREY, 'center');
  const prevEra = ERA; if (prevEra !== p.era) setEra(p.era);
  p.squad.forEach((k, i) => { const x = 360 + (i - (p.squad.length - 1) / 2) * 116, f = unitFig(k, 1), s = Math.min(1, 90 / f.bw, 70 / f.bh); drawFig(ctx, f, x - f.cx * s, cy + 440, false, s, i * 3, .5); text(shortName(UNITS[k]), x, cy + 462, 16, K, 'center', 110) });
  if (prevEra !== p.era) setEra(prevEra);
  medalIcon(250, cy + 495, 1); text('+' + p.reward + Tx(' медалей и жетон героя'), 270, cy + 497, 22, K, 'left', 340);
  if (done) { text('Задание выполнено ✓', 360, cy + 580, 34, GREEN, 'center'); text('Новое задание — завтра', 360, cy + 618, 22, GREY, 'center') }
  else bigBtn([180, cy + 548, 540, cy + 628], 'В БОЙ! ▶', RED, () => { selectEra(p.era); MODE = { type: 'daily', plan: p }; startLevel(p.n, p.squad) }, 46);
  // жетоны героя
  const y = cy + 680; text(Tx('Жетоны героя: ') + (SAVE.heroTok | 0) + '/3', 360, y, 26, INK, 'center');
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = i < (SAVE.heroTok | 0) ? 1 : .25; star(300 + i * 60, y + 44, 20, true); ctx.restore() }
  const nx = ERA_IDS.find(x => eraOpen(x) && !SAVE.heroes[x]); text(nx ? Tx('3 жетона откроют героя: ') + Tx(HERO_U[nx].name) : 'Все доступные герои открыты!', 360, y + 90, 20, GREY, 'center', 600);
}
// ---------- альбом боссов ----------
let albumEra = 'med', albumSel = null; const ALBUM_FIG = {};
function bossFig(key, era) { if (!ALBUM_FIG[key]) { const fn = (ERA_DATA[era].ef && ERA_DATA[era].ef[key]) || EF[key]; const f = fn(1); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const s of f) for (const p of s.p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) } f.bw = x1 - x0; f.bh = y1 - y0; f.cx = (x0 + x1) / 2; f.by = y1; ALBUM_FIG[key] = f } return ALBUM_FIG[key] }
function albumCount() { ensureRoot(); let n = 0; for (const e of ERA_IDS) for (let i = 1; i <= 10; i++) if (ROOT.album[ERA_DATA[e].levels[i].boss]) n++; return n }
const ABIL = { gunner: 'Стреляет по бойцам и оглушает', spawnDeath: 'Выпускает пехоту после гибели', aura: 'Ускоряет и лечит своих', artillery: 'Обстреливает бойцов издалека', air: 'Летает над картой', bomber: 'Бомбит бойцов', regen: 'Восстанавливает здоровье', dropper: 'Высаживает десант', burner: 'Сжигает бойцов у дороги', summoner: 'Вызывает подкрепление' };
function drawAlbum() {
  bgImage(null); drawSpiral(ctx); ensureRoot(); backBtn(() => { scr = 'menu' }, '← Меню'); title('Альбом боссов', 410, 52 + SAFE, 44, K, 300); text(albumCount() + '/40', 668, 52 + SAFE, 26, INK, 'right');
  ERA_LIST.forEach((E, i) => { const r = [54 + i * 155, 100 + SAFE, 196 + i * 155, 146 + SAFE], on = albumEra === E.id; mbox(r, on ? RED : K, on ? 4 : 2.5, on ? '#fff5d1' : 'rgba(255,255,255,.9)', i * 4 + 3); text(E.name, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 1, 19, K, 'center', 130); addUI(r, () => { albumEra = E.id; albumSel = null }) });
  const top = 162 + SAFE, rowH = (VH - top - 30) / 5, lv = ERA_DATA[albumEra].levels;
  for (let n = 1; n <= 10; n++) { const c = (n - 1) % 2, row = Math.floor((n - 1) / 2), r = [54 + c * 310, top + row * rowH, 354 + c * 310, top + (row + 1) * rowH - 12], key = lv[n].boss, got = ROOT.album[key], B = BOSSES[key];
    mbox(r, got ? K : GREY, 2.5, got ? '#fff' : 'rgba(255,255,255,.7)', n * 7);
    const fh = r[3] - r[1] - 52, f = bossFig(key, albumEra), s = Math.min(1.3, 240 / f.bw, fh / f.bh);
    if (got) drawFig(ctx, f, (r[0] + r[2]) / 2 - f.cx * s, r[1] + 10 + fh - (f.by - 0) * s + f.bh * s * 0 + (f.by > 0 ? 0 : 0) - (f.by) * s * 0, false, s, n * 3, .6);
    else { text('?', (r[0] + r[2]) / 2, r[1] + 10 + fh / 2, 70, '#ccc', 'center'); }
    text(got ? Tx(B.name) : '???', (r[0] + r[2]) / 2, r[3] - 34, 20, got ? K : GREY, 'center', 280); text(Tx('Уровень ') + n, (r[0] + r[2]) / 2, r[3] - 13, 16, GREY, 'center');
    addUI(r, () => { albumSel = { key, n, got }; sfx('paper') }) }
  if (albumSel) drawAlbumCard();
}
function drawAlbumCard() {
  ui = []; cover(.6); const { key, n, got } = albumSel, B = BOSSES[key], cy = VH / 2; mbox([60, cy - 380, 660, cy + 380], got ? RED : GREY, 4, '#fff', 3);
  title(got ? B.name : '???', 360, cy - 330, 52, got ? RED : GREY, 540);
  const f = bossFig(key, albumEra), s = Math.min(2.6, 460 / f.bw, 280 / f.bh); if (got) drawFig(ctx, f, 360 - f.cx * s, cy - 290 + 280 - (f.by) * s, false, s, 5, .6); else text('?', 360, cy - 150, 160, '#ddd', 'center');
  let y = cy + 30;
  if (got) { y = wrapText(B.desc, 360, y, 520, 23, INK, 30, 'center') + 10;
    const lines = [['Эпоха', Tx(eraName(albumEra)) + Tx(' · уровень ') + n], ['Здоровье', Math.round(B.hp) + ''], ['Броня', B.arm + ''], ['Скорость', Math.round(B.sp) + '']];
    for (const [a, b] of lines) { text(a, 110, y, 22, GREY); text(b, 610, y, 22, K, 'right', 300); y += 30 }
    const ab = Object.keys(ABIL).filter(k => B[k]); if (B.veh) ab.unshift('veh'); text(ab.map(k => k === 'veh' ? Tx('Техника') : Tx(ABIL[k])).join(' · '), 360, y + 8, 20, RED, 'center', 540) }
  else { text(Tx('Победи босса на уровне ') + n + Tx(' эпохи «') + Tx(eraName(albumEra)) + '»', 360, y, 24, K, 'center', 520); text('и его рисунок появится в альбоме', 360, y + 34, 22, GREY, 'center', 520) }
  bigBtn([220, cy + 290, 500, cy + 356], 'ЗАКРЫТЬ', K, () => { albumSel = null }, 32); addUI([-2000, -2000, -1999, -1999], () => { });
}
// ---------- магазин: вкладка «Герои и умения» ----------
let shopTab = 0;
function drawShopTabs() {
  const tabs = ['Улучшения', 'Герои и умения'];
  tabs.forEach((s, i) => { const r = [60 + i * 305, 492, 355 + i * 305, 532], on = shopTab === i; mbox(r, on ? RED : K, on ? 4 : 2.5, on ? '#fff5d1' : 'rgba(255,255,255,.92)', i * 7 + 1); text(s, (r[0] + r[2]) / 2, 512, 23, K, 'center', 280); addUI(r, () => { shopTab = i }) });
}
function drawShopHeroes() {
  const items = [];
  for (const k of ['blot', 'eraser']) items.push({ kind: 'skill', k, name: SKILLS[k].name, desc: SKILLS[k].desc, cost: SKILLS[k].cost, own: SAVE.shop[k], lock: maxUnlocked() < 3 ? Tx('с 3-го уровня') : null });
  for (const e of ERA_IDS) items.push({ kind: 'hero', k: e, name: HERO_U[e].name, desc: Tx(eraName(e)) + ' · ' + Tx('бесплатно 1 раз за уровень'), cost: HERO_COST[e], own: SAVE.heroes[e], lock: eraOpen(e) ? null : Tx('эпоха закрыта') });
  text(Tx('Жетоны героя: ') + (SAVE.heroTok | 0) + Tx('/3 (за задания дня)'), 360, 552, 20, INK, 'center', 600);
  const top = 570, rowH = clamp((VH - top - 24) / items.length, 76, 104);
  items.forEach((it, i) => { const y = top + i * rowH, r = [52, y, 668, y + rowH - 8], my = y + (rowH - 8) / 2; ctx.globalAlpha = it.lock ? .5 : 1; mbox(r, it.kind === 'hero' ? GOLD : K, 2.5, 'rgba(255,255,255,.93)', i * 13 + 2);
    if (it.kind === 'hero') { const pe = ERA; if (pe !== it.k) setEra(it.k); const f = unitFig('hero', 1), s = Math.min(.8, 60 / f.bw, (rowH - 14) / f.bh); drawFig(ctx, f, 90 - f.cx * s, y + rowH - 14, false, s, i, .4); if (pe !== it.k) setEra(pe) }
    else { const cx = 90, cy = my; if (it.k === 'blot') { ctx.fillStyle = INK; ctx.beginPath(); for (let j = 0; j <= 12; j++) { const a = j / 12 * 2 * P, q = 16 + (j % 2 ? 6 : 0); ctx.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * .7) } ctx.fill() } else { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.35); ctx.fillStyle = '#f9a8d4'; ctx.fillRect(-20, -11, 40, 22); ctx.fillStyle = '#1d4ed8'; ctx.fillRect(6, -11, 14, 22); ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.strokeRect(-20, -11, 40, 22); ctx.restore() } }
    text(it.name, 130, my - 14, 24, K, 'left', 360); text(it.desc, 130, my + 15, 17, GREY, 'left', 370);
    const br = [506, my - 26, 656, my + 26];
    if (it.own) text('Есть ✓', 581, my, 26, GREEN, 'center'); else if (it.lock) text(it.lock, 581, my, 18, GREY, 'center', 150);
    else { const can = SAVE.medals >= it.cost; mbox(br, can ? GREEN : GREY, 3, '#fff', i * 5); medalIcon(br[0] + 26, my, .9); text(it.cost, br[0] + 46, my + 1, 26, can ? K : GREY);
      addUI(br, () => { if (SAVE.medals < it.cost) { sfx('error'); showToast('Не хватает медалей'); return } SAVE.medals -= it.cost; if (it.kind === 'skill') SAVE.shop[it.k] = 1; else SAVE.heroes[it.k] = 1; writeSave(); sfx('buy'); showToast(Tx(it.name) + Tx(' — куплено!')) }) }
    ctx.globalAlpha = 1 });
}

// ---------- итоги: задание дня и бесконечный бой ----------
function drawDailyWin() {
  ui = []; cover(); withCenter(() => { const r = G.result; mbox([70, 330, 650, 960], RED, 4, '#fff', 5); title('ЗАДАНИЕ ДНЯ ВЫПОЛНЕНО!', 360, 400, 60, GREEN, 540, -.03);
    for (let i = 0; i < 3; i++) star(250 + i * 110, 500, 36, i < r.stars);
    medalIcon(270, 590, 1.4); text('+' + r.medals + Tx(' медалей'), 300, 592, 32, K, 'left', 320);
    text(Tx('Жетон героя: ') + (SAVE.heroTok | 0) + '/3', 360, 650, 28, INK, 'center');
    if (r.hero) { text(Tx('Открыт герой: ') + Tx(HERO_U[r.hero].name) + '!', 360, 700, 30, RED, 'center', 540) }
    else text('Новое задание — завтра', 360, 700, 22, GREY, 'center');
    bigBtn([170, 760, 550, 840], 'В МЕНЮ', K, () => { ambStop(); G = null; MODE = null; scr = 'menu' }, 40) });
}
function drawEndlessLose() {
  ui = []; cover(); withCenter(() => { const r = G.result; mbox([80, 330, 640, 960], INK, 4, '#fff', 5); title('КОНЕЦ ОБОРОНЫ', 360, 400, 66, INK, 520, -.03);
    text(Tx('Продержался волн: ') + r.waves, 360, 490, 40, K, 'center', 520);
    text(r.rank === 1 && r.waves > 0 ? Tx('НОВЫЙ РЕКОРД ЭПОХИ!') : r.rank ? Tx('Место в таблице: ') + r.rank : Tx('До таблицы рекордов не хватило'), 360, 548, 28, r.rank === 1 ? RED : GREY, 'center', 520);
    medalIcon(280, 610, 1.3); text('+' + r.medals + Tx(' медалей'), 310, 612, 30, K, 'left', 300);
    bigBtn([170, 670, 550, 750], 'ЕЩЁ РАЗ', RED, () => restartLevel(), 44);
    bigBtn([170, 770, 550, 842], 'РЕКОРДЫ', K, () => backFromBattle(), 36);
    bigBtn([170, 857, 550, 920], 'МАГАЗИН', K, () => { ambStop(); G = null; scr = 'shop'; shopTab = 0 }, 32) });
}

// ---------- английский перевод новых строк ----------
Object.assign(EN_DICT, {
  '  ·  выбери до 5 бойцов': '  ·  pick up to 5 soldiers', ' · бесконечный': ' · endless', ' ОТБИТА!': ' HELD!', ' волн': ' waves', ' медалей и жетон героя': ' medals and a hero token', ' с': ' s', ' эпохи «': ' of the era «',
  '% скорость': '% speed', '% урон': '% damage', '+ герой бесплатно: ': '+ free hero: ', '/3 (за задания дня)': '/3 (from daily missions)', '3 жетона откроют героя: ': '3 tokens unlock the hero: ',
  'Альбом боссов': 'Boss Album', 'База получила урон': 'The base took damage', 'Без бойца «': 'No «', 'Без потерь': 'Flawless', 'Без улучшений': 'No upgrades', 'Без улучшений!': 'No upgrades!', 'Бесконечный бой': 'Endless Battle',
  'Боевой киборг с рельсотроном. Бьёт сильно, по площади и пробивает броню.': 'Combat cyborg with a railgun. Hits hard, splash damage, pierces armor.',
  'Бойцов нельзя улучшать': 'Soldiers cannot be upgraded', 'Бомбит бойцов': 'Bombs your soldiers', 'В БОЙ ▶': 'TO BATTLE ▶', 'В МЕНЮ': 'MENU', 'Ветеран': 'Veteran',
  'Волны без конца · каждые 5 волн — босс': 'Endless waves · a boss every 5 waves', 'Волны без конца. Каждые 5 волн — босс. Сколько продержишься?': 'Endless waves. A boss every 5 waves. How long can you hold?',
  'Восстанавливает здоровье': 'Regenerates health', 'Все враги эпохи. Карта: ': 'All enemies of the era. Map: ', 'Все доступные герои открыты!': 'All available heroes unlocked!', 'Вызывает подкрепление': 'Calls reinforcements',
  'Выйти': 'Exit', 'Выпускает пехоту после гибели': 'Releases infantry when destroyed', 'Высаживает десант': 'Drops paratroopers', 'ГЕРОЙ': 'HERO', 'ГЛАВЫ ВОЙНЫ': 'WAR CHAPTERS', 'Герои и умения': 'Heroes & skills', 'Герой': 'Hero',
  'Герой вступает в бой': 'The hero joins the battle', 'Главы войны': 'War Chapters', 'День ': 'Day ', 'До таблицы рекордов не хватило': 'Not enough for the record table', 'Ежедневная награда': 'Daily reward', 'Есть ✓': 'Owned ✓',
  'Жетон героя: ': 'Hero token: ', 'Жетоны героя: ': 'Hero tokens: ', 'ЗАБРАТЬ +': 'CLAIM +', 'ЗАДАНИЕ ДНЯ ВЫПОЛНЕНО!': 'DAILY MISSION COMPLETE!', 'Задание выполнено ✓': 'Mission complete ✓', 'Задание дня': 'Daily Mission',
  'Заходи каждый день — награда растёт!': 'Come back every day — the reward grows!', 'Здоровье': 'Health', 'ИГРАТЬ': 'PLAY', 'ИСПЫТАНИЕ +': 'CHALLENGE +', 'ИСПЫТАНИЕ: ': 'CHALLENGE: ', 'Идёт босс!': 'Boss incoming!',
  'Испытание провалено': 'Challenge failed', 'Испытание провалено: ': 'Challenge failed: ', 'Испытание пройдено! ': 'Challenge complete! ', 'Испытание: ': 'Challenge: ', 'КОНЕЦ ОБОРОНЫ': 'DEFENSE OVER', 'Киборг X-7': 'Cyborg X-7',
  'Клякса': 'Blot', 'Ластик': 'Eraser', 'Легендарный рыцарь с тяжёлым арбалетом. Бьёт сильно, по площади и пробивает броню.': 'Legendary knight with a heavy crossbow. Hits hard, splash damage, pierces armor.',
  'Летает над картой': 'Flies over the map', 'Лужа чернил на дороге замедляет врагов на 60% (8 сек).': 'An ink puddle on the road slows enemies by 60% (8 s).', 'Лучший боец отряда. Бьёт сильно, по площади и пробивает броню.': 'The best soldier of the squad. Hits hard, splash damage, pierces armor.',
  'Место в таблице: ': 'Table rank: ', 'НАЗАД': 'BACK', 'НОВЫЙ РЕКОРД ЭПОХИ!': 'NEW ERA RECORD!', 'На поле не больше трёх бойцов': 'No more than three soldiers on the field', 'Не потеряй ни одного HP базы': 'Do not lose a single base HP',
  'Некого стирать': 'Nobody to erase', 'Новое задание — завтра': 'New mission tomorrow', 'Новый рисунок в альбоме!': 'New drawing in the album!', 'Нужно звёзд: ': 'Stars needed: ', 'Обстреливает бойцов издалека': 'Shells soldiers from afar',
  'Особый боец эпохи.': 'Special soldier of the era.', 'Откроется, когда пройдёшь эпоху до конца': 'Unlocks when you finish an era', 'Открыт герой: ': 'Hero unlocked: ', 'Отряд дня (выбран случайно):': 'Squad of the day (random):', 'ПРОЙДЕНО ✓': 'DONE ✓',
  'Победи босса на уровне ': 'Defeat the boss of level ', 'Получено медалей: ': 'Medals received: ', 'Продержался волн: ': 'Waves survived: ', 'Прошёл всю войну. Мощная очередь по площади, пробивает броню.': 'Went through the whole war. Powerful splash bursts, pierces armor.',
  'РЕКОРДЫ': 'RECORDS', 'Рекорды:': 'Records:', 'Рыцарь-герой': 'Hero Knight', 'Сжигает бойцов у дороги': 'Burns soldiers by the road', 'Скорость': 'Speed', 'Спецназовец «Гром»': 'Commando «Thunder»',
  'Стирает до трети врагов на поле (кроме боссов).': 'Erases up to a third of the enemies on the field (not bosses).', 'Стреляет по бойцам и оглушает': 'Shoots soldiers and stuns them', 'Сундук! Медалей: +': 'Chest! Medals: +', 'Тапни по дороге — поставить кляксу': 'Tap the road to drop a blot',
  'Техника': 'Vehicle', 'Только 3 бойца': 'Only 3 soldiers', 'Только 3 бойца!': 'Only 3 soldiers!', 'Улучшения': 'Upgrades', 'Ускоряет и лечит своих': 'Speeds up and heals allies', 'Эпоха': 'Era', 'Этот боец не идёт в бой': 'This soldier stays home',
  'бесплатно 1 раз за уровень': 'free once per level', 'готово': 'ready', 'и его рисунок появится в альбоме': 'and its drawing will appear in the album', 'лечит базу': 'heals base', 'мины ': 'mines ', 'пока нет — будь первым!': 'none yet — be the first!',
  'с 3-го уровня': 'from level 3', 'тапни карту': 'tap the map', 'уровень ': 'level ', 'урон/с ': 'DPS ', 'эпоха закрыта': 'era locked', '← Главы': '← Chapters', '∞ Бесконечный': '∞ Endless', '♪ вкл': '♪ on', '♪ выкл': '♪ off',
  '📅 Задание дня': '📅 Daily', '📖 Альбом': '📖 Album', '🔈 выкл': '🔈 off', '🔊 вкл': '🔊 on', ' чернил': ' ink', ' · уровень ': ' · level ', 'Пройди 10 уровней: ': 'Beat 10 levels: ', 'Уровень ': 'Level ', ' медалей': ' medals',
});
