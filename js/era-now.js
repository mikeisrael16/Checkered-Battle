"use strict";
// ======================================================
//  Эпоха 3: НАШЕ ВРЕМЯ. Механики общие, меняются фигуры, звуки, карты, база.
// ======================================================
function nHat(f, x, y, type, c) {
  switch (type) {
    case 'mh': f.add(arc(x, y - 2, 8, P, 2 * P, 8), c, 3).add(ln(x - 8, y - 2, x + 8, y - 2), c, 2.2).add(rc(x + 1, y - 13, x + 5, y - 9), c, 1.8); break;
    case 'mhn': f.add(arc(x, y - 2, 8, P, 2 * P, 8), c, 3).add(ln(x - 8, y - 2, x + 8, y - 2), c, 2.2).add(rc(x + 1, y - 13, x + 5, y - 9), c, 1.8).add(ln(x + 2, y, x + 9, y), c, 2.8); break;
    case 'beanie': f.add(arc(x, y - 1, 7.5, P, 2 * P, 8), c, 3).add(ln(x - 8, y - 2, x + 8, y - 2), c, 3.2); break;
    case 'cap': f.add([[x - 7, y - 4], [x - 5, y - 8], [x + 5, y - 8], [x + 7, y - 4], [x + 12, y - 3]], c, 2.6); break;
    case 'boonie': f.add([[x - 10, y - 2], [x - 7, y - 8], [x, y - 11], [x + 8, y - 8], [x + 10, y - 2]], c, 2.8); break;
    case 'beret': f.add([[x - 7, y - 4], [x - 6, y - 9], [x + 4, y - 10], [x + 9, y - 6], [x + 7, y - 4]], c, 3); break;
    case 'medic': f.add(arc(x, y - 2, 8, P, 2 * P, 8), c, 3).add(ln(x - 8, y - 2, x + 8, y - 2), c, 2.2).add(ln(x - 2.5, y - 6, x + 2.5, y - 6), RED, 2).add(ln(x, y - 8.5, x, y - 3.5), RED, 2); break;
  }
}
function nVest(f, x, pose, c, hc) {
  const p = pose === 'kneel' ? [[x - 4, -29], [x + 5, -29], [x + 3, -19], [x - 6, -19]] : pose === 'crouch' ? [[x - 4, -23], [x + 4, -23], [x + 1, -13], [x - 7, -13]] : [[x - 5, -32], [x + 5, -32], [x + 5, -22], [x - 5, -22]];
  f.add(p.concat([p[0]]), c, 2.6); const xs = p.map(q => q[0]), ys = p.map(q => q[1]); f.hat(hatch(Math.min(...xs) + 1, Math.min(...ys) + 1, Math.max(...xs) - 1, Math.max(...ys) - 1, 3), hc || c, 1.2)
}
function nBody(f, x, pose, hd, vest) { body(f, x, pose, 'none'); const hy = pose === 'kneel' ? -37 : pose === 'crouch' ? -29 : -40; nHat(f, pose === 'kneel' ? x + 1 : x, hy, hd, K); if (vest !== false) nVest(f, x, pose, K) }
function nEHead(f, type, x, y) { f.add(circ(x, y, 6), EN); nHat(f, x, y, type, EN) }
function wheelsN(f, xs, y, r, col, ph) { for (const x of xs) wheel(f, x, y, r, col, ph) }

const NUF = {
  rifle(lv) { const f = F(); nBody(f, 0, 'stand', 'mhn'); f.add([[0, -31], [8, -27], [14, -29]], K).add(ln(-6, -24, 24, -29), K, 3.2).add(ln(9, -27, 10, -20), K, 2.6).add([[-6, -24], [-11, -21], [-10, -27]], K, 2.4).add(rc(4, -34, 11, -30), K, 2).add(ln(24, -29, 28, -29.6), GREY, 2); return lvExtras(f, lv, -24) },
  sniper(lv) { const f = F(); nBody(f, 0, 'kneel', 'boonie'); f.add([[0, -27], [9, -25], [15, -27]], K).add(ln(-10, -23, 44, -31), K, 3).add(ln(-11, -22, -3, -24), K, 5).add(rc(8, -37, 22, -32), K, 2.4).add(ln(36, -30, 33, -20), K, 1.8).add(ln(36, -30, 40, -20), K, 1.8); return lvExtras(f, lv, -26) },
  mg(lv) { const f = F(); nBody(f, -16, 'crouch', 'mh'); f.add([[-16, -20], [-3, -19]], K).add(rc(0, -24, 18, -17), K, 3).add(ln(18, -20, 40, -21), K, 3).add(ln(30, -20, 26, -5), K, 2.2).add(ln(30, -20, 35, -5), K, 2.2).add(rc(-2, -15, 9, -8), K, 2.4).add([[4, -17], [6, -13]], K, 1.6); return lvExtras(f, lv, -38) },
  grenadier(lv) { const f = F(); nBody(f, 0, 'stand', 'mh'); f.add([[0, -31], [8, -28], [14, -30]], K).add(ln(-6, -24, 22, -31), K, 4.2).add(circ(6, -22, 5, 10), K, 2.4).add(rc(20, -34, 25, -28), K, 2.2); return lvExtras(f, lv, -24) },
  flamer(lv) { const f = F(); nBody(f, 0, 'stand', 'mh'); f.add(rc(-15, -34, -10, -17), K, 2.4).add(rc(-10, -34, -5, -17), K, 2.4).add([[0, -30], [8, -25]], K).add([[-6, -22], [4, -24], [26, -27]], K, 3.2).add(ln(26, -27, 30, -27), RED, 4); return lvExtras(f, lv, -26) },
  mortar(lv) { const f = F(); nBody(f, -16, 'crouch', 'mh'); f.add([[-16, -20], [-2, -16]], K).add(ln(4, -3, 18, -34), K, 5).add(ell(4, -2, 9, 3, 10), K, 2.6).add(ln(13, -18, 21, -3), K, 2.2).add(rc(18, -36, 22, -31), K, 2); return lvExtras(f, lv, -36) },
  medic(lv) { const f = F(); nBody(f, 0, 'stand', 'medic'); f.add([[0, -31], [8, -26], [12, -20]], K).add(rc(9, -24, 21, -14), K, 2.6).add(ln(13, -19, 17, -19), RED, 2.2).add(ln(15, -21.5, 15, -16.5), RED, 2.2).add(rc(-14, -34, -6, -20), K, 2.4).add(ln(-12, -27, -8, -27), RED, 2); return lvExtras(f, lv, -24) },
  aa(lv) { const f = F(); nBody(f, 0, 'kneel', 'mh'); f.add([[0, -27], [8, -34]], K).add(ln(-14, -24, 26, -48), K, 5.5).add(rc(4, -42, 10, -36), K, 2).add(ln(20, -50, 22, -56), K, 1.6).add(rc(-18, -23, -12, -19), K, 2); return lvExtras(f, lv, -28) },
  bazooka(lv) { const f = F(); nBody(f, 0, 'kneel', 'mh'); f.add(ln(-14, -30, 20, -35), K, 4.5).add([[20, -39], [31, -35], [20, -31], [20, -39]], K, 2.6).add([[0, -27], [9, -30]], K).add(ln(4, -33, 4, -26), K, 2.2); return lvExtras(f, lv, -28) },
  radio(lv) { const f = F(); nBody(f, 0, 'stand', 'cap'); f.add([[0, -31], [8, -30]], K).add(rc(6, -32, 15, -26), K, 2.4).add(ln(13, -32, 15, -40), K, 1.4)
    .add(rc(10, -66, 22, -61), K, 2.4).add(ln(4, -66, 28, -61), K, 1.8).add(ln(4, -61, 28, -66), K, 1.8).add(ell(4, -68, 6, 1.4, 8), K, 1.6).add(ell(28, -68, 6, 1.4, 8), K, 1.6).add(circ(16, -59, 1.5, 6), RED, 2); return lvExtras(f, lv, -26) },
  miner(lv) { const f = F(); nBody(f, 0, 'kneel', 'mh'); f.add([[0, -27], [10, -20], [14, -10]], K).add(ell(16, -5, 8, 3, 10), K, 2.6).add(rc(13, -10, 19, -8), K, 1.8).add(ln(-12, -2, -2, -32), K, 2.2).add(ell(-13, -2, 5, 2, 8), K, 2); return lvExtras(f, lv, -26) },
  hmg(lv) { const f = F(); nBody(f, -20, 'crouch', 'mh'); f.add([[-20, -20], [-4, -20]], K).add(rc(-2, -24, 22, -15), K, 3).hat(hatch(-2, -24, 22, -15, 4), K, 1.2).add(ln(22, -20, 48, -20), K, 3.4).add(rc(46, -22, 52, -18), K, 2.2)
    .add(ln(10, -15, 2, 0), K, 2.4).add(ln(10, -15, 20, 0), K, 2.4).add(rc(-6, -12, 6, -4), K, 2.4); return lvExtras(f, lv, -42) },
  officer(lv) { const f = F(); nBody(f, 0, 'stand', 'beret'); f.add([[0, -31], [8, -35], [10, -38]], K).add(rc(8, -42, 17, -36), K, 2.4).add([[0, -31], [-4, -22]], K).add(ln(-4, -20, -6, -14), K, 2.6).add(circ(-2, -27, 1.6, 6), GOLD, 2); return lvExtras(f, lv, -24) },
  atgun(lv) { const f = F(); nBody(f, -28, 'crouch', 'mh'); f.add([[-28, -20], [-8, -26]], K).add(ln(-4, -24, 40, -31), K, 6).add(rc(2, -38, 14, -30), K, 2.4).add(ln(14, -27, 6, 0), K, 2.4).add(ln(14, -27, 24, 0), K, 2.4).add(rc(40, -34, 44, -28), K, 2); return lvExtras(f, lv, -44) },
  supply(lv) { const f = F(); nBody(f, 0, 'stand', 'cap'); f.add([[0, -31], [8, -26], [10, -20]], K).add(rc(10, -16, 30, 0), K, 2.6).add(ln(10, -8, 30, -8), K, 1.4).add(rc(13, -30, 27, -16), K, 2.6).add([[20, -27], [17, -21], [20, -18], [23, -21], [20, -27]], INK, 2.2); return lvExtras(f, lv, -22) },
  smg(lv) { const f = F(); nBody(f, 0, 'stand', 'mhn'); f.add([[0, -31], [8, -27], [12, -28]], K).add(ln(-2, -26, 16, -28), K, 3.2).add(ln(16, -28, 24, -28.8), K, 4).add(ln(6, -27, 6, -21), K, 2.4).add(rc(4, -32, 9, -29), K, 1.8); return lvExtras(f, lv, -24) },
  howitzer(lv) { const f = F(); f.add([[-46, -10], [-42, -30], [30, -30], [44, -14], [44, -10], [-46, -10]], K, 3.4).hat(hatch(-40, -28, 38, -12, 7), '#555', 1.6).add(ell(-1, -5, 46, 7, 16), K, 2.6);
    for (let i = 0; i < 6; i++) f.add(circ(-36 + i * 14.4, -5, 4.5, 8), K, 2); f.add([[-34, -30], [-30, -48], [8, -48], [12, -30]], K, 3).hat(hatch(-30, -46, 8, -32, 6), '#555', 1.4).add(ln(6, -42, 52, -64), K, 5).add(rc(50, -68, 56, -60), K, 2.2).add(ln(-24, -48, -28, -60), K, 1.6); return lvExtras(f, lv, -58) },
  elite(lv) { const f = F(); nBody(f, 0, 'kneel', 'mhn'); f.add([[0, -27], [9, -25], [15, -27]], K).add(ln(-10, -23, 52, -31), K, 3.6).add(rc(50, -34, 57, -28), K, 2.2).add(ln(-11, -22, -3, -24), K, 5.5).add(rc(8, -38, 24, -32), K, 2.4).add(ln(42, -30, 38, -20), K, 2).add(ln(42, -30, 46, -20), K, 2); return lvExtras(f, lv, -26) },
  ourtank(lv) { const f = vehTank(0, K, '#555', { L: 50, gun: 46, turret: 1, ant: 1 }); f.add(rc(-12, -56, -2, -50), K, 2).add(ln(-7, -56, 6, -60), K, 2.4); return lvExtras(f, lv, -60) },
};
const NEF = {
  inf(ph) { const f = F(); legs(f, ph, .55, -16, 15); eTorso(f); nEHead(f, 'mh', 0, -39); f.add([[0, -30], [8, -27]], EN).add(ln(-6, -25, 20, -30), EN, 3).add(ln(7, -28, 8, -21), EN, 2.4); return f },
  run(ph) { const f = F(); legs(f, ph, .8, -16, 15); eTorso(f); nEHead(f, 'cap', 0, -39); f.add([[0, -30], [9, -27]], EN).add(ln(-2, -26, 16, -28), EN, 3).add(ln(7, -27, 7, -21), EN, 2.2); return lean(f, .35) },
  hev(ph) { const f = F(); legs(f, ph, .35, -17, 16); f.add(rc(-14, -36, -8, -17), EN, 2.6).add(rc(-8, -36, -2, -17), EN, 2.6).hat(hatch(-14, -36, -2, -17, 3), ENL, 1.4).add(rc(-1, -35, 8, -16), EN, 3.4); eHead(f, 'mask', 2, -41);
    f.add([[2, -30], [10, -26]], EN).add([[-6, -24], [4, -24], [24, -27]], EN, 3.2).add(ln(24, -27, 27, -27), K, 4); return f },
  moto(ph) { const f = F(); f.add([[-28, -10], [-22, -22], [18, -22], [28, -10], [-28, -10]], EN, 3).hat(hatch(-24, -20, 24, -12, 6), ENL, 1.4).add([[-14, -22], [-8, -38], [10, -38], [14, -22]], EN, 2.4).add(circ(-1, -30, 5, 10), EN, 2.4).add(ln(2, -40, 22, -42), EN, 2.6); wheelsN(f, [-18, 18], -8, 9, EN, ph); return f },
  shield(ph) { const f = F(); legs(f, ph, .4, -16, 15); eTorso(f); nEHead(f, 'mh', 0, -39); f.add(rc(7, -48, 17, -6), EN, 3.4).hat(hatch(8, -46, 16, -8, 3), ENL, 1.6).add(rc(9, -44, 15, -40), EN, 1.8).add([[0, -30], [8, -26]], EN); return f },
  medic(ph) { const f = F(); legs(f, ph, .55, -16, 15); eTorso(f); nEHead(f, 'medic', 0, -39); f.add([[0, -30], [8, -24]], EN).add(rc(6, -26, 16, -17), EN, 2.4).add(ln(9, -21.5, 13, -21.5), RED, 2).add(ln(11, -24, 11, -19), RED, 2); return f },
  sapper(ph) { const f = F(); legs(f, ph, .6, -16, 15); eTorso(f); nEHead(f, 'beanie', 0, -39); f.add(rc(-13, -32, -5, -18), EN, 2.4).add([[0, -30], [6, -38], [10, -44]], EN).add(circ(11, -47, 3.5, 8), EN, 2.6).add(ln(11, -51, 13, -53), EN, 1.6); return f },
  armcar(ph) { const f = F(); f.add([[-42, -10], [-38, -30], [30, -32], [44, -18], [44, -10], [-42, -10]], EN, 3.4).hat(hatch(-36, -28, 38, -12, 7), ENL, 1.6).add(rc(-8, -40, 10, -32), EN, 3).add(ln(10, -37, 32, -37), EN, 3); wheelsN(f, [-30, -11, 10, 30], -6, 6.5, EN, ph); return f },
  esniper(ph) { const f = F(); legs(f, ph, .45, -16, 15); eTorso(f); nEHead(f, 'boonie', 0, -39); f.add([[0, -30], [8, -28]], EN).add(ln(-12, -24, 36, -30), EN, 3).add(rc(6, -34, 18, -30), EN, 2); return f },
  para(ph) { const f = F(); legs(f, ph, .6, -16, 15); eTorso(f); nEHead(f, 'mh', 0, -39); f.add(rc(-13, -33, -5, -19), EN, 2.4).add([[0, -30], [9, -27]], EN).add(ln(-2, -26, 18, -28), EN, 3); return f },
  lighttank(ph) { const f = vehTank(ph, EN, ENL, { L: 40, gun: 30, turret: 1, ant: 1 }); return f },
  elite(ph) { const f = F(); legs(f, ph, .7, -16, 15); eTorso(f, 6); f.add(rc(-6, -33, 6, -20), EN, 3.4); nEHead(f, 'mhn', 0, -39); f.add([[0, -30], [9, -27]], EN).add(ln(-4, -25, 22, -29), EN, 3.4).add(ln(9, -28, 10, -21), EN, 2.4); return lean(f, .2) },
  // --- боссы ---
  n_jeep(ph) { const f = F(); f.add([[-38, -10], [-36, -26], [-10, -28], [-2, -40], [20, -40], [32, -26], [40, -22], [40, -10], [-38, -10]], EN, 3.4).hat(hatch(-34, -26, 36, -12, 7), ENL, 1.6).add(ln(0, -38, 18, -38), ENL, 1.6)
    .add(rc(-12, -50, 0, -42), EN, 2.6).add(ln(0, -47, 34, -49), EN, 3.2); nEHead(f, 'mh', -14, -52); wheelsN(f, [-22, 24], -8, 10, EN, ph); return f },
  n_truck(ph) { const f = F(); f.add(rc(-54, -48, 20, -12), EN, 3.4).hat(hatch(-52, -46, 18, -14, 8), ENL, 1.4).add([[20, -12], [20, -40], [40, -40], [50, -26], [50, -12], [20, -12]], EN, 3.4).add(rc(26, -36, 38, -28), EN, 2);
    for (const x of [-42, -26, -10]) nEHead(f, 'mh', x, -54); wheelsN(f, [-40, -16, 36], -8, 9, EN, ph); return f },
  n_cmdr(ph) { const f = F(); legs(f, ph, .4, -18, 17); f.add([[-8, -42], [8, -42], [11, -14], [-11, -14], [-8, -42]], EN, 3.4).hat(hatch(-8, -40, 8, -16, 3), ENL, 1.6); nEHead(f, 'beret', 0, -49);
    f.add([[0, -38], [12, -44], [22, -50]], EN).add(rc(-16, -40, -8, -24), EN, 2.4).add(ln(-12, -40, -16, -62), EN, 1.6).add(ln(-6, -32, 20, -36), EN, 3).add(circ(-3, -33, 2, 6), GOLD, 2).add(circ(3, -33, 2, 6), GOLD, 2).add(ln(4, -47, 10, -46), RED, 2); return f },
  n_mlrs(ph) { const f = F(); f.add(rc(-48, -22, 30, -10), EN, 3.2).add([[30, -10], [30, -38], [46, -38], [54, -24], [54, -10], [30, -10]], EN, 3.4).add(rc(34, -34, 44, -26), EN, 2).add([[-44, -28], [12, -58], [20, -46], [-36, -18], [-44, -28]], EN, 3.2).hat(hatch(-38, -40, 14, -24, 5), ENL, 1.4);
    for (let i = 0; i < 3; i++) f.add(circ(14 + i * 2, -55 + i * 5, 2.6, 6), EN, 1.8); wheelsN(f, [-36, -14, 42], -7, 8, EN, ph); return f },
  n_heli(ph) { const f = F(), a = Math.cos(ph * 20); f.add(ell(8, -30, 30, 11, 16), EN, 3.4).hat(hatch(-18, -38, 34, -22, 6), ENL, 1.4).add([[24, -38], [40, -30], [32, -22]], EN, 2.6).add(ln(-20, -32, -72, -38), EN, 4).add(circ(-74, -40, 8, 12), ENL, 1.6)
    .add(ln(-74 - 7 * a, -40, -74 + 7 * a, -40), EN, 2).add(ln(8, -41, 8, -47), EN, 2.6).add(ln(8 - 62 * a, -48, 8 + 62 * a, -48), EN, 2.8).add(ln(-6, -24, 22, -24), EN, 2.6).add(rc(-4, -26, 6, -20), EN, 2).add(rc(12, -26, 22, -20), EN, 2)
    .add(ln(-14, -12, 30, -12), EN, 2.4).add(ln(-6, -19, -8, -12), EN, 1.8).add(ln(22, -19, 24, -12), EN, 1.8); return f },
  n_dozer(ph) { const f = F(); f.add([[38, -36], [50, -30], [50, -2], [38, -6], [38, -36]], EN, 3.6).add(ln(30, -20, 38, -20), EN, 3).add(rc(-38, -34, 32, -12), EN, 3.4).hat(hatch(-36, -32, 30, -14, 7), ENL, 1.6).add(rc(-26, -56, 6, -34), EN, 3);
    for (let x = -22; x < 6; x += 6) f.add(ln(x, -54, x, -40), ENL, 1.6); f.add(ln(-32, -34, -32, -50), EN, 2.4).add(ell(-2, -6, 40, 7, 16), EN, 2.6); for (let i = 0; i < 6; i++) f.add(circ(-34 + i * 13, -6, 4.5, 8), EN, 2); return f },
  n_mbt(ph) { const f = vehTank(ph, EN, ENL, { L: 58, gun: 56, turret: 1, big: 1, ant: 1 }); f.add(rc(-14, -60, -2, -54), EN, 2.2); return f },
  n_chopper(ph) { const f = F(), a = Math.cos(ph * 16), b = Math.cos(ph * 16 + 1); f.add([[-62, -40], [48, -42], [62, -28], [56, -14], [-56, -14], [-66, -26], [-62, -40]], EN, 3.6).hat(hatch(-56, -38, 54, -16, 8), ENL, 1.4);
    for (let x = -40; x < 40; x += 14) f.add(rc(x, -34, x + 8, -28), EN, 1.8); f.add(ln(-50, -42, -50, -50), EN, 2.6).add(ln(42, -42, 42, -52), EN, 2.6).add(ln(-50 - 50 * a, -51, -50 + 50 * a, -51), EN, 2.6).add(ln(42 - 50 * b, -53, 42 + 50 * b, -53), EN, 2.6)
    .add(ln(-40, -6, -36, -14), EN, 2).add(ln(40, -6, 36, -14), EN, 2); return f },
  n_tos(ph) { const f = vehTank(ph, EN, ENL, { L: 50 }); f.add([[-40, -26], [-34, -60], [24, -46], [20, -26]], EN, 3.4).hat(hatch(-36, -54, 20, -30, 5), ENL, 1.4); for (let i = 0; i < 4; i++) f.add(circ(-30 + i * 14, -56 + i * 3.4, 3, 6), EN, 1.8); f.add(rc(28, -38, 46, -26), EN, 2.6); return f },
  n_super(ph) { const f = vehTank(ph, EN, ENL, { L: 66, gun: 60, turret: 1, big: 1, ant: 1 }); f.add(rc(-56, -52, -34, -32), EN, 3).hat(hatch(-55, -51, -35, -33, 4), ENL, 1.2).add(rc(30, -48, 50, -32), EN, 3).add(ln(50, -42, 72, -44), EN, 3); for (let i = 0; i < 3; i++) f.add(circ(-50 + i * 7, -42, 2.4, 6), EN, 1.6); return f },
};
// ---------- база: передовой опорный пункт ----------
function figFob() {
  const f = F();
  for (let i = 0; i < 4; i++) f.add(rc(546 + i * 19, 1060, 563 + i * 19, 1108), K, 2.8).hat(hatch(547 + i * 19, 1062, 562 + i * 19, 1106, 5), K, 1);
  for (let i = 0; i < 3; i++) f.add(rc(650 + i * 19, 1060, 667 + i * 19, 1108), K, 2.8).hat(hatch(651 + i * 19, 1062, 666 + i * 19, 1106, 5), K, 1);
  f.add(rc(570, 990, 680, 1060), K, 3.4).add(ln(570, 1004, 680, 1004), K, 2).add(rc(586, 1016, 606, 1034), K, 2.6).add(rc(640, 1016, 660, 1034), K, 2.6).add(rc(614, 1030, 634, 1060), K, 2.8);
  for (let x = 576; x < 680; x += 8) f.add(ln(x, 1006, x, 1058), K, .9);
  f.add(ln(668, 990, 668, 930), K, 2.2).add(ln(668, 950, 680, 944), K, 1.6).add(ell(596, 984, 12, 5, 12), K, 2.4).add(ln(596, 984, 604, 972), K, 1.8).add(ln(592, 990, 592, 908), K, 2.4)
    .add([[546, 1060], [556, 1052], [566, 1060], [576, 1052], [586, 1060], [596, 1052], [606, 1060]], K, 1.4);
  return f
}
const FOB_FIG = figFob(); FOB_FIG.L = figLen(FOB_FIG);
const FOB_FILL = [[544, 1108], [544, 1056], [570, 1056], [570, 988], [682, 988], [682, 1056], [708, 1056], [708, 1108]];
function figRws(lv) { const f = F(); f.add(rc(-10, -8, 10, 0), K, 2.6).add(rc(-6, -18, 10, -8), K, 2.6).hat(hatch(-5, -17, 9, -9, 3), K, 1).add(ln(10, -14, 32, -15), K, 3).add(rc(-4, -24, 4, -18), K, 2); if (lv > 1) f.add(ln(10, -10, 26, -10), K, 3.4); if (lv > 3) f.add(rc(-14, -16, -8, -6), K, 2.2); if (lv > 5) f.add(ln(-2, -24, -6, -36), K, 1.6); return f }

const NOW_UNITS = {
  rifle: { name: 'Стрелок', desc: 'Автомат с прицелом. Бьёт и по вертолётам.', snd: 'ar', muz: [28, -30] },
  sniper: { name: 'Снайпер', desc: 'Бьёт далеко, бронебойный патрон пробивает броню.', snd: 'sniper', muz: [46, -31] },
  mg: { name: 'Пулемётчик', desc: 'Ручной пулемёт: очень быстрая стрельба вблизи.', snd: 'mg', muz: [42, -21] },
  grenadier: { name: 'Гранатомётчик', desc: 'Автоматический гранатомёт: взрывы по группе.', snd: 'thump', muz: [25, -32] },
  flamer: { name: 'Огнемётчик', desc: 'Поджигает всех рядом. Враги горят.', snd: 'flame', muz: [30, -27] },
  mortar: { name: 'Миномётчик', desc: 'Очень далеко, взрыв по площади. Не бьёт вплотную.', snd: 'mortar', muz: [20, -36] },
  medic: { name: 'Медик', desc: 'Лечит базу и снимает оглушение с бойцов рядом.', snd: 'heal' },
  aa: { name: 'ПЗРК', desc: 'Ракета с наведением: ×3 урон по воздуху.', snd: 'atgm', muz: [28, -49] },
  bazooka: { name: 'РПГ', desc: 'Ракета ×2 по технике, пробивает броню.', snd: 'rocket', muz: [31, -35] },
  radio: { name: 'Оператор дрона', desc: 'Дрон-разведчик: бойцы рядом стреляют на 30% быстрее.', snd: 'click' },
  miner: { name: 'Сапёр', desc: 'Ставит мины на дорогу рядом.', snd: 'click' },
  hmg: { name: 'Крупнокалиберный пулемёт', desc: 'Мощный пулемёт на станке. Бьёт и по воздуху.', snd: 'hmg', muz: [52, -20] },
  officer: { name: 'Командир', desc: 'Бойцы рядом бьют на 35% сильнее.', snd: 'click' },
  atgun: { name: 'ПТУР', desc: 'Управляемая ракета: огромный урон по технике, пробивает броню.', snd: 'atgm', muz: [44, -31] },
  supply: { name: 'Снабженец', desc: 'Кладёт рядом капли чернил: +6 каждые 7 секунд. Собирай их!', snd: 'drop' },
  smg: { name: 'Спецназовец', desc: 'Дёшево и быстро. Стреляет и по воздуху.', snd: 'smg', muz: [25, -29] },
  howitzer: { name: 'САУ', desc: 'Самоходная пушка: бьёт по всей карте, но медленно.', snd: 'cannon', muz: [54, -64] },
  elite: { name: 'Снайпер .50', desc: 'Крупный калибр пробивает двух врагов насквозь.', snd: 'sniper', muz: [57, -31] },
  ourtank: { name: 'Танк', desc: 'Современный танк: взрыв по площади, пробивает броню.', snd: 'cannon', muz: [70, -35] },
};
const NOW_ENEMIES = {
  inf: { name: 'Боевик', desc: 'Обычный вражеский солдат с автоматом.' },
  run: { name: 'Разведчик', desc: 'Быстрый, но слабый.' },
  hev: { name: 'Огнемётчик', desc: 'Крепкий, поджигает и оглушает бойцов рядом.' },
  moto: { name: 'Багги', desc: 'Очень быстрая машина. Проносится мимо обороны.' },
  shield: { name: 'Штурмовик со щитом', desc: 'Бронещит: броня 7. Нужны снайперы и взрывы.' },
  medic: { name: 'Медик врага', desc: 'Лечит врагов рядом с собой.' },
  sapper: { name: 'Подрывник', desc: 'Бросает гранаты в бойцов у дороги — оглушает.' },
  armcar: { name: 'БТР', desc: 'Бронетранспортёр с бронёй 5. Бейте РПГ.' },
  esniper: { name: 'Вражеский снайпер', desc: 'Издалека оглушает ваших бойцов.' },
  para: { name: 'Десантник', desc: 'Прыгает с парашютом прямо на дорогу.' },
  lighttank: { name: 'БМП', desc: 'Броня 6, пушка стреляет по бойцам.' },
  elite: { name: 'Спецназ', desc: 'Быстрый и в тяжёлой броне.' },
};
Object.assign(BOSSES, {
  n_jeep: { name: 'Боевой джип', desc: 'Пулемётчик на крыше стреляет по бойцам и оглушает их.', hp: 1800, sp: 22, arm: 2, ink: 100, sc: 1.2, hy: 26, veh: 1, gunner: 1 },
  n_truck: { name: 'Бронегрузовик', desc: 'Если его подбить, из кузова выпрыгивают бойцы.', hp: 1500, sp: 24, arm: 2, ink: 100, sc: 1.05, hy: 28, veh: 1, spawnDeath: 6 },
  n_cmdr: { name: 'Полевой командир', desc: 'Ускоряет и лечит своих, зовёт охрану.', hp: 1400, sp: 22, arm: 2, ink: 110, sc: 1.5, hy: 30, aura: 1 },
  n_mlrs: { name: 'Ракетная установка', desc: 'Обстреливает бойцов ракетами издалека.', hp: 2600, sp: 17, arm: 5, ink: 120, sc: 1.1, hy: 28, veh: 1, artillery: 1 },
  n_heli: { name: 'Ударный вертолёт', desc: 'Летит прямо на базу и бьёт ракетами по бойцам. Сбить могут только бойцы со значком ✈.', hp: 1700, sp: 24, arm: 2, ink: 130, sc: 1.1, hy: 26, veh: 1, air: 1, bomber: 1 },
  n_dozer: { name: 'Бронебульдозер', desc: 'Тяжёлая инженерная машина. Сама чинится.', hp: 3000, sp: 22, arm: 5, ink: 130, sc: 1.15, hy: 28, veh: 1, regen: 18 },
  n_mbt: { name: 'Основной танк', desc: 'Огромная броня 9. Только пробивающее оружие!', hp: 5200, sp: 13, arm: 9, ink: 160, sc: 1.3, hy: 30, veh: 1, gunner: 1 },
  n_chopper: { name: 'Транспортный вертолёт', desc: 'Высаживает десант на дорогу. Цель для ✈.', hp: 4200, sp: 15, arm: 3, ink: 160, sc: 1, hy: 30, veh: 1, air: 1, dropper: 1 },
  n_tos: { name: 'Термобарическая установка', desc: 'Сжигает и оглушает всех бойцов у дороги.', hp: 5000, sp: 17, arm: 6, ink: 170, sc: 1.15, hy: 30, veh: 1, burner: 1 },
  n_super: { name: 'Мобильная крепость', desc: 'Гигантская машина: стреляет и вызывает подкрепление.', hp: 11000, sp: 12, arm: 7, ink: 250, sc: 1.45, hy: 34, veh: 1, gunner: 1, summoner: 1 },
});
const NOW_LEVELS = [
  null,
  { n: 1, name: 'Пригород', img: 'now1', waves: 3, boss: 'n_jeep', newE: null, newU: [],
    path: [[450, -40], [450, 140], [440, 260], [400, 450], [345, 640], [310, 800], [318, 950], [335, 1030]], base: { x: 345, y: 1108, s: 1 } },
  { n: 2, name: 'Трасса', img: 'now2', waves: 3, boss: 'n_truck', newE: 'moto', newU: [],
    path: [[380, -40], [380, 120], [320, 260], [400, 420], [330, 600], [362, 760], [330, 900], [372, 1000], [378, 1030]], base: { x: 385, y: 1108, s: 1 } },
  { n: 3, name: 'Морской порт', img: 'now3', hpm: .85, waves: 4, boss: 'n_cmdr', newE: 'shield', newU: ['grenadier', 'flamer'],
    path: [[500, -40], [495, 120], [470, 260], [380, 420], [332, 600], [345, 740], [385, 880], [390, 1030]], base: { x: 395, y: 1108, s: 1 } },
  { n: 4, name: 'Блокпост в пустыне', img: 'now4', weather: 'sand', waves: 4, boss: 'n_mlrs', newE: 'medic', newU: ['mortar', 'medic'],
    path: [[400, -40], [400, 140], [450, 300], [360, 460], [440, 620], [360, 780], [400, 920], [400, 1030]], base: { x: 405, y: 1108, s: 1 } },
  { n: 5, name: 'Городской парк', img: 'now5', weather: 'rain', waves: 4, boss: 'n_heli', newE: 'sapper', newU: ['aa', 'bazooka'],
    path: [[372, -40], [370, 120], [345, 350], [385, 600], [352, 850], [365, 1030]], base: { x: 370, y: 1108, s: 1 } },
  { n: 6, name: 'Промзона', img: 'now6', weather: 'fog', waves: 4, boss: 'n_dozer', newE: 'armcar', newU: ['radio', 'miner'],
    path: [[420, -40], [430, 150], [385, 300], [378, 420], [372, 560], [405, 720], [380, 880], [345, 980], [338, 1030]], base: { x: 345, y: 1108, s: 1 } },
  { n: 7, name: 'Радарная станция', img: 'now7', weather: 'blizzard', waves: 5, boss: 'n_mbt', newE: 'esniper', newU: ['hmg', 'officer'],
    path: [[360, -40], [352, 150], [375, 350], [382, 600], [360, 800], [400, 950], [402, 1030]], base: { x: 405, y: 1108, s: 1 } },
  { n: 8, name: 'Разрушенный город', img: 'now8', weather: 'smog', waves: 5, boss: 'n_chopper', newE: 'para', newU: ['atgun', 'supply'],
    path: [[352, -40], [350, 200], [322, 420], [380, 600], [332, 800], [362, 950], [362, 1030]], base: { x: 365, y: 1108, s: 1 } },
  { n: 9, name: 'Аэродром', img: 'now9', hpm: .9, weather: 'storm', waves: 5, boss: 'n_tos', newE: 'lighttank', newU: ['smg', 'howitzer'],
    path: [[400, -40], [392, 130], [320, 280], [450, 440], [330, 600], [440, 760], [382, 900], [380, 1030]], base: { x: 385, y: 1108, s: 1 } },
  { n: 10, name: 'Штаб', img: 'now10', weather: 'night', waves: 5, boss: 'n_super', newE: 'elite', newU: ['elite', 'ourtank'], noBase: 1,
    path: [[365, 1330], [322, 1150], [428, 980], [332, 800], [410, 640], [380, 480], [384, 335]], base: { x: 384, y: 335, s: 1 } },
];
const NOW_TUTORIALS = {
  1: [{ t: 'Как играть', l: ['Выбери бойца внизу экрана.', 'Проведи пальцем по карте у дороги и отпусти — боец нарисуется фломастером.', 'Бойцы стреляют сами. Не пускай врагов к базе!'], fig: 'rifle' },
    { t: 'Наше время', l: ['Новая эпоха: современное оружие у нас и у врага.', 'Враги крепче, чем в прошлых эпохах.', 'В магазине открылись новые уровни улучшений.'], fig: 'boss:n_jeep' }],
  3: [{ t: 'Отряд', l: ['Перед боем выбери до 5 бойцов, которых возьмёшь на миссию.', 'Новые бойцы: Гранатомётчик и Огнемётчик.'], fig: 'grenadier' }],
  4: [{ t: 'Погода', l: ['Песчаная буря приходит волнами и уменьшает дальность бойцов.', 'Значок погоды — в верхнем углу.'], fig: 'weather' }],
  5: [{ t: 'Воздух!', l: ['Вертолёты летят по прямой, не по дороге.', 'Сбить их могут только бойцы со значком ✈.', 'ПЗРК бьёт по воздуху втрое сильнее.'], fig: 'boss:n_heli' }],
  6: [{ t: 'Поддержка', l: ['Оператор дрона ускоряет бойцов рядом, Командир (позже) усиливает.', 'Сапёр сам ставит мины на дорогу.', 'Туман уменьшает дальность стрельбы.'], fig: 'radio' }],
  7: [{ t: 'Уровень IV', l: ['Теперь бойцов можно улучшать до IV уровня — с золотой звездой.', 'Метель замедляет и врагов, и бойцов.'], fig: 'rifle4' }],
  8: [{ t: 'Десант', l: ['Транспортный вертолёт высаживает десант прямо на дорогу.', 'Снабженец кладёт капли чернил рядом с собой — собирай их.'], fig: 'supply' }],
  10: [{ t: 'Штаб', l: ['Враг штурмует штаб снизу — защищай ворота наверху!', 'Ночь: вспышки выстрелов освещают поле.', 'Мобильная крепость — самый мощный враг эпохи.'], fig: 'boss:n_super' }],
};
ERA_DATA.now = { units: NOW_UNITS, enemies: NOW_ENEMIES, levels: NOW_LEVELS, tut: NOW_TUTORIALS, shop: {},
  weather: { storm: { name: 'Гроза', icon: '⛈', desc: 'Гроза: ветер сдувает капли чернил, дальность меньше. Бывают молнии!' }, smog: { name: 'Дым пожаров', icon: '🔥', desc: 'Дым пожаров: дальность −25%. Капли чернил живут дольше.' } },
  uf: NUF, ef: NEF, base: { fig: FOB_FIG, fill: FOB_FILL, gun: figRws, meta: { flag: [592, 908], light: [668, 930], gun: [625, 990] } } };
