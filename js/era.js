"use strict";
// ======================================================
//  Эпохи: Средневековье (1-я) и Вторая мировая (2-я).
//  Механики общие — меняются имена, фигуры, звуки, карты, база и обучение.
//  setEra(e) переключает общие таблицы UNITS / ENEMIES / LEVELS / UF / EF …
// ======================================================
const ERA_LIST = [
  { id: 'med', name: 'Средневековье', sub: 'Лучники, катапульты и драконы', img: 'med1' },
  { id: 'ww2', name: 'Вторая мировая', sub: 'Пулемёты, танки и самолёты', img: 'level1' },
  { id: 'now', name: 'Наше время', sub: 'Автоматы, вертолёты и танки', img: 'now1' },
  { id: 'fut', name: 'Будущее', sub: 'Роботы, лазеры и плазма', img: 'fut1' },
];
function eraName(e) { const r = ERA_LIST.find(x => x.id === (e || ERA)); return r ? r.name : '' }

// ---------- головные уборы средневековья ----------
function mHat(f, x, y, type, c) {
  switch (type) {
    case 'hood': f.add([[x - 6, y + 6], [x - 8, y - 2], [x - 4, y - 9], [x + 3, y - 9], [x + 8, y - 3]], c, 2.8).add([[x - 6, y - 6], [x - 13, y - 2], [x - 15, y + 4]], c, 2.2); break;
    case 'kettle': f.add(arc(x, y - 3, 7, P, 2 * P, 8), c, 3).add([[x - 13, y + 1], [x - 9, y - 3], [x + 9, y - 3], [x + 13, y + 1]], c, 2.6); break;
    case 'nasal': f.add([[x - 8, y - 1], [x - 5, y - 8], [x, y - 12], [x + 5, y - 8], [x + 8, y - 1]], c, 3).add(ln(x + 3, y - 2, x + 3, y + 4), c, 2.2); break;
    case 'feather': f.add([[x - 7, y - 4], [x - 6, y - 8], [x + 6, y - 8], [x + 8, y - 4]], c, 2.6).add([[x - 3, y - 8], [x - 9, y - 15], [x - 15, y - 19]], RED, 2.2); break;
    case 'monk': f.add(arc(x, y, 9, P * .85, P * 2.15, 10), c, 2.8).add([[x - 8, y + 3], [x - 9, y + 9]], c, 2.2); break;
    case 'great': f.add(rc(x - 7, y - 8, x + 7, y + 6), c, 3).add(ln(x, y - 2, x + 7, y - 2), c, 2).add([[x - 2, y - 8], [x - 6, y - 16], [x - 13, y - 18]], RED, 2.4); break;
    case 'horns': f.add(rc(x - 7, y - 8, x + 7, y + 6), c, 3).add(ln(x, y - 2, x + 7, y - 2), c, 2).add([[x - 6, y - 6], [x - 12, y - 13], [x - 9, y - 21]], c, 2.6).add([[x + 6, y - 6], [x + 12, y - 13], [x + 9, y - 21]], c, 2.6); break;
    case 'witch': f.add(ln(x - 12, y - 3, x + 12, y - 3), c, 2.6).add([[x - 6, y - 3], [x - 1, y - 14], [x + 4, y - 22], [x + 6, y - 3]], c, 2.6); break;
    case 'crown': f.add([[x - 8, y - 6], [x - 8, y - 14], [x - 4, y - 9], [x, y - 15], [x + 4, y - 9], [x + 8, y - 14], [x + 8, y - 6], [x - 8, y - 6]], GOLD, 2.6); break;
  }
}
function mBody(f, x, pose, hd) { body(f, x, pose, 'none'); if (pose === 'kneel') mHat(f, x + 1, -37, hd, K); else if (pose === 'crouch') mHat(f, x, -29, hd, K); else mHat(f, x, -40, hd, K) }
function mEHead(f, type, x, y) { f.add(circ(x, y, 6), EN); mHat(f, x, y, type, EN) }
// деревянные колья вместо мешков с песком
function stakes(f, n, y) { const s = -(n - 1) / 2; for (let i = 0; i < n; i++) { const x = (s + i) * 9; f.add([[x - 2, y + 4], [x + 1, y - 9]], BROWN, 2.6) } f.add(ln(s * 9 - 5, y - 2, -s * 9 + 5, y - 3), BROWN, 2) }
function wheel(f, x, y, r, col, ph) { f.add(circ(x, y, r, 14), col, 2.8); for (let i = 0; i < 2; i++) { const a = (ph || 0) * 2.5 + i * P / 2; f.add(ln(x - Math.cos(a) * (r - 1), y - Math.sin(a) * (r - 1), x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1)), col, 1.5) } }
function horse(f, ox, ph, col, hc) {
  f.add(ell(ox, -28, 20, 9, 14), col, 3).hat(hatch(ox - 14, -34, ox + 14, -22, 6), hc, 1.3).add([[ox + 16, -32], [ox + 24, -46]], col, 3.4).add([[ox + 24, -46], [ox + 34, -42], [ox + 32, -38], [ox + 22, -40]], col, 2.6)
    .add(ln(ox + 24, -46, ox + 22, -52), col, 2).add([[ox - 20, -30], [ox - 28, -22], [ox - 26, -13]], col, 2.4);
  for (const [x, o] of [[-14, 0], [-8, P], [10, P], [16, 0]]) { const a = Math.sin(ph * 1.6 + o) * .45; f.add([[ox + x, -21], [ox + x + Math.sin(a) * 20, -21 + Math.cos(a) * 20]], col, 2.6) }
}

// ---------- НАШИ БОЙЦЫ (средневековье) ----------
const MUF = {
  rifle(lv) { const f = F(); mBody(f, 0, 'stand', 'hood'); f.add(arc(4, -28, 17, -1.25, 1.25, 10), K, 3).add([[9.4, -44], [-3, -28], [9.4, -12]], K, 1.2).add([[0, -31], [8, -30], [20, -28]], K).add(ln(-3, -28, 24, -28), K, 2).add([[22, -31], [26, -28], [22, -25]], K, 1.8)
    .add(rc(-12, -42, -6, -22), BROWN, 2.4).add(ln(-11, -42, -13, -48), K, 1.6).add(ln(-8, -42, -8, -49), K, 1.6); return lvExtras(f, lv, -24) },
  sniper(lv) { const f = F(); f.add(rc(-22, -34, -12, 0), BROWN, 2.6).hat(hatch(-22, -34, -12, 0, 4), BROWN, 1.2); mBody(f, 0, 'kneel', 'kettle'); f.add([[0, -27], [9, -26], [15, -27]], K).add(ln(-8, -24, 24, -28), K, 3.4).add([[17, -38], [22, -28], [17, -18]], K, 2.6).add([[17, -38], [11, -27], [17, -18]], K, 1.2).add(ln(11, -27, 26, -28.5), K, 1.6); return lvExtras(f, lv, -28) },
  mg(lv) { const f = F(); mBody(f, 0, 'stand', 'feather'); f.add([[0, -31], [-6, -38], [-4, -47]], K).add(ln(-4, -47, -2, -57), GREY, 2.4).add([[0, -31], [9, -27], [14, -29]], K).add(ln(-4, -33, 4, -19), BROWN, 2).add(ln(-2, -30, -5, -27), GREY, 1.8).add(ln(1, -25, -2, -22), GREY, 1.8); return lvExtras(f, lv, -24) },
  grenadier(lv) { const f = F(); mBody(f, 0, 'stand', 'kettle'); f.add([[0, -31], [-6, -38], [-3, -47]], K).add(circ(-3, -52, 5, 10), BROWN, 2.6).add([[-3, -57], [-1, -61]], RED, 2).add([[0, -30], [8, -24]], K)
    .add(rc(8, -12, 22, 0), BROWN, 2.4).add(circ(12, -15, 3.5, 8), BROWN, 2.2).add(circ(18, -15, 3.5, 8), BROWN, 2.2); return lvExtras(f, lv, -24) },
  flamer(lv) { const f = F(); mBody(f, 0, 'stand', 'kettle'); f.add(rc(-15, -36, -5, -16), BROWN, 2.6).add(ln(-15, -30, -5, -30), K, 1.4).add(ln(-15, -22, -5, -22), K, 1.4).add([[0, -30], [8, -25]], K).add([[-6, -22], [4, -24], [24, -27]], K, 3.2)
    .add([[24, -31], [31, -28], [24, -24]], K, 2.2).add(ln(31, -27, 34, -27), RED, 4); return lvExtras(f, lv, -26) },
  mortar(lv) { const f = F(); mBody(f, -22, 'crouch', 'kettle'); f.add([[-22, -20], [-10, -16]], K).add(ln(-6, -6, 34, -6), BROWN, 4).add([[8, -6], [14, -24], [20, -6]], BROWN, 2.6).add(ln(10, -24, 18, -24), K, 2.4).add(ln(28, -8, 6, -36), K, 3.4)
    .add(circ(5, -39, 4.5, 8), K, 2.4).add(circ(5, -40, 2, 6), GREY, 2); wheel(f, -2, -4, 5, K, 0); wheel(f, 28, -4, 5, K, 1); return lvExtras(f, lv, -40) },
  medic(lv) { const f = F(); mBody(f, 0, 'stand', 'monk'); f.add(ln(-9, 2, -11, -52), BROWN, 2.6).add([[0, -31], [-9, -32]], K).add([[0, -31], [8, -26], [12, -20]], K).add(rc(9, -24, 21, -14), K, 2.6).add(ln(13, -19, 17, -19), RED, 2.2).add(ln(15, -21.5, 15, -16.5), RED, 2.2).add(ln(-3, -30, 3, -30), RED, 3); return lvExtras(f, lv, -24) },
  aa(lv) { const f = F(); mBody(f, -22, 'crouch', 'kettle'); f.add([[-22, -20], [-6, -26]], K).add(ln(12, -30, 2, 0), BROWN, 2.6).add(ln(12, -30, 24, 0), BROWN, 2.6).add(ln(12, -30, 12, 0), BROWN, 2).add(ln(-2, -22, 36, -44), K, 3.6)
    .add([[21.6, -50.7], [24.6, -37.4], [34.6, -28.1]], K, 3).add([[21.6, -50.7], [14, -31.2], [34.6, -28.1]], K, 1.2).add(ln(14, -31.2, 38, -45), K, 2); return lvExtras(f, lv, -42) },
  bazooka(lv) { const f = F(); mBody(f, 0, 'kneel', 'kettle'); f.add(ln(-4, -29, 24, -34), K, 5.5).add(rc(23, -37, 27, -31), K, 2).add(ln(-4, -29, -18, -24), BROWN, 3).add([[0, -27], [8, -31]], K).add(ln(-2, -33, -4, -40), AMBER, 2); return lvExtras(f, lv, -28) },
  radio(lv) { const f = F(); mBody(f, 0, 'stand', 'feather'); f.add(rc(0, -24, 16, -14), K, 2.6).add(ell(8, -24, 8, 3.5, 12), K, 2.2).add([[0, -22], [4, -15], [8, -22], [12, -15], [16, -22]], RED, 1.4).add(ln(-3, -33, 8, -24), K, 1.6)
    .add([[0, -31], [6, -30], [10, -34]], K).add(ln(10, -34, 6, -41), BROWN, 2).add([[0, -31], [-3, -27]], K).add(ln(-3, -27, 4, -29), BROWN, 2); return lvExtras(f, lv, -26) },
  miner(lv) { const f = F(); mBody(f, 0, 'kneel', 'hood'); f.add([[0, -27], [10, -20], [14, -10]], K).add(ell(18, -4, 10, 3, 12), GREY, 2.4).add([[9, -6], [11, -10], [13, -6], [15, -10], [17, -6], [19, -10], [21, -6], [23, -10], [25, -6], [27, -9]], K, 1.6).add([[8, -3], [0, -1], [-6, 0]], GREY, 1.4); return lvExtras(f, lv, -26) },
  hmg(lv) { const f = F(); mBody(f, -18, 'crouch', 'kettle'); f.add([[-18, -20], [-3, -19]], K).add(ln(14, -20, 6, 0), BROWN, 2.4).add(ln(14, -20, 24, 0), BROWN, 2.4).add(ln(-4, -20, 30, -22), K, 3.4).add(rc(4, -34, 14, -22), BROWN, 2.6).hat(hatch(4, -34, 14, -22, 3), BROWN, 1.2)
    .add([[2, -22], [-6, -36]], K, 2.4).add([[24, -32], [30, -22], [24, -12]], K, 2.8).add([[24, -32], [17, -21], [24, -12]], K, 1.2); return lvExtras(f, lv, -40) },
  officer(lv) { const f = F(); mBody(f, 0, 'stand', 'nasal'); f.add(ln(10, 2, 10, -74), BROWN, 2.8).add([[10, -73], [34, -71], [32, -52], [22, -56], [10, -52]], RED, 3).add(circ(21, -63, 4, 8), GOLD, 2).add([[0, -31], [10, -34]], K).add([[0, -31], [-5, -22]], K).add(ln(-4, -18, -12, -4), GREY, 2.4); return lvExtras(f, lv, -24) },
  atgun(lv) { const f = F(); mBody(f, -28, 'crouch', 'kettle'); f.add([[-28, -20], [-12, -20]], K).add(ln(14, -22, 4, 0), BROWN, 3).add(ln(14, -22, 26, 0), BROWN, 3).add(ln(-8, -22, 52, -24), K, 4).add([[42, -42], [48, -24], [42, -6]], K, 3.4).add([[42, -42], [28, -23], [42, -6]], K, 1.4)
    .add(ln(28, -23, 58, -24), K, 2.4).add([[54, -27], [60, -24], [54, -21]], K, 2).add(circ(-2, -22, 5, 10), K, 2.2); return lvExtras(f, lv, -44) },
  supply(lv) { const f = F(); mBody(f, 0, 'stand', 'hood'); f.add(ell(-10, -30, 7, 10, 12), BROWN, 2.6).add([[0, -31], [8, -26], [10, -20]], K).add(rc(10, -16, 28, 0), BROWN, 2.6).add(ln(10, -16, 28, 0), BROWN, 1.4).add(rc(13, -28, 25, -16), K, 2.4)
    .add([[19, -26], [16, -21], [19, -18], [22, -21], [19, -26]], INK, 2.2); return lvExtras(f, lv, -24) },
  smg(lv) { const f = F(); mBody(f, 0, 'stand', 'hood'); f.add([[0, -31], [5, -40], [7, -48]], K).add(ln(7, -48, 16, -56), BROWN, 1.6).add(circ(17, -57, 2.6, 6), K, 2).add(arc(7, -50, 12, -P * .2, P * 1.1, 12), GREY, 1.2).add([[0, -30], [8, -25]], K).add(circ(-4, -20, 3, 8), BROWN, 2); return lvExtras(f, lv, -24) },
  howitzer(lv) { const f = F(); mBody(f, -48, 'stand', 'kettle'); f.add([[-48, -31], [-38, -24]], K).add(ln(-14, 0, 32, 0), BROWN, 3.4).add(ln(-8, 0, 8, -58), BROWN, 3).add(ln(26, 0, 8, -58), BROWN, 3).add(ln(-1, -30, 17, -30), BROWN, 2)
    .add(ln(-22, -78, 34, -44), K, 4).add(rc(28, -46, 42, -30), K, 2.8).hat(hatch(28, -46, 42, -30, 4), K, 1.2).add(ln(-22, -78, -16, -62), K, 1.4).add(circ(-16, -60, 3.5, 8), K, 2.4); wheel(f, -8, -3, 5, K, 0); wheel(f, 26, -3, 5, K, 1); return lvExtras(f, lv, -62) },
  elite(lv) { const f = F(); mBody(f, 0, 'kneel', 'feather'); f.add(arc(6, -30, 22, -1.3, 1.3, 12), K, 3.2).add([[11.9, -51], [-4, -30], [11.9, -9]], K, 1.2).add([[1, -30], [14, -30], [27, -30]], K).add(ln(-4, -30, 30, -30), K, 2).add([[28, -33], [32, -30], [28, -27]], K, 1.8)
    .add(rc(-15, -40, -9, -20), BROWN, 2.4).add(ln(-13, -40, -15, -47), K, 1.6).add(ln(-11, -40, -10, -47), K, 1.6); return lvExtras(f, lv, -28) },
  ourtank(lv) { const f = F(); f.add([[-46, -10], [-42, -38], [42, -38], [46, -10], [-46, -10]], K, 3.6).hat(hatch(-40, -36, 40, -12, 7), '#555', 1.6); for (const x of [-34, -18, -2, 14, 30]) f.add(circ(x, -44, 6, 10), K, 2.4).add(circ(x, -44, 1.6, 6), K, 1.6);
    f.add(ln(30, -28, 62, -34), K, 6).add(rc(60, -38, 66, -30), K, 2.4); f.add(circ(-10, -54, 5, 10), K, 2.4); mHat(f, -10, -54, 'kettle', K); wheel(f, -28, -6, 10, K, 0); wheel(f, 26, -6, 10, K, 1); return lvExtras(f, lv, -58) },
};
// ---------- ВРАГИ (средневековье) ----------
const MEF = {
  inf(ph) { const f = F(); legs(f, ph, .55, -16, 15); eTorso(f); mEHead(f, 'nasal', 0, -39); f.add([[0, -30], [7, -24], [5, -19]], EN).add(ln(-6, -4, 12, -64), EN, 2.6).add([[9, -60], [13, -71], [15, -60], [9, -60]], EN, 2.4); return f },
  run(ph) { const f = F(); legs(f, ph, .8, -16, 15); eTorso(f); mEHead(f, 'hood', 0, -39); f.add([[0, -30], [9, -27]], EN).add(ln(9, -27, 21, -31), EN, 2.6); return lean(f, .35) },
  hev(ph) { const f = F(); legs(f, ph, .35, -17, 16); eTorso(f, 7); f.add(circ(-10, -28, 6, 10), EN, 2.6).add(ln(-15, -32, -5, -32), EN, 1.6); mEHead(f, 'kettle', 2, -41); f.add([[2, -30], [10, -26]], EN).add(ln(4, -20, 26, -29), BROWN, 3).add([[24, -31], [27, -39], [29, -33], [32, -38], [31, -28]], RED, 2.2); return f },
  moto(ph) { const f = F(); horse(f, 0, ph, EN, ENL); f.add(ln(-2, -36, -1, -54), EN, 3).add(ln(-2, -36, 4, -26), EN, 2.6); mEHead(f, 'nasal', -1, -60); f.add(ln(-14, -44, 44, -56), EN, 2.4).add([[40, -58], [48, -57], [42, -53]], EN, 2).add(circ(-7, -44, 5, 10), EN, 2.2); return f },
  shield(ph) { const f = F(); legs(f, ph, .4, -16, 15); eTorso(f); mEHead(f, 'nasal', 0, -39); f.add([[7, -48], [17, -48], [17, -6], [12, -2], [7, -6], [7, -48]], EN, 3.4).hat(hatch(8, -46, 16, -8, 3), ENL, 1.6).add([[0, -30], [8, -26]], EN); return f },
  medic(ph) { const f = F(); legs(f, ph, .55, -16, 15); eTorso(f); mEHead(f, 'witch', 0, -39); f.add([[0, -30], [11, -30]], EN).add(ln(10, -2, 13, -58), BROWN, 2.6).add(circ(13, -61, 4, 8), EN, 2.2).add(ln(13, -57, 19, -52), GREEN, 1.8).add(ln(13, -57, 8, -51), GREEN, 1.8); return f },
  sapper(ph) { const f = F(); legs(f, ph, .6, -16, 15); eTorso(f); mEHead(f, 'hood', 0, -39); f.add(rc(-13, -32, -5, -18), EN, 2.4).add([[0, -30], [6, -38], [10, -44]], EN).add(circ(11, -48, 5, 10), BROWN, 2.6).add([[11, -53], [14, -58]], RED, 1.8); return f },
  armcar(ph) { const f = F(); f.add([[-42, -30], [0, -52], [42, -30], [-42, -30]], EN, 3.4).hat(hatch(-30, -46, 30, -32, 8), ENL, 1.4).add(rc(-38, -30, 38, -10), EN, 3).hat(hatch(-36, -28, 36, -12, 7), ENL, 1.6).add(ln(-30, -20, 54, -20), BROWN, 6).add(rc(52, -25, 60, -15), EN, 3);
    for (const x of [-26, 0, 26]) wheel(f, x, -7, 7, EN, ph); return f },
  esniper(ph) { const f = F(); legs(f, ph, .45, -16, 15); eTorso(f); mEHead(f, 'kettle', 0, -39); f.add([[0, -30], [8, -29]], EN).add(ln(-8, -28, 24, -31), EN, 3).add([[17, -39], [22, -30], [17, -21]], EN, 2.4); return f },
  para(ph) { const f = F(); legs(f, ph, .6, -16, 15); eTorso(f); mEHead(f, 'hood', 0, -39); f.add([[-5, -33], [-13, -20], [-10, -14]], EN, 2.2).add([[0, -30], [8, -26]], EN).add(ln(8, -26, 18, -30), EN, 2.4); return lean(f, .25) },
  lighttank(ph) { const f = F(); f.add([[-40, -10], [-38, -32], [34, -32], [40, -10], [-40, -10]], EN, 3.4).hat(hatch(-36, -30, 36, -12, 7), ENL, 1.6).add(rc(-34, -46, -14, -32), EN, 2.6).add(rc(-10, -46, 10, -32), EN, 2.6)
    .add(ln(4, -50, 36, -52), EN, 3).add([[28, -58], [32, -51], [28, -45]], EN, 2.4); wheel(f, -24, -7, 8, EN, ph); wheel(f, 24, -7, 8, EN, ph); return f },
  elite(ph) { const f = F(); legs(f, ph, .7, -16, 15); eTorso(f, 6); f.add(rc(-6, -32, 6, -20), EN, 3.4); mEHead(f, 'great', 0, -39); f.add([[0, -30], [8, -30]], EN).add(ln(6, -28, 28, -46), EN, 2.8).add(ln(4, -33, 11, -26), EN, 2.4)
    .add([[-6, -34], [-14, -34], [-14, -22], [-10, -16], [-6, -22], [-6, -34]], EN, 2.4); return lean(f, .2) },
  // --- БОССЫ ---
  m_tower(ph) { const f = F(); f.add(rc(-30, -118, 30, -12), EN, 3.6).hat(hatch(-28, -116, 28, -14, 9), ENL, 1.4).add(ln(-30, -50, 30, -50), EN, 2.4).add(ln(-30, -86, 30, -86), EN, 2.4);
    for (let x = -30; x <= 24; x += 12) f.add(rc(x, -128, x + 6, -118), EN, 2.6); f.add(circ(-12, -136, 5, 10), EN, 2.4).add(circ(8, -136, 5, 10), EN, 2.4).add(arc(14, -134, 9, -1.2, 1.2, 8), EN, 2)
      .add([[30, -112], [46, -98]], EN, 3).add(ln(30, -124, 46, -98), EN, 1.2); for (const x of [-22, 0, 22]) wheel(f, x, -7, 8, EN, ph); return f },
  m_wagon(ph) { const f = F(); horse(f, 46, ph, EN, ENL); f.add(ln(20, -26, 34, -28), EN, 2.6).add(rc(-52, -40, 20, -14), EN, 3.4).hat(hatch(-50, -38, 18, -16, 8), ENL, 1.4)
      .add([[-52, -40], [-50, -62], [-32, -72], [2, -72], [18, -62], [20, -40]], EN, 3); for (const x of [-34, -16, 2]) f.add(ln(x, -70, x, -42), ENL, 1.4); f.add(circ(-28, -48, 4, 8), EN, 2).add(circ(-8, -48, 4, 8), EN, 2);
    wheel(f, -38, -9, 10, EN, ph); wheel(f, 6, -9, 10, EN, ph); return f },
  m_baron(ph) { const f = F(); legs(f, ph, .4, -18, 17); f.add([[-16, -42], [-24, -18], [-20, -6], [-10, -14]], EN, 3).hat(hatch(-22, -40, -10, -10, 4), EN, 1.4).add([[-8, -42], [8, -42], [11, -12], [-11, -12], [-8, -42]], EN, 3.4).hat(hatch(-8, -40, 8, -14, 3), ENL, 1.6);
    mEHead(f, 'horns', 0, -49); f.add(circ(-3, -33, 2.2, 6), GOLD, 2).add(circ(2, -33, 2.2, 6), GOLD, 2).add([[0, -38], [12, -42], [20, -56]], EN).add(ln(20, -56, 26, -74), EN, 2.4).add([[26, -74], [42, -70], [26, -64]], RED, 2.4)
      .add(ln(-6, -30, -16, -4), EN, 2.6); return f },
  m_treb(ph) { const f = F(), a = .55 + Math.sin(ph * .35) * .12, ca = Math.cos(a), sa = Math.sin(a); f.add(ln(-52, -10, 42, -10), EN, 4).add(ln(-32, -10, -6, -82), EN, 3.4).add(ln(18, -10, -6, -82), EN, 3.4).add(ln(-24, -40, 10, -40), EN, 2.2)
      .add(ln(-6 - 62 * ca, -82 - 62 * sa, -6 + 30 * ca, -82 + 30 * sa), EN, 4.2); const lx = -6 - 62 * ca, ly = -82 - 62 * sa, cx = -6 + 30 * ca, cy = -82 + 30 * sa;
    f.add(rc(cx - 9, cy, cx + 9, cy + 16), EN, 3).hat(hatch(cx - 8, cy + 1, cx + 8, cy + 15, 4), ENL, 1.4).add(ln(lx, ly, lx + 4, ly + 18), EN, 1.6).add(circ(lx + 4, ly + 22, 4.5, 8), EN, 2.6); wheel(f, -40, -7, 8, EN, ph); wheel(f, 30, -7, 8, EN, ph); return f },
  m_dragon(ph) { const f = F(), w = .25 + .75 * (.5 + .5 * Math.sin(ph * 10)); f.add([[-12, -34], [-6, -40 - 46 * w], [16, -38 - 36 * w], [10, -32]], ENL, 2.4).add(ell(0, -24, 34, 12, 16), EN, 3.4).hat(hatch(-28, -34, 28, -14, 6), ENL, 1.3)
      .add([[28, -30], [44, -44], [54, -46]], EN, 4).add([[54, -51], [70, -46], [66, -40], [54, -40]], EN, 3).add(ln(56, -40, 68, -35), EN, 2).add(ln(56, -50, 50, -59), EN, 2.2).add(circ(62, -46, 1.6, 6), RED, 2)
      .add([[-32, -22], [-56, -16], [-72, -24], [-82, -18]], EN, 3).add([[-82, -18], [-90, -25], [-88, -12], [-82, -18]], EN, 2.4).add([[-8, -14], [-4, -4]], EN, 2.6).add([[12, -14], [16, -4]], EN, 2.6)
      .add([[-4, -34], [4, -38 - 54 * w], [30, -36 - 44 * w], [20, -32]], EN, 3).add(ln(4, -38 - 54 * w, 8, -32), EN, 1.4).add(ln(18, -37 - 44 * w, 16, -32), EN, 1.4); return f },
  m_giant(ph) { const f = F(), a = Math.sin(ph) * .3; f.add([[-8, -32], [-8 + Math.sin(a) * 30, -32 + Math.cos(a) * 30]], EN, 4.6).add([[8, -32], [8 - Math.sin(a) * 30, -32 + Math.cos(a) * 30]], EN, 4.6)
      .add([[-16, -84], [16, -84], [20, -32], [-20, -32], [-16, -84]], EN, 3.6).hat(hatch(-16, -82, 16, -34, 6), ENL, 1.6).add(circ(0, -94, 10, 14), EN, 3).add(ln(-6, -97, 8, -96), EN, 2.2).add([[-4, -88], [-1, -91], [2, -88], [5, -91]], EN, 1.6)
      .add([[-16, -78], [-28, -52], [-24, -38]], EN, 3.4).add([[16, -78], [28, -62], [36, -66]], EN, 3.4).add([[34, -62], [48, -104], [58, -100], [40, -60]], BROWN, 3.4).add(ln(-12, -60, -14, -48), GREEN, 2).add(ln(10, -50, 12, -40), GREEN, 2); return f },
  m_turtle(ph) { const f = F(); f.add(arc(0, -14, 56, P, 2 * P, 18), EN, 3.8).add(ln(-60, -14, 60, -14), EN, 3).add(arc(0, -14, 40, P * 1.1, P * 1.9, 10), ENL, 1.6).add(arc(0, -14, 22, P * 1.15, P * 1.85, 8), ENL, 1.6)
      .add(ln(-20, -66, -20, -14), ENL, 1.4).add(ln(20, -66, 20, -14), ENL, 1.4).add([[56, -22], [72, -26], [74, -14], [56, -14]], EN, 3).add(rc(8, -44, 26, -38), EN, 2.4).add(ln(18, -41, 40, -43), EN, 2.4);
    for (const x of [-42, -14, 14, 42]) wheel(f, x, -6, 7, EN, ph); return f },
  m_airship(ph) { const f = F(), o = Math.sin(ph * 6) * 7; f.add(ell(0, -72, 70, 22, 24), EN, 3.4).hat(hatch(-56, -90, 56, -56, 9), ENL, 1.3).add(ln(-40, -54, -32, -30), EN, 1.8).add(ln(40, -54, 32, -30), EN, 1.8)
      .add([[-62, -30], [62, -30], [48, -6], [-48, -6], [-62, -30]], EN, 3.6).hat(hatch(-56, -28, 52, -8, 7), ENL, 1.6).add(ln(-40, -22, -66, -8 + o), EN, 2.4).add(ln(-20, -22, -40, -2 + o), EN, 2.4).add(ln(62, -30, 74, -42), EN, 2.6)
      .add([[74, -42], [86, -40], [74, -36]], RED, 2.2); return f },
  m_firecart(ph) { const f = F(), fl = Math.sin(ph * 9); f.add(rc(-44, -34, 30, -10), EN, 3.4).hat(hatch(-42, -32, 28, -12, 7), ENL, 1.6).add(ell(-8, -40, 18, 7, 14), EN, 3)
      .add([[-20, -44], [-16, -58 - 6 * fl], [-10, -48], [-6, -64 + 6 * fl], [0, -48], [4, -58 - 4 * fl], [6, -44]], RED, 2.6).add([[30, -30], [46, -36], [54, -30], [44, -24], [30, -24]], EN, 3).add(ln(54, -30, 62, -30), RED, 5);
    wheel(f, -30, -7, 9, EN, ph); wheel(f, 16, -7, 9, EN, ph); return f },
  m_king(ph) { const f = F(), a = Math.sin(ph) * .3; f.add([[-8, -34], [-8 + Math.sin(a) * 32, -34 + Math.cos(a) * 32]], EN, 4.6).add([[8, -34], [8 - Math.sin(a) * 32, -34 + Math.cos(a) * 32]], EN, 4.6)
      .add([[-14, -84], [-30, -40], [-26, -8], [-12, -30]], EN, 3).hat(hatch(-28, -80, -14, -12, 5), EN, 1.2).add([[-14, -86], [14, -86], [18, -34], [-18, -34], [-14, -86]], EN, 3.8).hat(hatch(-14, -84, 14, -36, 5), ENL, 1.6)
      .add(circ(0, -96, 8, 12), EN, 2.6).add(rc(-8, -104, 8, -88), EN, 3).add(ln(0, -97, 8, -97), EN, 2); mHat(f, 0, -100, 'crown', EN);
    f.add([[14, -80], [22, -64], [14, -58]], EN, 3.2).add(ln(10, -54, 50, -122), EN, 3.6).add(ln(4, -62, 18, -52), EN, 3).add(circ(8, -50, 3, 6), EN, 2)
      .add([[-14, -76], [-26, -66], [-26, -46], [-18, -40], [-10, -46], [-10, -66], [-14, -76]], EN, 3).add(ln(-18, -68, -18, -48), RED, 2.4).add(ln(-24, -58, -12, -58), RED, 2.4); return f },
};
// ---------- база средневековья: замок ----------
function figCastle() {
  const f = F();
  f.add(rc(548, 990, 588, 1108), K, 3.4).add(rc(662, 990, 702, 1108), K, 3.4).add(rc(588, 1026, 662, 1108), K, 3.2);
  for (const x0 of [548, 662]) { for (let i = 0; i < 3; i++) f.add(rc(x0 + i * 15, 978, x0 + i * 15 + 10, 990), K, 2.6); f.add(ln(x0 + 20, 1010, x0 + 20, 1026), K, 2.6).add(ln(x0 + 20, 1050, x0 + 20, 1064), K, 2.6) }
  for (let x = 592; x < 660; x += 14) f.add(rc(x, 1017, x + 8, 1026), K, 2.4);
  f.add(rc(606, 956, 644, 1026), K, 3).add([[600, 958], [625, 918], [650, 958]], K, 3).add(ln(625, 918, 625, 892), K, 2.4).add(ln(625, 976, 625, 994), K, 2.4)
    .add([[608, 1108], [608, 1076], [612, 1066], [625, 1060], [638, 1066], [642, 1076], [642, 1108]], K, 3);
  for (let x = 614; x <= 636; x += 7) f.add(ln(x, 1066, x, 1108), K, 1.4); f.add(ln(609, 1080, 641, 1080), K, 1.4).add(ln(609, 1094, 641, 1094), K, 1.4);
  for (const [a, b, c, d] of [[550, 1004, 586, 1104], [664, 1004, 700, 1104]]) f.hat(hatch(a, b, c, d, 12), K, 1);
  for (let y = 1040; y < 1104; y += 16) { f.add(ln(590, y, 605, y), K, 1.2); f.add(ln(645, y + 8, 660, y + 8), K, 1.2) }
  return f
}
const CASTLE_FIG = figCastle(); CASTLE_FIG.L = figLen(CASTLE_FIG);
const CASTLE_FILL = [[546, 1108], [546, 976], [590, 976], [590, 1015], [604, 1015], [604, 956], [598, 958], [625, 916], [652, 958], [646, 956], [646, 1015], [660, 1015], [660, 976], [704, 976], [704, 1108]];
// баллиста на стене замка (улучшение базы)
function figCastleGun(lv) { const f = F(); f.add(ln(-8, 0, 0, -12), BROWN, 2.6).add(ln(8, 0, 0, -12), BROWN, 2.6).add(ln(-12, -12, 22, -16), K, 3).add([[14, -26], [18, -15], [14, -5]], K, 2.6).add([[14, -26], [6, -14], [14, -5]], K, 1.2); if (lv > 1) f.add([[10, -30], [16, -15], [10, -1]], K, 2); if (lv > 2) f.add(rc(-14, -22, -6, -12), BROWN, 2.4); return f }

// ---------- данные средневековья ----------
const MED_UNITS = {
  rifle: { name: 'Лучник', desc: 'Надёжный стрелок. Стрелы достают и летающих врагов.', snd: 'bow', muz: [26, -28], proj: 'arrow' },
  sniper: { name: 'Арбалетчик', desc: 'Бьёт далеко, тяжёлый болт пробивает доспехи.', snd: 'xbow', muz: [26, -29], proj: 'bolt' },
  mg: { name: 'Метатель ножей', desc: 'Быстро мечет тяжёлые ножи вблизи.', snd: 'knife', muz: [-2, -56], proj: 'knife', d: 22, rt: .4 },
  grenadier: { name: 'Метатель горшков', desc: 'Горшки с порохом поражают группу врагов.', snd: 'thump', muz: [-3, -52], proj: 'pot' },
  flamer: { name: 'Греческий огонь', desc: 'Поджигает всех рядом. Враги горят.', snd: 'flame', muz: [33, -27] },
  mortar: { name: 'Катапульта', desc: 'Очень далеко, камень бьёт по площади. Не бьёт вплотную.', snd: 'catapult', muz: [5, -40], proj: 'rock' },
  medic: { name: 'Лекарь', desc: 'Лечит замок и приводит в чувство оглушённых бойцов рядом.', snd: 'heal' },
  aa: { name: 'Баллиста', desc: 'Сбивает драконов и летучие корабли: ×3 урон по воздуху.', snd: 'xbow', muz: [38, -45], proj: 'bolt' },
  bazooka: { name: 'Ручница', desc: 'Первое ружьё: ×2 по осадным машинам, пробивает броню.', snd: 'cannon', muz: [28, -35], proj: 'ball' },
  radio: { name: 'Барабанщик', desc: 'Бойцы рядом стреляют на 30% быстрее.', snd: 'click' },
  miner: { name: 'Ловушечник', desc: 'Ставит капканы на дорогу рядом.', snd: 'click' },
  hmg: { name: 'Многозарядный арбалет', desc: 'Сыплет болтами без остановки. Бьёт и по воздуху.', snd: 'xbow', muz: [32, -22], proj: 'bolt', d: 34, rt: .26 },
  officer: { name: 'Знаменосец', desc: 'Бойцы рядом бьют на 35% сильнее.', snd: 'click' },
  atgun: { name: 'Скорпион', desc: 'Огромный болт: страшный урон по осадным машинам, пробивает броню.', snd: 'xbow', muz: [60, -24], proj: 'spear' },
  supply: { name: 'Обозник', desc: 'Кладёт рядом с собой капли чернил: +6 каждые 7 секунд. Собирай их!', snd: 'drop' },
  smg: { name: 'Пращник', desc: 'Дёшево и быстро. Камни сбивают и летающих.', snd: 'sling', muz: [17, -57], proj: 'stone', d: 26, rt: .32 },
  howitzer: { name: 'Требушет', desc: 'Бьёт по всей карте, но медленно.', snd: 'catapult', muz: [-22, -78], proj: 'rock' },
  elite: { name: 'Мастер-лучник', desc: 'Стрела пробивает двух врагов насквозь.', snd: 'bow', muz: [32, -30], proj: 'arrow' },
  ourtank: { name: 'Боевой фургон', desc: 'Фургон в броне с бомбардой: взрыв по площади, пробивает броню.', snd: 'cannon', muz: [64, -34], proj: 'ball' },
};
const MED_ENEMIES = {
  inf: { name: 'Ополченец', desc: 'Обычный вражеский воин с копьём.' },
  run: { name: 'Разбойник', desc: 'Быстрый, но слабый.' },
  hev: { name: 'Поджигатель', desc: 'Крепкий, с факелом: поджигает и оглушает бойцов рядом.' },
  moto: { name: 'Всадник', desc: 'Очень быстрый. Проносится мимо обороны.', veh: 0 },
  shield: { name: 'Щитоносец', desc: 'Большой щит: броня 7. Нужны арбалеты и взрывы.' },
  medic: { name: 'Знахарь', desc: 'Лечит врагов рядом с собой.' },
  sapper: { name: 'Диверсант', desc: 'Бросает горшки с порохом в бойцов у дороги — оглушает.' },
  armcar: { name: 'Таран', desc: 'Осадная машина с бронёй 5. Бейте ручницей.' },
  esniper: { name: 'Вражеский арбалетчик', desc: 'Издалека оглушает ваших бойцов.' },
  para: { name: 'Лазутчик', desc: 'Выскакивает из засады прямо посреди дороги.' },
  lighttank: { name: 'Боевая повозка', desc: 'Броня 6, арбалет стреляет по бойцам.' },
  elite: { name: 'Рыцарь', desc: 'Быстрый и закован в латы.' },
};
Object.assign(BOSSES, {
  m_tower: { name: 'Осадная башня', desc: 'Лучники с башни стреляют по бойцам и оглушают их.', hp: 1800, sp: 19, arm: 4, ink: 100, sc: 1.05, hy: 50, veh: 1, gunner: 1 },
  m_wagon: { name: 'Телега наёмников', desc: 'Если её разбить, из неё выскакивают наёмники.', hp: 1500, sp: 24, arm: 3, ink: 100, sc: 1.05, hy: 30, veh: 1, spawnDeath: 6 },
  m_baron: { name: 'Чёрный барон', desc: 'Ускоряет и лечит своих, зовёт охрану.', hp: 1400, sp: 22, arm: 2, ink: 110, sc: 1.5, hy: 30, aura: 1 },
  m_treb: { name: 'Осадный требушет', desc: 'Обстреливает бойцов издалека.', hp: 2600, sp: 17, arm: 5, ink: 120, sc: 1.1, hy: 34, veh: 1, artillery: 1 },
  m_dragon: { name: 'Огненный дракон', desc: 'Летит прямо на замок и сжигает бойцов. Сбить могут только бойцы со значком ✈.', hp: 1700, sp: 24, arm: 2, ink: 130, sc: 1.6, hy: 24, air: 1, bomber: 1 },
  m_giant: { name: 'Болотный великан', desc: 'Огромный и сам залечивает раны.', hp: 3000, sp: 22, arm: 5, ink: 130, sc: 1.15, hy: 44, regen: 18 },
  m_turtle: { name: 'Осадная черепаха', desc: 'Огромная броня 9. Только пробивающее оружие!', hp: 5200, sp: 13, arm: 9, ink: 160, sc: 1.35, hy: 30, veh: 1, gunner: 1 },
  m_airship: { name: 'Летучий корабль', desc: 'Сбрасывает лазутчиков на дорогу. Цель для ✈.', hp: 4200, sp: 15, arm: 3, ink: 160, sc: 1, hy: 44, veh: 1, air: 1, dropper: 1 },
  m_firecart: { name: 'Огненная колесница', desc: 'Сжигает и оглушает всех бойцов у дороги.', hp: 5000, sp: 17, arm: 6, ink: 170, sc: 1.15, hy: 26, veh: 1, burner: 1 },
  m_king: { name: 'Тёмный король', desc: 'Великан в латах: бьёт тёмной магией и зовёт подкрепление.', hp: 11000, sp: 12, arm: 7, ink: 250, sc: 1.3, hy: 50, gunner: 1, summoner: 1 },
});
const MED_LEVELS = [
  null,
  { n: 1, name: 'Деревня у реки', img: 'med1', waves: 3, boss: 'm_tower', newE: null, newU: [],
    path: [[300, -40], [300, 80], [330, 200], [385, 330], [392, 450], [362, 560], [352, 660], [392, 760], [402, 860], [384, 960], [440, 1030], [535, 1040]], base: { x: 615, y: 1108, s: 1 } },
  { n: 2, name: 'Королевский лес', img: 'med2', waves: 3, boss: 'm_wagon', newE: 'moto', newU: [],
    path: [[-40, 120], [150, 118], [330, 128], [430, 170], [442, 300], [420, 420], [395, 520], [385, 620], [410, 730], [405, 860], [360, 950], [330, 1030]], base: { x: 320, y: 1108, s: 1 } },
  { n: 3, name: 'Монастырь', img: 'med3', hpm: .82, waves: 4, boss: 'm_baron', newE: 'shield', newU: ['grenadier', 'flamer'],
    path: [[-40, 110], [150, 108], [300, 135], [362, 240], [352, 380], [400, 470], [420, 560], [392, 660], [372, 760], [380, 870], [385, 960], [385, 1030]], base: { x: 390, y: 1108, s: 1 } },
  { n: 4, name: 'Турнирное поле', img: 'med4', weather: 'sand', waves: 4, boss: 'm_treb', newE: 'medic', newU: ['mortar', 'medic'],
    path: [[370, -40], [370, 100], [320, 240], [420, 390], [325, 540], [420, 690], [340, 840], [385, 960], [385, 1030]], base: { x: 390, y: 1108, s: 1 } },
  { n: 5, name: 'Каменный мост', img: 'med5', hpm: .82, weather: 'rain', waves: 4, boss: 'm_dragon', newE: 'sapper', newU: ['aa', 'bazooka'],
    path: [[-40, 170], [140, 170], [300, 210], [420, 290], [455, 400], [515, 520], [470, 580], [380, 612], [280, 640], [200, 685], [150, 775], [165, 880], [262, 960], [400, 1010], [530, 1035]], base: { x: 615, y: 1108, s: 1 } },
  { n: 6, name: 'Туманное болото', img: 'med6', hpm: .82, weather: 'fog', waves: 4, boss: 'm_giant', newE: 'armcar', newU: ['radio', 'miner'],
    path: [[770, 425], [640, 425], [520, 445], [440, 505], [400, 600], [330, 680], [270, 770], [270, 860], [320, 940], [390, 1000], [420, 1030]], base: { x: 430, y: 1108, s: 1 } },
  { n: 7, name: 'Горная крепость', img: 'med7', weather: 'storm', waves: 5, boss: 'm_turtle', newE: 'esniper', newU: ['hmg', 'officer'],
    path: [[575, 262], [510, 340], [450, 430], [390, 500], [340, 580], [340, 680], [410, 750], [480, 810], [470, 900], [420, 980], [415, 1030]], base: { x: 425, y: 1108, s: 1 } },
  { n: 8, name: 'Осаждённый город', img: 'med8', hpm: .82, weather: 'smog', waves: 5, boss: 'm_airship', newE: 'para', newU: ['atgun', 'supply'],
    path: [[290, -40], [290, 200], [300, 400], [370, 540], [400, 650], [380, 750], [420, 850], [470, 960], [535, 1035]], base: { x: 615, y: 1108, s: 1 } },
  { n: 9, name: 'Зимний замок', img: 'med9', hpm: .7, weather: 'blizzard', waves: 5, boss: 'm_firecart', newE: 'lighttank', newU: ['smg', 'howitzer'],
    path: [[330, -40], [340, 110], [390, 230], [420, 330], [410, 450], [350, 560], [260, 630], [240, 700], [330, 760], [460, 800], [500, 880], [470, 960], [425, 1030]], base: { x: 435, y: 1108, s: 1 } },
  { n: 10, name: 'Королевский замок', img: 'med10', hpm: .82, weather: 'night', waves: 5, boss: 'm_king', newE: 'elite', newU: ['elite', 'ourtank'], noBase: 1,
    path: [[400, 1330], [410, 1150], [430, 1000], [445, 880], [442, 780], [452, 660], [425, 540], [380, 430], [375, 330], [392, 262]], base: { x: 395, y: 262, s: 1 } },
];
const MED_TUTORIALS = {
  1: [{ t: 'Как играть', l: ['Выбери бойца внизу экрана.', 'Проведи пальцем по карте у дороги и отпусти — боец нарисуется фломастером.', 'Бойцы стреляют сами. Не пускай врагов к замку!'], fig: 'rifle' },
    { t: 'Чернила', l: ['Чернила — твои деньги. Их дают убитые враги.', 'Часть капель летит сама, а часть падает на карту — тапай по ним или проведи пальцем.', 'Капли испаряются через несколько секунд!'], fig: 'drop' },
    { t: 'Босс', l: ['В последней волне идёт босс.', 'Если босс доберётся до замка — сразу поражение.', 'Нажми на бойца, чтобы улучшить или стереть его.'], fig: 'boss:m_tower' }],
  3: [{ t: 'Отряд', l: ['Теперь бойцов больше пяти.', 'Перед боем выбери до 5 бойцов, которых возьмёшь в поход.', 'Новые бойцы: Метатель горшков и Греческий огонь.'], fig: 'grenadier' },
    { t: 'Укрепление замка', l: ['В магазине открылась прокачка базы:', 'стены (+здоровье), баллиста на стене и капканы у ворот.', 'Медали дают за победы и звёзды.'], fig: 'base' }],
  4: [{ t: 'Погода', l: ['С этого уровня меняется погода.', 'Пыльная буря приходит волнами и уменьшает дальность бойцов.', 'Значок погоды — в верхнем углу.'], fig: 'weather' },
    { t: 'Уровень III', l: ['Бойцов теперь можно улучшать до III уровня.', 'Уровень III — красные шевроны на флажке.'], fig: 'rifle3' }],
  5: [{ t: 'Воздух!', l: ['Драконы и летучие корабли летят по прямой, не по дороге.', 'Сбить их могут только бойцы со значком ✈.', 'Баллиста бьёт по летающим втрое сильнее.'], fig: 'boss:m_dragon' }],
  6: [{ t: 'Поддержка', l: ['Барабанщик ускоряет бойцов рядом, Знаменосец (позже) усиливает.', 'Ловушечник сам ставит капканы на дорогу.', 'Туман уменьшает дальность стрельбы.'], fig: 'radio' }],
  7: [{ t: 'Уровень IV', l: ['Теперь бойцов можно улучшать до IV уровня — с золотой звездой.', 'Горная гроза сдувает капли и бьёт молниями.'], fig: 'rifle4' }],
  8: [{ t: 'Засада', l: ['Лазутчики выскакивают из засады прямо посреди дороги.', 'Обозник кладёт капли чернил рядом с собой — собирай их сам.', 'Дым пожарищ уменьшает дальность.'], fig: 'supply' }],
  10: [{ t: 'Королевский замок', l: ['Враг штурмует замок снизу — защищай ворота наверху!', 'Ночь: вспышки выстрелов освещают поле.', 'Тёмный король — самый опасный враг эпохи.'], fig: 'boss:m_king' }],
};
const MED_WEATHER = {
  sand: { name: 'Пыльная буря', icon: '🌪', desc: 'Пыльная буря: дальность бойцов падает на 30%.' },
  storm: { name: 'Горная гроза', icon: '⛈', desc: 'Горная гроза: ветер сдувает капли чернил, дальность меньше. Бывают молнии!' },
  smog: { name: 'Дым пожарищ', icon: '🔥', desc: 'Дым пожарищ: дальность −25%. Капли чернил живут дольше.' },
};
const MED_SHOP = {
  fort: { name: 'Крепкие стены', desc: '+5 к здоровью базы' },
  bgun: { name: 'Оружие на базе', desc: 'База сама отстреливается' },
  bmine: { name: 'Ловушки у ворот', desc: 'Мины или капканы у ворот каждую волну' },
};

// ---------- переключение эпох ----------
function snapObj(src, fields) { const o = {}; for (const k in src) { o[k] = {}; for (const f of fields) o[k][f] = src[k][f] } return o }
const U_FIELDS = ['name', 'desc', 'snd', 'muz', 'proj', 'd', 'rt'], E_FIELDS = ['name', 'desc', 'veh'], W_FIELDS = ['name', 'icon', 'desc'];
const shopSnap = () => { const o = {}; SHOP.forEach(s => o[s.id] = { name: s.name, desc: s.desc }); return o };
const ERA_DATA = {
  ww2: { units: snapObj(UNITS, U_FIELDS), enemies: snapObj(ENEMIES, E_FIELDS), levels: LEVELS.slice(), tut: Object.assign({}, TUTORIALS), weather: snapObj(WEATHER, W_FIELDS), shop: shopSnap(),
    uf: Object.assign({}, UF), ef: Object.assign({}, EF), base: { fig: BASE_FIG, fill: BASE_FILL, gun: figBaseGun, meta: { flag: [588, 946], light: [672, 940], gun: [630, 1004] } } },
  med: { units: MED_UNITS, enemies: MED_ENEMIES, levels: MED_LEVELS, tut: MED_TUTORIALS, weather: MED_WEATHER, shop: MED_SHOP,
    uf: MUF, ef: MEF, base: { fig: CASTLE_FIG, fill: CASTLE_FILL, gun: figCastleGun, meta: { flag: [625, 894], light: null, gun: [682, 978] } } },
};
function setEra(e) {
  if (!ERA_DATA[e]) e = 'med'; ERA = e; const d = ERA_DATA[e];
  for (const k in UNITS) Object.assign(UNITS[k], ERA_DATA.ww2.units[k], d.units[k] || {});
  for (const k in ERA_DATA.ww2.enemies) Object.assign(ENEMIES[k], ERA_DATA.ww2.enemies[k], d.enemies[k] || {});
  LEVELS.length = 0; d.levels.forEach(l => LEVELS.push(l));
  for (const k in TUTORIALS) delete TUTORIALS[k]; Object.assign(TUTORIALS, d.tut);
  for (const k in ERA_DATA.ww2.weather) Object.assign(WEATHER[k], ERA_DATA.ww2.weather[k], d.weather[k] || {});
  SHOP.forEach(s => Object.assign(s, ERA_DATA.ww2.shop[s.id], d.shop[s.id] || {}));
  Object.assign(UF, ERA_DATA.ww2.uf, d.uf); Object.assign(EF, ERA_DATA.ww2.ef, d.ef);
  BASE_FIG = d.base.fig; BASE_FILL = d.base.fill; BASE_GUN = d.base.gun; BASE_META = d.base.meta;
  if (typeof FIGC !== 'undefined') for (const k in FIGC) delete FIGC[k];
}
// враги крепче в каждой следующей эпохе (магазин растёт вместе с эпохами)
const ERA_HPM = { med: .78, ww2: 1, now: 1.6, fut: 1.95 };
// первые уровни эпохи — плотнее (иначе слишком легко), поздние — мягче
const LV_HPM = [1, 1.15, 1.12, 1.1, 1.1, 1.05, .95, .95, .9, .6, .75];
// на «Огневом рубеже» и «Настоящей войне» первые уровни эпохи заметно плотнее
const EARLY = { easy: [1, 1, 1, 1, 1], mid: [1, 1.3, 1.3, 1.15, 1.1], war: [1, 1.6, 1.6, 1.25, 1.2] };
const BOSS_LV = [1, .85, .9, 1, 1, 1, 1, 1, 1, 1, 1];   // первые боссы эпохи чуть мягче   // 9-й уровень с новой техникой — самый резкий скачок
function eraHpm() { return ERA_HPM[ERA] || 1 }
// короткие подписи для карточек бойцов
const SHORT = { 'Метатель ножей': 'Ножи', 'Метатель горшков': 'Горшки', 'Многозарядный арбалет': 'Мн. арбалет', 'Мастер-лучник': 'Мастер-лук', 'Крупнокалиберный пулемёт': 'Тяж. пулемёт', 'Оператор дрона': 'Дрон', 'Миномётчик': 'Миномёт',
  'Лазерный стрелок': 'Лазер', 'Рельсотронщик': 'Рельсотрон', 'Импульсный стрелок': 'Импульс', 'Плазменный гранатомёт': 'Плазмаган', 'Гравиминомёт': 'Гравимин', 'Ремонтный дрон': 'Ремдрон', 'Зенитный лазер': 'Зен. лазер',
  'Ракетный робот': 'Ракетобот', 'Тактический ИИ': 'ИИ', 'Минный дрон': 'Миндрон', 'Андроид-командир': 'Командир', 'Ионная пушка': 'Ионка', 'Дрон-снабженец': 'Снабдрон', 'Орбитальная пушка': 'Орбиталка', 'Киберснайпер': 'Киберснайп.',
  'Repeating Crossbow': 'Rep. Crossbow', 'Heavy Machine Gun': 'Heavy MG', 'Drone Operator': 'Drone Op.', 'Self-propelled Gun': 'SP Gun', 'Plasma Grenadier': 'Plasma Gren.', 'Android Commander': 'Commander', 'Standard Bearer': 'Banner' };
function shortName(u) { const n = Tx(u.name); return SHORT[n] || n }
