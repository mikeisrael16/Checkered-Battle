"use strict";
// ======================================================
//  Фигуры, нарисованные фломастером: наши (чёрные) и враги (синие)
//  Координаты: (0,0) — ноги/основание, вверх — минус Y, лицом вправо
// ======================================================
let ERA = 'ww2';   // текущая эпоха (см. era.js)
function bags(f, n, y, x0) { x0 = x0 || 0; const s = -(n - 1) / 2; for (let i = 0; i < n; i++) f.add(ell(x0 + (s + i) * 10, y, 6.5, 4.2, 10), BROWN, 2.4) }
function headGear(f, x, y, type, c) {
  f.add(circ(x, y, 6.3), c);
  switch (type) {
    case 'helmet': f.add(arc(x, y - 3, 8, P, 2 * P, 8), K, 3).add(ln(x - 10.5, y - 3, x + 10.5, y - 3), K, 2.6); break;
    case 'medic': f.add(arc(x, y - 3, 8, P, 2 * P, 8), K, 3).add(ln(x - 10.5, y - 3, x + 10.5, y - 3), K, 2.6).add(ln(x - 2.5, y - 7, x + 2.5, y - 7), RED, 2).add(ln(x, y - 9.5, x, y - 4.5), RED, 2); break;
    case 'cap': f.add([[x - 7, y - 4], [x - 5, y - 8], [x + 5, y - 8], [x + 7, y - 4], [x + 12, y - 3]], K, 2.6); break;
    case 'boonie': f.add([[x - 10, y - 2], [x - 7, y - 8], [x, y - 11], [x + 8, y - 8], [x + 10, y - 2]], K, 2.8).add([[x - 10, y - 2], [x - 13, y + 4]], K, 1.8).add([[x + 10, y - 2], [x + 12, y + 4]], K, 1.8).add([[x - 3, y - 10], [x - 4, y - 14]], K, 1.8).add([[x + 3, y - 10], [x + 4, y - 14]], K, 1.8); break;
    case 'beret': f.add([[x - 7, y - 4], [x - 6, y - 9], [x + 4, y - 10], [x + 9, y - 6], [x + 7, y - 4]], K, 3); break;
    case 'officer': f.add([[x - 8, y - 4], [x - 7, y - 10], [x + 7, y - 11], [x + 8, y - 4]], K, 2.6).add(ln(x - 3, y - 4, x + 12, y - 3), K, 2.6).add(ln(x - 2, y - 8, x + 3, y - 8), GOLD, 2); break;
    case 'tank': f.add([[x - 8, y - 3], [x - 6, y - 9], [x + 6, y - 9], [x + 8, y - 3]], K, 3).add(ln(x - 6, y - 6, x + 6, y - 6), K, 1.6); break;
  }
}
// тело нашего бойца. pose: stand | kneel | crouch
function body(f, x, pose, hd) {
  if (pose === 'kneel') { f.add(ln(x + 1, -30, x - 2, -13), K).add([[x - 2, -13], [x + 9, -13], [x + 9, -3]], K).add([[x - 2, -13], [x - 9, -3], [x - 15, -3]], K); headGear(f, x + 1, -37, hd, K); return }
  if (pose === 'crouch') { f.add(ln(x, -23, x - 4, -10), K).add([[x - 4, -10], [x - 13, -10], [x - 15, -2]], K).add([[x - 4, -10], [x + 4, -3]], K); headGear(f, x, -29, hd, K); return }
  f.add(ln(x, -17, x - 6, -3), K).add(ln(x, -17, x + 6, -3), K).add(ln(x, -34, x, -17), K); headGear(f, x, -40, hd, K)
}
function pennant(f, x) { f.add(ln(x, 0, x, -62), K, 2.6).add([[x, -62], [x + 17, -57], [x, -51]], K, 3).add(ln(x + 2, -59, x + 10, -57), K, 2.2).add(ln(x + 2, -55, x + 10, -57), K, 2.2) }
// знаки уровня: II — флажок и мешки, III — красные шевроны, IV — золотая звезда и маскировочная сетка
function lvExtras(f, lv, px) {
  if (lv >= 2) { pennant(f, px); if (ERA === 'med') stakes(f, 5, 6); else if (ERA === 'fut') f.add(rc(-22, 2, 22, 9), GREY, 2.4).add(ln(-12, 2, -12, 9), GREY, 1.6).add(ln(0, 2, 0, 9), GREY, 1.6).add(ln(12, 2, 12, 9), GREY, 1.6); else bags(f, 5, 6) }
  if (lv >= 3) { for (let i = 0; i < 3; i++) f.add([[px + 4, -44 + i * 5], [px + 8, -41 + i * 5], [px + 12, -44 + i * 5]], RED, 2.2); f.add([[-20, 10], [-12, 8], [-4, 11], [4, 8], [12, 11], [20, 9]], K, 1.6) }
  if (lv >= 4) { const pts = []; for (let i = 0; i <= 10; i++) { const a = -P / 2 + i * P / 5, q = i % 2 ? 2.6 : 6; pts.push([px + 9 + Math.cos(a) * q, -70 + Math.sin(a) * q]) } f.add(pts, GOLD, 2.4); f.add([[-24, -2], [-16, -8], [-8, -2], [0, -8], [8, -2], [16, -8], [24, -2]], GREEN, 1.8) }
  return f
}
// ---------- НАШИ БОЙЦЫ ----------
const UF = {
  rifle(lv) { const f = F(); bags(f, 4, -1); body(f, 0, 'stand', 'helmet'); f.add([[0, -31], [8, -26], [14, -28]], K).add(ln(-7, -21, 30, -31), K, 3.4).add(ln(-8, -20, -1, -23), K, 5.5).add(ln(30, -31, 37, -33), GREY, 2); return lvExtras(f, lv, -24) },
  sniper(lv) { const f = F(); bags(f, 3, -1); body(f, 0, 'kneel', 'boonie'); f.add([[0, -27], [9, -25], [15, -27]], K).add(ln(-9, -23, 44, -31), K, 3).add(ln(-10, -22, -2, -24), K, 5).add(rc(11, -35, 24, -30), K, 2.2); return lvExtras(f, lv, -26) },
  mg(lv) { const f = F(); body(f, -16, 'crouch', 'helmet'); f.add([[-16, -20], [-3, -19]], K).add(rc(0, -22, 20, -16), K, 3).add(ln(-6, -17, 0, -19), K, 5).add(ln(20, -19, 38, -19), K, 3).add(rc(37, -21, 42, -17), K, 2.2)
    .add(ln(30, -19, 26, -5), K, 2.4).add(ln(30, -19, 35, -5), K, 2.4).add(rc(-8, -9, 4, -1), K, 2.4).add([[3, -16], [6, -12], [2, -10], [5, -7]], K, 1.8); bags(f, 5, 2); return lvExtras(f, lv, -38) },
  grenadier(lv) { const f = F(); bags(f, 4, -1); body(f, 0, 'stand', 'helmet'); f.add([[0, -31], [-6, -38], [-3, -47]], K).add(circ(-3, -51, 3.6, 8), K, 2.6).add(ln(-3, -55, -1, -58), K, 2).add([[0, -30], [8, -24]], K).add(ln(-6, -10, 10, -32), K, 2.6)
    .add(circ(5, -20, 2.6, 6), K, 2).add(circ(-4, -22, 2.6, 6), K, 2); return lvExtras(f, lv, -24) },
  flamer(lv) { const f = F(); bags(f, 4, -1); body(f, 0, 'stand', 'helmet'); f.add(rc(-13, -34, -5, -17), K, 2.6).add(ln(-9, -34, -9, -17), K, 1.4).add([[0, -30], [8, -25]], K).add([[-6, -22], [4, -24], [26, -27]], K, 3.2).add(ln(26, -27, 30, -27), RED, 4); return lvExtras(f, lv, -26) },
  mortar(lv) { const f = F(); body(f, -16, 'crouch', 'helmet'); f.add([[-16, -20], [-2, -16]], K).add(ln(4, -3, 18, -32), K, 5.5).add(ln(-2, -1, 16, -1), K, 3).add(ln(13, -18, 21, -3), K, 2.4).add(circ(-6, -4, 3, 6), K, 2).add(circ(-1, -4, 3, 6), K, 2); bags(f, 5, 3); return lvExtras(f, lv, -36) },
  medic(lv) { const f = F(); bags(f, 3, -1); body(f, 0, 'stand', 'medic'); f.add([[0, -31], [8, -26], [12, -20]], K).add(rc(9, -24, 21, -14), K, 2.6).add(ln(13, -19, 17, -19), RED, 2.2).add(ln(15, -21.5, 15, -16.5), RED, 2.2).add(ln(-3, -30, 3, -30), RED, 3); return lvExtras(f, lv, -22) },
  aa(lv) { const f = F(); body(f, -18, 'crouch', 'helmet'); f.add([[-18, -20], [-6, -24]], K).add(ln(0, -18, 30, -52), K, 3.4).add(ln(4, -16, 34, -50), K, 3.4).add(circ(2, -18, 6, 10), K, 2.6).add(ln(2, -12, -8, 0), K, 2.6).add(ln(2, -12, 12, 0), K, 2.6).add(ln(2, -12, 2, 0), K, 2.6)
    .add(circ(22, -40, 4, 8), K, 1.8); bags(f, 6, 3); return lvExtras(f, lv, -40) },
  bazooka(lv) { const f = F(); bags(f, 3, -1); body(f, 0, 'kneel', 'helmet'); f.add(ln(-16, -30, 30, -36), K, 6).add(rc(-20, -33, -14, -27), K, 2).add([[0, -27], [9, -30]], K).add(ln(30, -36, 34, -37), K, 7); return lvExtras(f, lv, -28) },
  radio(lv) { const f = F(); bags(f, 3, -1); body(f, 0, 'stand', 'helmet'); f.add(rc(-15, -34, -4, -17), K, 2.6).hat(hatch(-15, -34, -4, -17, 4), K, 1.2).add(ln(-12, -34, -18, -66), K, 1.6).add([[0, -31], [5, -36], [3, -40]], K).add(rc(2, -42, 6, -36), K, 2); return lvExtras(f, lv, -26) },
  miner(lv) { const f = F(); body(f, 0, 'kneel', 'helmet'); f.add([[0, -27], [10, -20], [14, -10]], K).add(ell(16, -6, 7, 3.5, 10), K, 2.6).add(ln(14, -9.5, 18, -9.5), K, 2).add(ln(-12, -2, -4, -32), BROWN, 2.6).add([[-15, -2], [-9, -2], [-12, 4], [-15, -2]], K, 2); bags(f, 3, 2, -8); return lvExtras(f, lv, -26) },
  hmg(lv) { const f = F(); body(f, -16, 'crouch', 'helmet'); f.add([[-16, -20], [-3, -19]], K).add(rc(0, -23, 24, -15), K, 3).hat(hatch(0, -23, 24, -15, 4), K, 1.4).add(ln(24, -19, 40, -19), K, 3.4)
    .add(rc(-3, -30, 2, -9), K, 2.6).add(circ(5, -6, 5, 10), K, 2.4).add(circ(19, -6, 5, 10), K, 2.4).add([[1, -15], [-2, -11], [2, -8], [-1, -5], [3, -2]], K, 1.8); bags(f, 6, 3); return lvExtras(f, lv, -40) },
  officer(lv) { const f = F(); bags(f, 3, -1); f.add(ln(0, -17, -6, -3), K).add(ln(0, -17, 6, -3), K).add([[-5, -34], [5, -34], [7, -12], [-7, -12], [-5, -34]], K, 2.8); headGear(f, 0, -40, 'officer', K);
    f.add([[0, -31], [10, -30], [18, -31]], K).add(ln(18, -31, 24, -31), K, 3.4).add(circ(-2, -27, 1.8, 6), GOLD, 2).add(circ(2, -27, 1.8, 6), GOLD, 2); return lvExtras(f, lv, -24) },
  atgun(lv) { const f = F(); body(f, -26, 'crouch', 'helmet'); f.add([[-26, -20], [-12, -18]], K).add(rc(0, -32, 7, -8), K, 3).add(ln(7, -22, 56, -22), K, 4.5).add(rc(54, -25, 60, -19), K, 2.4).add(circ(8, -7, 7, 12), K, 2.6).add(ln(2, -8, -22, -1), K, 3); return lvExtras(f, lv, -42) },
  supply(lv) { const f = F(); body(f, 0, 'stand', 'cap'); f.add([[0, -31], [8, -26], [10, -20]], K).add(rc(10, -16, 28, 0), K, 2.6).add(ln(10, -16, 28, 0), K, 1.4).add(rc(12, -30, 26, -16), K, 2.6)
    .add([[19, -27], [16, -21], [19, -18], [22, -21], [19, -27]], INK, 2.2); return lvExtras(f, lv, -22) },
  smg(lv) { const f = F(); bags(f, 4, -1); body(f, 0, 'stand', 'helmet'); f.add([[0, -31], [8, -26], [12, -27]], K).add(ln(-2, -26, 20, -27), K, 3.4).add(ln(9, -27, 9, -20), K, 2.6).add(ln(-3, -26, -6, -22), K, 3); return lvExtras(f, lv, -24) },
  howitzer(lv) { const f = F(); body(f, -38, 'stand', 'helmet'); f.add([[-38, -31], [-28, -24]], K).add(circ(0, -12, 12, 14), K, 3).add(ln(0, -24, 0, 0), K, 1.6).add(ln(-12, -12, 12, -12), K, 1.6).add(ln(-2, -22, 46, -50), K, 6.5).add(rc(-8, -30, 6, -18), K, 2.6).add(ln(0, -10, -30, -1), K, 4); return lvExtras(f, lv, -50) },
  elite(lv) { const f = F(); bags(f, 3, -1); body(f, 0, 'kneel', 'beret'); f.add([[0, -27], [9, -25], [15, -27]], K).add(ln(-9, -23, 50, -31), K, 3.2).add(ln(-10, -22, -2, -24), K, 5).add(rc(10, -36, 26, -30), K, 2.4).add(ln(40, -30, 37, -20), K, 2).add(ln(40, -30, 44, -20), K, 2); return lvExtras(f, lv, -26) },
  ourtank(lv) { const f = vehTank(0, K, '#555', { L: 46, gun: 40, turret: 1 }); return lvExtras(f, lv, -56) },
};

// ---------- ВРАГИ (синие, анимация шага ph) ----------
function legs(f, ph, amp, hy, len) { const a = Math.sin(ph) * amp; f.add([[0, hy], [Math.sin(a) * len, hy + Math.cos(a) * len]], EN); f.add([[0, hy], [Math.sin(-a) * len, hy + Math.cos(-a) * len]], EN) }
function eHead(f, type, x, y) {
  f.add(circ(x, y, 6), EN);
  if (type === 'helm') f.add([[x - 9, y + 1], [x - 7, y - 2], [x - 6, y - 8], [x + 6, y - 8], [x + 7, y - 2], [x + 9, y + 1]], EN, 3);
  if (type === 'cap') f.add([[x - 7, y - 4], [x - 5, y - 8], [x + 5, y - 8], [x + 7, y - 4], [x + 12, y - 3]], EN, 2.6);
  if (type === 'mask') { f.add([[x - 9, y + 1], [x - 7, y - 2], [x - 6, y - 8], [x + 6, y - 8], [x + 7, y - 2], [x + 9, y + 1]], EN, 3).add(circ(x + 3, y, 2, 6), EN, 2).add([[x + 5, y + 3], [x + 9, y + 6]], EN, 2.4) }
  if (type === 'medic') f.add([[x - 9, y + 1], [x - 7, y - 2], [x - 6, y - 8], [x + 6, y - 8], [x + 7, y - 2], [x + 9, y + 1]], EN, 3).add(ln(x - 2.5, y - 4.5, x + 2.5, y - 4.5), RED, 2).add(ln(x, y - 7, x, y - 2), RED, 2);
  if (type === 'officer') f.add([[x - 8, y - 4], [x - 7, y - 10], [x + 8, y - 12], [x + 9, y - 4]], EN, 2.8).add(ln(x - 3, y - 4, x + 13, y - 3), EN, 2.6);
}
function eTorso(f, wide) { const w = wide || 5; f.add([[-w, -33], [w, -33], [w + 2, -15], [-w - 2, -15], [-w, -33]], EN).hat(hatch(-w - 1, -32, w + 1, -16, 4), ENL, 1.8) }
function lean(f, k) { f.forEach(s => s.p = s.p.map(([x, y]) => y < -14 ? [x + (-y - 14) * k, y] : [x, y])); return f }
const EF = {
  inf(ph) { const f = F(); legs(f, ph, .55, -16, 15); eTorso(f); eHead(f, 'helm', 0, -39); f.add([[0, -30], [7, -24], [3, -19]], EN).add(ln(-9, -12, 11, -46), EN, 3); return f },
  run(ph) { const f = F(); legs(f, ph, .8, -16, 15); eTorso(f); eHead(f, 'cap', 0, -39); f.add([[0, -30], [9, -27]], EN).add(ln(-2, -26, 20, -27), EN, 3.2).add(ln(9, -27, 9, -20), EN, 2.4); return lean(f, .35) },
  hev(ph) { const f = F(); legs(f, ph, .35, -17, 16); f.add(rc(-13, -36, -7, -17), EN, 2.6).add(rc(-7, -36, -1, -17), EN, 2.6).hat(hatch(-13, -36, -1, -17, 3), ENL, 1.4).add(rc(-1, -35, 8, -16), EN, 3.4); eHead(f, 'mask', 2, -41);
    f.add([[2, -30], [10, -26]], EN).add([[-6, -24], [4, -24], [24, -27]], EN, 3.2).add(ln(24, -27, 27, -27), K, 4); return f },
  moto(ph) { const f = F(); for (const x of [-15, 17]) { f.add(circ(x, -8, 8, 14), EN, 2.8); for (let i = 0; i < 3; i++) { const a = ph * 3 + i * P / 3; f.add(ln(x - Math.cos(a) * 7, -8 - Math.sin(a) * 7, x + Math.cos(a) * 7, -8 + Math.sin(a) * 7), ENL, 1.4) } }
    f.add([[-15, -8], [-4, -16], [10, -16], [17, -8]], EN, 3).add([[10, -16], [14, -26], [19, -26]], EN, 2.6).add(rc(-10, -20, 4, -14), EN, 2.4).add([[-3, -18], [2, -32]], EN, 3).add([[2, -30], [12, -25]], EN, 2.6).add([[-3, -18], [6, -12], [5, -6]], EN, 2.6); eHead(f, 'helm', 3, -38); return f },
  shield(ph) { const f = F(); legs(f, ph, .4, -16, 15); eTorso(f); eHead(f, 'helm', 0, -39); f.add(rc(7, -44, 15, -6), EN, 3.4).hat(hatch(7, -44, 15, -6, 3), ENL, 1.6).add([[0, -30], [8, -26]], EN); return f },
  medic(ph) { const f = F(); legs(f, ph, .55, -16, 15); eTorso(f); eHead(f, 'medic', 0, -39); f.add([[0, -30], [8, -24]], EN).add(rc(6, -26, 16, -17), EN, 2.4).add(ln(9, -21.5, 13, -21.5), RED, 2).add(ln(11, -24, 11, -19), RED, 2); return f },
  sapper(ph) { const f = F(); legs(f, ph, .6, -16, 15); eTorso(f); eHead(f, 'cap', 0, -39); f.add(rc(-13, -32, -5, -18), EN, 2.4).add([[0, -30], [6, -38], [10, -44]], EN).add(rc(8, -50, 15, -42), RED, 2.4).add([[11, -50], [14, -55]], K, 1.4); return f },
  armcar(ph) { const f = F(); f.add([[-34, -8], [-30, -26], [-10, -32], [26, -32], [36, -18], [36, -8], [-34, -8]], EN, 3.4).hat(hatch(-30, -30, 34, -10, 7), ENL, 1.6).add(rc(-12, -42, 10, -32), EN, 3).add(ln(10, -37, 30, -37), EN, 3);
    for (const x of [-22, 22]) { f.add(circ(x, -6, 8, 12), EN, 3); const a = ph * 3; f.add(ln(x - Math.cos(a) * 6, -6 - Math.sin(a) * 6, x + Math.cos(a) * 6, -6 + Math.sin(a) * 6), ENL, 1.4) } return f },
  esniper(ph) { const f = F(); legs(f, ph, .45, -16, 15); eTorso(f); eHead(f, 'cap', 0, -39); f.add([[0, -30], [8, -28]], EN).add(ln(-12, -24, 34, -30), EN, 3).add(rc(6, -33, 16, -29), EN, 2); return f },
  para(ph) { const f = F(); legs(f, ph, .6, -16, 15); eTorso(f); eHead(f, 'helm', 0, -39); f.add(rc(-12, -32, -5, -20), EN, 2.2).add([[0, -30], [9, -27]], EN).add(ln(-2, -26, 18, -27), EN, 3); return f },
  lighttank(ph) { return vehTank(ph, EN, ENL, { L: 40, gun: 30, turret: 1 }) },
  elite(ph) { const f = F(); legs(f, ph, .7, -16, 15); eTorso(f, 6); f.add(rc(-6, -32, 6, -20), EN, 3.4); eHead(f, 'helm', 0, -39); f.add([[-5, -46], [5, -44]], EN, 1.6).add([[0, -30], [9, -27]], EN).add(ln(-2, -26, 22, -28), EN, 3.4).add(ln(10, -28, 10, -20), EN, 2.6); return lean(f, .2) },
  // --- БОССЫ ---
  tank(ph) { return vehTank(ph, EN, ENL, { L: 58, gun: 46, turret: 1, ant: 1 }) },
  truck(ph) { const f = F(); f.add(rc(-60, -48, 12, -10), EN, 3.4).hat(hatch(-58, -46, 10, -12, 8), ENL, 1.6); for (let i = 0; i < 4; i++) f.add(arc(-50 + i * 18, -48, 9, P, 2 * P, 8), EN, 2.4);
    f.add([[12, -10], [12, -38], [36, -38], [48, -22], [50, -10], [12, -10]], EN, 3.4).add(rc(18, -34, 32, -24), EN, 2.2).add(rc(44, -18, 52, -10), EN, 2.4);
    for (const x of [-44, -24, 34]) { f.add(circ(x, -6, 9, 14), EN, 3.2); const a = ph * 2.5; f.add(ln(x - Math.cos(a) * 7, -6 - Math.sin(a) * 7, x + Math.cos(a) * 7, -6 + Math.sin(a) * 7), ENL, 1.4) }
    f.add(circ(-40, -55, 4, 8), EN, 2).add(circ(-26, -55, 4, 8), EN, 2).add(circ(-12, -55, 4, 8), EN, 2); return f },
  general(ph) { const f = F(); legs(f, ph, .4, -18, 17); f.add([[-7, -40], [7, -40], [10, -12], [-10, -12], [-7, -40]], EN, 3.4).hat(hatch(-8, -38, 8, -14, 3), ENL, 1.6);
    eHead(f, 'officer', 0, -47); f.add(circ(-3, -33, 2.2, 6), GOLD, 2).add(circ(2, -33, 2.2, 6), GOLD, 2).add(circ(-1, -28, 2.2, 6), GOLD, 2).add([[0, -36], [12, -40], [20, -54]], EN).add(ln(20, -54, 26, -70), EN, 2.4).add([[26, -70], [40, -66], [26, -61]], RED, 2.4); return f },
  spg(ph) { const f = vehTank(ph, EN, ENL, { L: 58, gun: 0, turret: 0 }); f.add([[-30, -26], [-24, -50], [20, -50], [34, -26]], EN, 3.4).hat(hatch(-24, -48, 22, -28, 6), ENL, 1.6).add(ln(26, -42, 78, -54), EN, 6).add(rc(76, -58, 84, -50), EN, 2.6); return f },
  bomber(ph) { const f = F(); f.add([[-70, -22], [-40, -32], [40, -30], [62, -20], [40, -10], [-40, -12], [-70, -22]], EN, 3.4).hat(hatch(-40, -30, 40, -12, 8), ENL, 1.6)
    .add([[-70, -22], [-80, -46], [-64, -44], [-56, -26]], EN, 3).add([[-10, -20], [-30, 10], [10, 10], [18, -18]], EN, 3).add(rc(30, -34, 46, -26), EN, 2.4);
    for (const x of [-18, 8]) { const s = Math.sin(ph * 12) * 12; f.add(ln(x + 22, -22 - s, x + 22, -22 + s), EN, 2.6) }
    f.add(circ(-4, -2, 3, 6), RED, 2).add(circ(4, -2, 3, 6), RED, 2); return f },
  amphib(ph) { const f = F(); f.add([[-60, -10], [-56, -30], [40, -30], [64, -16], [48, -4], [-56, -4], [-60, -10]], EN, 3.6).hat(hatch(-54, -28, 40, -8, 7), ENL, 1.8).add([[-20, -30], [-16, -44], [14, -44], [18, -30]], EN, 3).add(ln(16, -38, 46, -40), EN, 4)
    .add([[-64, -14], [-74, -18], [-74, -4], [-64, -8]], EN, 2.4); for (let i = 0; i < 5; i++) f.add(circ(-40 + i * 20, -2, 5, 8), EN, 2.2); return f },
  superheavy(ph) { const f = vehTank(ph, EN, ENL, { L: 66, gun: 56, turret: 1, big: 1 }); f.add(rc(-48, -36, -24, -28), EN, 2.4); return f },
  zeppelin(ph) { const f = F(); f.add(ell(0, -40, 90, 28, 28), EN, 3.6).hat(hatch(-70, -60, 70, -22, 9), ENL, 1.3).add([[-80, -40], [-104, -62], [-96, -40], [-104, -18], [-80, -40]], EN, 3)
    .add(rc(-22, -12, 22, 2), EN, 3).add(ln(-12, -12, -16, -16), EN, 1.6).add(ln(12, -12, 16, -16), EN, 1.6); for (let i = -60; i <= 60; i += 30) f.add(ln(i, -66, i, -14), ENL, 1.4);
    const s = Math.sin(ph * 12) * 8; f.add(ln(-30, -6 - s, -30, -6 + s), EN, 2.4); return f },
  flametank(ph) { const f = vehTank(ph, EN, ENL, { L: 58, gun: 30, turret: 1 }); f.add(circ(-40, -34, 7, 10), EN, 2.6).add(circ(-26, -34, 7, 10), EN, 2.6).add(ln(64, -36, 70, -36), RED, 5); return f },
  colossus(ph) { const f = vehTank(ph, EN, ENL, { L: 74, gun: 60, turret: 1, big: 1 }); f.add([[-60, -50], [-54, -64], [-30, -64], [-26, -50]], EN, 3).add(ln(-30, -58, -6, -60), EN, 3.4); f.add(rc(-4, -76, 8, -66), EN, 2.4); return f },
};
// универсальный танк
function vehTank(ph, col, hc, o) {
  const f = F(), L = o.L || 58, big = o.big ? 1.15 : 1;
  f.add([[-L, -10], [-L + 8, -26 * big], [L - 6, -26 * big], [L + 4, -12], [L - 4, -2], [-L + 6, -2], [-L, -10]], col, 3.6).hat(hatch(-L + 8, -25 * big, L - 6, -12, 7), hc, 1.8)
    .add([[-L - 2, -6], [-L + 4, -12], [L, -12], [L + 6, -6], [L, 4], [-L + 4, 4], [-L - 2, -6]], col, 2.6);
  const n = Math.round(L / 9); for (let i = 0; i < n; i++) f.add(circ(-L + 12 + i * (2 * L - 20) / (n - 1), -3, 5, 8), col, 2.2);
  for (let i = 0; i < 12; i++) { const x = -L + 4 + (((i * 10 + ph * 14) % (2 * L)) + 2 * L) % (2 * L); f.add(ln(x, 3, x, 7), col, 2) }
  if (o.turret) { const tw = L * .45, th = 18 * big; f.add([[-tw, -26 * big], [-tw + 7, -26 * big - th], [tw - 4, -26 * big - th], [tw + 4, -26 * big]], col, 3.4).hat(hatch(-tw + 7, -26 * big - th + 1, tw - 2, -26 * big - 1, 6), hc, 1.6).add(arc(-3, -26 * big - th, 6, P, 2 * P, 6), col, 2.6);
    if (o.gun) f.add(ln(tw, -26 * big - th / 2, tw + o.gun, -26 * big - th / 2), col, 5).add(rc(tw + o.gun - 2, -26 * big - th / 2 - 4, tw + o.gun + 5, -26 * big - th / 2 + 4), col, 2.6);
    if (o.ant) f.add(ln(-tw + 9, -26 * big - th, -tw - 2, -26 * big - th - 28), col, 1.8) }
  return f
}
// ---------- БАЗА (бункер 2-й мировой) ----------
function figBase() {
  const f = F();
  f.add([[566, 1084], [578, 1016], [670, 1016], [684, 1084], [566, 1084]], K, 3.4).add(rc(570, 1005, 678, 1016), K, 3.4).hat(hatch(580, 1019, 668, 1080, 10), K, 1.2)
    .add(rc(596, 1034, 652, 1045), K, 3).add(ln(600, 1039.5, 648, 1039.5), K, 5).add(rc(584, 1056, 601, 1084), K, 2.8).add(ln(592.5, 1058, 592.5, 1084), K, 1.6)
    .add(ln(588, 1005, 588, 946), K, 2.6).add(ln(664, 1005, 672, 940), K, 2.4).add(ln(662, 958, 682, 956), K, 2).add(ln(665, 973, 679, 972), K, 2).add([[672, 940], [704, 1004]], K, 1.2)
    .add(rc(690, 1056, 713, 1078), K, 2.4).add(ln(690, 1056, 713, 1078), K, 1.6).add(rc(694, 1038, 710, 1056), K, 2.4);
  for (let x = 556; x <= 704; x += 12.5) f.add(ell(x, 1100, 7, 4.5, 10), BROWN, 2.4);
  for (let x = 562; x <= 698; x += 12.5) f.add(ell(x, 1091, 7, 4.5, 10), BROWN, 2.4);
  return f
}
let BASE_FIG = figBase(); BASE_FIG.L = figLen(BASE_FIG);
let BASE_FILL = [[540, 1108], [540, 1084], [566, 1084], [570, 1004], [680, 1004], [686, 1036], [715, 1036], [715, 1108]];
// пулемёт на крыше базы (апгрейд)
function figBaseGun(lv) { const f = F(); f.add(rc(-10, -10, 10, 0), K, 2.6).add(ln(0, -10, 0, -16), K, 2.4).add(rc(-6, -20, 10, -14), K, 2.6).add(ln(10, -17, 30, -17), K, 3); if (lv > 1) f.add(ln(10, -14, 28, -13), K, 3); if (lv > 2) f.add(rc(-12, -26, -6, -14), K, 2.4); return f }
let BASE_GUN = figBaseGun, BASE_META = { flag: [588, 946], light: [672, 940], gun: [630, 1004] };
