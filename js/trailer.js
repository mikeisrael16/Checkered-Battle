"use strict";
// ======================================================
//  Трейлер: всё рисуется по очереди + русский закадровый голос (синтез речи браузера)
// ======================================================
let TR = null;
// [время, файл озвучки (английский), субтитры (русский)]
const VO = [
  [0.6, 1, 'Mikhail Game Studio представляет.'],
  [5.0, 2, 'Сначала были чернила. Чёрные… и синие.'],
  [9.5, 3, 'Пустое поле в клетку.'],
  [12.6, 4, 'А потом… началась война!'],
  [15.7, 5, 'Синие чернила пытаются захватить чёрные.'],
  [21.6, 6, 'Кто победит в этой схватке — решать вам.'],
  [31.0, 7, 'Битва в Клетку!'],
];
const VO_AUDIO = [];
function loadVO() { if (VO_AUDIO.length) return; for (let i = 1; i <= 7; i++) { const a = new Audio('assets/audio/vo' + i + '.mp3'); a.preload = 'auto'; VO_AUDIO[i] = a } }
function voPlaying() { return VO_AUDIO.some(a => a && !a.paused && !a.ended) }
function stopVO() { VO_AUDIO.forEach(a => { if (a) { try { a.pause(); a.currentTime = 0 } catch (e) { } } }) }
function say(i) { if (!A.sfx) return; const a = VO_AUDIO[i]; if (!a) return; try { a.currentTime = 0; a.volume = 1; const p = a.play(); if (p && p.catch) p.catch(() => { }) } catch (e) { } }
let TR_ERA = null;
function startTrailer(onEnd) {
  TR_ERA = ERA; setEra('ww2');
  audioInit(); loadVO(); stopVO();
  // «разблокировать» звук файлов на телефоне в момент нажатия
  VO_AUDIO.forEach(a => { try { a.muted = true; const p = a.play(); if (p && p.then) p.then(() => { a.pause(); a.currentTime = 0; a.muted = false }).catch(() => { a.muted = false }); else a.muted = false } catch (e) { } });
  TR = { t: 0, onEnd, done: {}, units: [], foes: [], fireT: 0, boomT: 0, spawnT: 0, sub: null, g: { fx: [], ground: [], mines: [], towers: [], enemies: [], shake: 0, ink: 0, inkIcon: [360, -60], inkBump: 0, weather: null, w: 0, picked: 0 } };
  G = TR.g; scr = 'trailer'; mus.mode = '';
}
function endTrailer() { if (!TR) return; stopVO(); scribble(false); engine(false); const cb = TR.onEnd; TR = null; G = null; if (TR_ERA) setEra(TR_ERA); if (A.ctx) setVolumes(); cb && cb() }
function at(time, fn) { if (TR.t >= time && !TR.done[time]) { TR.done[time] = 1; fn() } }
function trChord(notes, d, g) { if (!A.ctx || !A.music) return; const t = A.ctx.currentTime; notes.forEach(m => { brass(t, mf(m), d, g, A.musG); tone(t, mf(m - 12), d, 'triangle', g * .8, A.musG) }); tone(t, mf(notes[0] - 24), d, 'sine', .5, A.musG) }
function updateTrailer(dt) {
  const tr = TR; tr.t += dt; const t = tr.t, cy = VH / 2;
  for (const [tm, i, s] of VO) at(tm, () => { say(i); tr.sub = { s: Tx(s), t: tm } });
  // приглушаем музыку, пока говорит диктор
  if (A.ctx && A.music) { const sp = voPlaying(); A.musG.gain.setTargetAtTime(sp ? .17 : .32, A.ctx.currentTime, .2) }
  at(5.8, () => { sfx('splat'); splash(260, cy - 20, K) }); at(6.9, () => { sfx('splat'); splash(460, cy - 20, INK) });
  at(12.6, () => { if (A.ctx && A.sfx) nb(A.ctx.currentTime, 1, 'highpass', 300, .7, .5, A.sfxG, 6000) });
  at(13.6, () => { sfx('bigboom'); explosion(360, cy, true); tr.flash = .9 });
  // армии
  at(15.5, () => { const L = [['rifle', 130, cy + 250], ['mg', 230, cy + 160], ['sniper', 110, cy + 60], ['grenadier', 250, cy + 330], ['rifle', 175, cy - 40], ['bazooka', 270, cy + 40], ['smg', 90, cy + 360]];
    L.forEach(([k, x, y], i) => tr.units.push({ k, x, y, start: 15.9 + i * .6, L: unitFig(k, 1).L, seed: i * 7 })) });
  if (t > 16.4 && t < 27 && (tr.spawnT -= dt) <= 0) { tr.spawnT = t < 21 ? .55 : .9; const ty = ['inf', 'inf', 'run', 'elite', 'hev'][Math.floor(Math.random() * 5)]; tr.foes.push({ ty, x: 790, y: cy - 80 + Math.random() * 460, tx: 420 + Math.random() * 230, ph: Math.random() * 6, hp: 3 + Math.random() * 3, seed: Math.random() * 99 }) }
  at(18.5, () => { tr.foes.push({ ty: 'tank', x: 860, y: cy + 400, tx: 560, ph: 0, hp: 1e9, tank: 1, seed: 3 }); sfx('alarm') });
  for (const f of tr.foes) { if (f.dead) continue; if (f.x > f.tx) { f.x -= (f.tank ? 45 : 70) * dt; f.ph += dt * (f.tank ? 3 : 7) } }
  // бой
  if (t > 21.5 && t < 29.3) {
    tr.fireT -= dt; while (tr.fireT <= 0) { tr.fireT += .09; const us = tr.units.filter(u => t > u.start + 1), fs = tr.foes.filter(f => !f.dead && f.x < 700 && !f.tank); if (!us.length || !fs.length) break;
      const u = us[Math.floor(Math.random() * us.length)], f = fs[Math.floor(Math.random() * fs.length)], m = UNITS[u.k].muz, mx = u.x + m[0] * TS, my = u.y + m[1] * TS, ex = f.x, ey = f.y - 26;
      G.fx.push({ k: 'tr', x0: mx, y0: my, x1: ex, y1: ey, w: 2, life: .08, max: .08, col: K }); G.fx.push({ k: 'fl', x: mx, y: my, a: Math.random() * 3, r: 10, life: .06, max: .06 }); sfx(UNITS[u.k].snd);
      if (Math.random() < .5) blood(ex, ey, 3, f.y);
      if (--f.hp <= 0) { f.dead = true; G.fx.push({ k: 'fall', ty: f.ty, ph: f.ph, x: f.x, y: f.y, flip: true, seed: f.seed, sc: 1, life: 1.6, max: 1.6 }); blood(ex, ey, 12, f.y); stain(f.x + 14, f.y + 2, 9); sfx('die') } }
    tr.boomT -= dt; if (tr.boomT <= 0) { tr.boomT = .45 + Math.random() * .4; const left = Math.random() < .3; explosion(left ? 120 + Math.random() * 200 : 380 + Math.random() * 300, cy - 60 + Math.random() * 460, false); sfx('expl') }
  }
  at(27.6, () => { const tk = tr.foes.find(f => f.tank); if (tk) { tk.dead = true; explosion(tk.x, tk.y - 30, true); sfx('bigboom'); G.ground.push({ k: 'wreck', ty: 'tank', x: tk.x, y: tk.y, flip: true, ph: 0, sc: 1, life: 10, max: 10, ft: 0 }); G.fx.push({ k: 'txt', x: tk.x - 40, y: tk.y - 130, s: 'БАБАХ!', col: RED, size: 90, life: 1.6, max: 1.6 }) } });
  // финал
  at(29.6, () => { tr.flash = 1; tr.final = true; G.fx = []; G.ground = []; trChord([62, 66, 69], 2.6, .1) });
  at(30.3, () => { splash(150, cy - 70, K); splash(570, cy - 70, INK) });
  at(32.4, () => { trChord([62, 66, 69, 74], 3.5, .12); sfx('cannon') });
  if (tr.flash) tr.flash = Math.max(0, tr.flash - dt * 1.2);
  stepFx(dt);
  // скрип фломастера, пока что-то рисуется
  const writing = (t > .5 && t < 2.9) || (t > 9.3 && t < 11.9) || tr.units.some(u => t > u.start && t < u.start + .9) || (t > 15.5 && t < 17.3) || (t > 30.3 && t < 32.5) || (t > 33 && t < 34);
  scribble(writing);
  if (t > 42) endTrailer();
}
function splash(x, y, col) { for (let i = 0; i < 16; i++) part({ t: 'ink', col, x, y, vx: rr(-220, 220), vy: rr(-260, 60), g: 600, r: rr(2, 5), life: rr(.5, .9), floor: y + rr(10, 60) }); (TR.blots = TR.blots || []).push({ x, y, col, t0: TR.t, seed: Math.random() * 9 }) }
function drawBlot(b, alpha) {
  const k = clamp((TR.t - b.t0) / .5, 0, 1), r = 70 * (1 - Math.pow(1 - k, 3)); if (r <= 0) return; ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = b.col; ctx.beginPath();
  for (let i = 0; i <= 18; i++) { const a = i / 18 * 2 * P, q = r * (1 + .2 * Math.sin(a * 5 + b.seed) + .1 * Math.sin(a * 11 + b.seed * 2)); ctx[i ? 'lineTo' : 'moveTo'](b.x + Math.cos(a) * q, b.y + Math.sin(a) * q * .8) } ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i++) { const a = b.seed + i * 1.1, d = r * (1.3 + .3 * Math.sin(i * 3)); ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d * .8, r * .08 + 2, 0, 2 * P); ctx.fill() } ctx.restore()
}
// надпись, которая пишется фломастером
function writeText(s, x, y, size, col, start, dur, fam, wt) {
  s = Tx(s); const k = clamp((TR.t - start) / dur, 0, 1); if (k <= 0) return; ctx.save(); fitF(s, 640, size, fam || TF, wt || '700'); ctx.textAlign = 'center'; const tw = ctx.measureText(s).width, x0 = x - tw / 2;
  ctx.beginPath(); ctx.rect(x0 - 10, y - size, (tw + 20) * k, size * 2); ctx.clip(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore();
  if (k < 1) drawPen(x0 + tw * k, y + Math.sin(TR.t * 40) * size * .18, true, col === INK || col === EN ? INK : K)
}
function drawTrailer() {
  const tr = TR, t = tr.t, cy = VH / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, cv.width, cv.height);
  const sh = G.shake, sx = sh > 0 ? (Math.random() - .5) * 18 * sh : 0, sy = sh > 0 ? (Math.random() - .5) * 18 * sh : 0;
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * (OX + sx * SC), DPR * (OY + sy * SC)); ctx.textBaseline = 'middle'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // сетка тетради появляется линия за линией
  const g = clamp((t - 9.3) / 2.6, 0, 1); if (g > 0) { const step = LW / 27, nv = Math.ceil((LW + 2 * OX / SC) / step) + 2, nh = Math.ceil(VH / step) + 1, x0 = -OX / SC - ((-OX / SC) % step) - step;
    ctx.strokeStyle = '#c3cdd8'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < nv; i++) { const p = clamp(g * (nv + 8) - i, 0, 1); if (p > 0) { const x = x0 + i * step; ctx.moveTo(x, 0); ctx.lineTo(x, VH * p) } }
    for (let i = 0; i < nh; i++) { const p = clamp(g * (nh + 8) - i, 0, 1); if (p > 0) { const y = i * step; ctx.moveTo(-OX / SC, y); ctx.lineTo(-OX / SC + (LW + 2 * OX / SC) * p, y) } } ctx.stroke(); if (g >= 1) drawSpiral(ctx) }
  // 1. студия
  if (t < 4.9) { ctx.globalAlpha = t > 4.3 ? (4.9 - t) / .6 : 1; writeText('Mikhail Game Studio', 360, cy - 40, 66, K, .5, 2.4); if (t > 2.9) drawStroke(ctx, [[150, cy + 2], [360, cy - 3], [570, cy + 3]], K, 3.5, 5, 1.5, 420 * clamp((t - 2.9) / .4, 0, 1));
    if (t > 3.1) { ctx.globalAlpha = Math.min(ctx.globalAlpha, (t - 3.1) / .5); text('представляет', 360, cy + 50, 34, GREY, 'center') } ctx.globalAlpha = 1 }
  // 2. капли чернил
  if (t > 5 && !tr.final) { const blA = t < 9.3 ? 1 : t < 21 ? .22 : clamp(.22 - (t - 21) * .1, 0, .22);
    for (const b of tr.blots || []) drawBlot(b, blA);
    if (t < 5.8) { const y = lerp(-60, cy - 20, (t - 5) / .8); dropShape(260, y, 2.2); ctx.fillStyle = K; ctx.fill() }
    if (t > 6.1 && t < 6.9) { const y = lerp(-60, cy - 20, (t - 6.1) / .8); dropIcon(460, y, 2.2) }
    if (t > 7.2 && t < 9.5) { ctx.globalAlpha = Math.min(1, (t - 7.2) * 2, (9.5 - t) * 2); title('чёрные', 260, cy + 110, 46, K, 240); title('синие', 460, cy + 110, 46, INK, 240); ctx.globalAlpha = 1 } }
  // 3. война
  if (t > 13.5 && t < 16) { ctx.globalAlpha = Math.min(1, (t - 13.5) * 3, (16 - t) * 1.2); title('ВОЙНА!', 360, cy - 230, 130, RED, 620, -.05); ctx.globalAlpha = 1 }
  if (!tr.final) {
    drawGround();
    if (t > 15.5) { const bp = clamp((t - 15.5) / 1.8, 0, 1) * BASE_FIG.L; ctx.save(); ctx.translate(100, cy + 470); ctx.scale(.75, .75); ctx.translate(-615, -1108); let rem = bp >= BASE_FIG.L ? Infinity : bp, tip = null;
      for (let k = 0; k < BASE_FIG.length && rem > 0; k++) { const s = BASE_FIG[k], r = drawStroke(ctx, s.p, s.c, s.w, k * 3.3, 1, rem === Infinity ? undefined : rem); if (rem !== Infinity) { rem -= r.used; tip = r.tip } } ctx.restore();
      if (tip) drawPen(100 + (tip[0] - 615) * .75, cy + 470 + (tip[1] - 1108) * .75, true) }
    const ents = tr.units.map(u => ({ y: u.y, u })).concat(tr.foes.filter(f => !f.dead).map(f => ({ y: f.y, f }))).sort((a, b) => a.y - b.y);
    for (const e of ents) { if (e.u) { const u = e.u; if (t < u.start) continue; const pr = clamp((t - u.start) / .9, 0, 1); const tip = drawFig(ctx, unitFig(u.k, 1), u.x, u.y, false, TS, u.seed + (pr >= 1 ? Math.floor(t * 5) : 0), .6, pr < 1 ? pr * u.L : undefined); if (tip) drawPen(tip[0], tip[1]) }
      else { const f = e.f; drawFig(ctx, EF[f.ty](f.ph), f.x, f.y - (f.tank ? 0 : Math.abs(Math.sin(f.ph)) * 2), true, f.tank ? 1.1 : 1, f.seed + Math.floor(t * 8), .9) } }
    drawFx();
  }
  // 4. название
  if (tr.final) {
    for (const b of tr.blots || []) if (b.t0 > 30) drawBlot(b, .9);
    drawFx();
    writeText('БИТВА В КЛЕТКУ', 360, cy - 70, 104, K, 30.3, 2.1);
    if (t > 32.6) { ctx.globalAlpha = Math.min(1, (t - 32.6) * 2); title('Checkered Battle', 360, cy + 10, 48, RED, 500); ctx.globalAlpha = 1 }
    if (t > 33) { const p1 = clamp((t - 33) / .9, 0, 1); drawFig(ctx, unitFig('rifle', 4), 230, cy + 200, false, 2, 3, .6, p1 < 1 ? p1 * unitFig('rifle', 4).L * 2 / TS : undefined); drawFig(ctx, EF.elite(t * 2), 500, cy + 200, true, 2, 4, .9) }
    if (t > 34.5) { ctx.globalAlpha = Math.min(1, (t - 34.5)); text('Mikhail Game Studio', 360, cy + 270, 28, GREY, 'center'); ctx.globalAlpha = 1 }
    if (t > 35.5) { ctx.globalAlpha = .5 + .5 * Math.sin(t * 4); text('Коснись, чтобы продолжить', 360, VH - 150, 28, K, 'center'); ctx.globalAlpha = 1 }
  }
  if (tr.flash > 0) { ctx.fillStyle = 'rgba(255,255,245,' + tr.flash + ')'; ctx.fillRect(-OX / SC, -OY / SC, W / SC, H / SC) }
  // субтитры
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
  if (tr.sub && t - tr.sub.t < 3.6) { ctx.globalAlpha = Math.min(1, (3.6 - (t - tr.sub.t)) * 2); fitF(tr.sub.s, 600, 28, FN); const w = ctx.measureText(tr.sub.s).width + 36; ctx.fillStyle = 'rgba(20,20,20,.72)'; ctx.fillRect(360 - w / 2, VH - 92, w, 48); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(tr.sub.s, 360, VH - 67); ctx.globalAlpha = 1 }
  smallBtn([488, 24 + SAFE, 668, 76 + SAFE], 'Пропустить ▶▶', K, endTrailer, 22);
  if (t > 35.5) addUI([-2000, 90, 3000, VH - 100], endTrailer);
}
