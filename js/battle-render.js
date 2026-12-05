"use strict";
// ======================================================
//  Отрисовка боя: база, бойцы, враги, эффекты, погода, интерфейс
// ======================================================
function baseT(c) { const b = G.base; c.translate(b.x, b.y); c.scale(b.s, b.s); c.translate(-615, -1108) }
function drawBase(prog) {
  const sx = G.baseShake > 0 ? (Math.random() - .5) * 14 * G.baseShake : 0; ctx.save(); ctx.translate(sx, 0); baseT(ctx);
  const full = prog === undefined, M = BASE_META;
  if (G.lv.noBase) { const bg = shopLv('bgun'); if (bg && full) drawFig(ctx, BASE_GUN(bg), 640, 1100, false, 1, 4, .6); ctx.restore(); return null }
  if (full || prog > 0) { ctx.globalAlpha = full ? 1 : Math.min(1, prog / 80); ctx.fillStyle = PAPER; ctx.beginPath(); BASE_FILL.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1 }
  if (full) { ctx.globalAlpha = .16; BASE_FIG.forEach((s, k) => drawStroke(ctx, s.p, s.c, s.w + 3, k * 3.3, 1)); ctx.globalAlpha = 1 }
  let rem = full ? Infinity : prog, tip = null;
  for (let k = 0; k < BASE_FIG.length; k++) { if (rem <= 0) break; const s = BASE_FIG[k]; const r = drawStroke(ctx, s.p, s.c, s.w, k * 3.3, 1, full ? undefined : rem); if (!full) { rem -= r.used; tip = r.tip } }
  if (full) {
    const x0 = M.flag[0], y0 = M.flag[1], pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x0 + u * 34, y0 + Math.sin(T * 6 - u * 4) * 3 * u]) } for (let i = 8; i >= 0; i--) { const u = i / 8; pts.push([x0 + u * 34, y0 + 20 + Math.sin(T * 6 - u * 4) * 3 * u]) }
    ctx.fillStyle = K; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x0 + 15, y0 + 10 + Math.sin(T * 6 - 1.8) * 1.3, 5, 0, 2 * P); ctx.stroke();
    if (M.light && Math.sin(T * 3) > .6) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(M.light[0], M.light[1], 3, 0, 2 * P); ctx.fill() }
    const bg = shopLv('bgun'); if (bg) drawFig(ctx, BASE_GUN(bg), M.gun[0], M.gun[1], false, 1, 4, .6);
  }
  ctx.restore();
  if (tip) { const b = G.base; return [b.x + (tip[0] - 615) * b.s, b.y + (tip[1] - 1108) * b.s] } return null
}
function drawTower(t) {
  ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.beginPath(); ctx.ellipse(t.x, t.y + 2, 26, 7, 0, 0, 2 * P); ctx.fill();
  const f = unitFig(t.k, t.lv);
  if (t.building) { const tip = drawFig(ctx, f, t.x, t.y, t.flip, TS, t.seed, .6, t.prog); if (tip) drawPen(tip[0], tip[1]) }
  else { const sx = t.stun > 0 ? Math.sin(T * 50) * 1.5 : 0, u = UNITS[t.k], k = t.shotAt != null && G.time != null ? (G.time - t.shotAt) / .22 : 9, dir = t.flip ? -1 : 1;
    if (k >= 0 && k < 1) { // анимация выстрела: метатели делают бросок, стрелки — отдача
      const thr = u.proj === 'knife' || u.proj === 'stone' || u.proj === 'spear' || u.proj === 'arrow' || u.proj === 'bolt' || u.lob;
      ctx.save(); ctx.translate(t.x, t.y);
      if (thr) ctx.rotate(dir * Math.sin(k * P) * .16); else ctx.translate(-dir * 4 * (1 - k), 0);
      drawFig(ctx, f, sx, 0, t.flip, TS, t.seed + Math.floor(T * 5), .7); ctx.restore();
      if (thr && u.muz) { const mx = t.x + dir * u.muz[0] * TS, my = t.y + u.muz[1] * TS; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = GREY; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx - dir * 14, my + 6, 18, dir > 0 ? -P * .9 : -P * .1, dir > 0 ? -P * .2 : -P * .8, dir < 0); ctx.stroke(); ctx.restore() } }
    else drawFig(ctx, f, t.x + sx, t.y, t.flip, TS, t.seed + Math.floor(T * 5), .7);
    if (t.stun > 0) { ctx.fillStyle = AMBER; ctx.strokeStyle = K; ctx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.1, x = t.x + Math.cos(a) * 14, y = t.y - 62 + Math.sin(a) * 4; ctx.beginPath(); for (let j = 0; j < 10; j++) { const b = -P / 2 + j * P / 5, q = j % 2 ? 2.2 : 5; ctx[j ? 'lineTo' : 'moveTo'](x + Math.cos(b) * q, y + Math.sin(b) * q) } ctx.closePath(); ctx.fill(); ctx.stroke() } }
    if (t.rateMul > 1 || t.dmgMul > 1) { ctx.fillStyle = t.dmgMul > 1 ? RED : INK; ctx.font = '700 16px ' + TF; ctx.textAlign = 'center'; ctx.fillText(t.dmgMul > 1 ? '⚔' : '⚡', t.x + 18, t.y - 54) } }
}
function drawEnemy(e) {
  const def = enemyDef(e.ty); let y = e.y, x = e.x;
  if (e.drop > 0 && ERA === 'fut') { const k = e.drop / 1.6; ctx.save(); if (e.fromAir) { ctx.globalAlpha = .25; ctx.fillStyle = CY; ctx.beginPath(); ctx.moveTo(x - 6, y - 320); ctx.lineTo(x + 6, y - 320); ctx.lineTo(x + 26, y); ctx.lineTo(x - 26, y); ctx.fill() }
    ctx.globalAlpha = Math.min(1, k * 2); ctx.strokeStyle = CY; ctx.lineWidth = 2.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y - 4 - i * 18 * (1 - k), 22 - i * 4, 6, 0, 0, 2 * P); ctx.stroke() } ctx.restore();
    ctx.globalAlpha = 1 - k; drawFig(ctx, enemyFig(e.ty, e.ph), x, y, e.flip, e.sc, e.seed, .9); ctx.globalAlpha = 1; return }
  if (e.drop > 0 && ERA === 'med' && !e.fromAir) { const k = e.drop / 1.6; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.strokeStyle = '#3f6212'; ctx.fillStyle = 'rgba(132,204,22,.35)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) { const bx = x - 24 + i * 12, by = y - 8 - Math.abs(Math.sin(i * 1.7)) * 10; ctx.beginPath(); ctx.arc(bx, by, 12, P, 2 * P); ctx.fill(); ctx.stroke() } ctx.restore(); ctx.globalAlpha = 1 - k; drawFig(ctx, enemyFig(e.ty, e.ph), x, y + k * 30, e.flip, e.sc, e.seed, .9); ctx.globalAlpha = 1; return }
  if (e.drop > 0 && ERA === 'med') { const k = e.drop / 1.6; y -= k * 260; ctx.save(); ctx.strokeStyle = BROWN; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y - 300); ctx.lineTo(x, y - 46); ctx.stroke(); ctx.restore() }
  else if (e.drop > 0) { const k = e.drop / 1.6; y -= k * 260; ctx.save(); ctx.strokeStyle = EN; ctx.lineWidth = 2.4; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x, y - 75, 26, P, 2 * P); ctx.fill(); ctx.stroke();
    for (const dx of [-26, -9, 9, 26]) { ctx.beginPath(); ctx.moveTo(x + dx, y - 75); ctx.lineTo(x, y - 40); ctx.stroke() } ctx.restore() }
  else if (e.boss && !e.air) y += Math.sin(T * 40) * .8; else if (!e.air && !e.veh) y -= Math.abs(Math.sin(e.ph)) * 2;
  if (e.air) { ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.beginPath(); ctx.ellipse(x, y + 150, 70 * e.sc, 12, 0, 0, 2 * P); ctx.fill() }
  else { ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.beginPath(); ctx.ellipse(x, e.y + 3, (e.veh ? 40 : 12) * e.sc, (e.veh ? 7 : 4), 0, 0, 2 * P); ctx.fill() }
  const fogA = (G.weather === 'fog' || G.weather === 'smog') ? 1 - G.w * .45 : 1; ctx.globalAlpha = fogA;
  drawFig(ctx, enemyFig(e.ty, e.ph), x, y, e.flip, e.sc, e.seed + Math.floor(T * 8) * 3.1, .9, undefined, e.hit > 0 ? RED : undefined);
  if (def.flamer) { const fx0 = x + (e.flip ? -28 : 28) * e.sc, fy0 = y - 27 * e.sc, s = 1 + Math.sin(T * 30) * .3; ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(fx0, fy0, 2.5 * s, 0, 2 * P); ctx.fill() }
  if (def.aura) { ctx.strokeStyle = 'rgba(29,78,216,.35)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 20, 130, 0, 2 * P); ctx.stroke(); ctx.setLineDash([]) }
  ctx.globalAlpha = 1;
  if (e.hp < e.max && !e.boss) { const w = e.veh ? 44 : 28, by = y - (e.veh ? 50 : 62) * e.sc; ctx.fillStyle = '#fff'; ctx.fillRect(x - w / 2, by, w, 5); ctx.fillStyle = RED; ctx.fillRect(x - w / 2, by, w * Math.max(0, e.hp / e.max), 5); ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.strokeRect(x - w / 2, by, w, 5) }
  if (e.burnT > 0) { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(x + rr(-3, 3), y - 40 * e.sc, 3, 0, 2 * P); ctx.fill() }
}
function drawGround() {
  for (const q of G.ground) { const a = Math.min(1, q.life / 3);
    if (q.k === 'stain') { ctx.globalAlpha = a * .8; ctx.fillStyle = ERA === 'fut' ? '#334155' : BLOOD; ctx.beginPath(); q.pts.forEach((p, i) => i ? ctx.lineTo(q.x + p[0], q.y + p[1]) : ctx.moveTo(q.x + p[0], q.y + p[1])); ctx.closePath(); ctx.fill(); for (const d of q.dots) { ctx.beginPath(); ctx.arc(q.x + d[0], q.y + d[1], d[2], 0, 2 * P); ctx.fill() } }
    else if (q.k === 'scorch') { ctx.globalAlpha = a * .5; ctx.strokeStyle = K; ctx.lineWidth = 1.6; for (let i = 0; i < 14; i++) { const an = i / 14 * 2 * P + q.seed, r1 = q.s * .25, r2 = q.s * (.7 + .3 * Math.sin(i * 3 + q.seed)); ctx.beginPath(); ctx.moveTo(q.x + Math.cos(an) * r1, q.y + Math.sin(an) * r1 * .45); ctx.lineTo(q.x + Math.cos(an) * r2, q.y + Math.sin(an) * r2 * .45); ctx.stroke() }
      ctx.fillStyle = 'rgba(30,30,30,.35)'; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.s * .45, q.s * .2, 0, 0, 2 * P); ctx.fill() }
    else if (q.k === 'stuck') { ctx.globalAlpha = a; ctx.strokeStyle = K; ctx.lineWidth = 1.8; const dx = Math.cos(q.a) * 12, dy = Math.sin(q.a) * 12; ctx.beginPath(); ctx.moveTo(q.x - dx, q.y - dy - 8); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(q.x - dx, q.y - dy - 8); ctx.lineTo(q.x - dx * .7, q.y - dy * .7 - 10); ctx.stroke() }
    else if (q.k === 'wreck') { ctx.globalAlpha = a; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(.06); drawFig(ctx, enemyFig(q.ty, q.ph), 0, 0, q.flip, q.sc || 1, 3, 1.2, undefined, '#333'); ctx.restore() } }
  ctx.globalAlpha = 1;
  for (const m of G.mines) { if (ERA === 'med') { ctx.strokeStyle = '#555'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(m.x, m.y, 10, 4, 0, 0, 2 * P); ctx.stroke(); ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx[i ? 'lineTo' : 'moveTo'](m.x - 9 + i * 2.25, m.y - 2 - (i % 2) * 5); ctx.stroke(); continue } ctx.fillStyle = '#444'; ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(m.x, m.y, 8, 4, 0, 0, 2 * P); ctx.fill(); ctx.stroke(); if (Math.sin(T * 6 + m.x) > .5) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(m.x, m.y - 2, 1.8, 0, 2 * P); ctx.fill() } }
}
function drawFx() {
  for (const f of G.fx) { const k = f.max ? Math.max(0, f.life / f.max) : 1; ctx.globalAlpha = 1;
    switch (f.k) {
      case 'tr': ctx.globalAlpha = k; ctx.strokeStyle = f.col || K; ctx.lineWidth = f.w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(f.x1, f.y1); ctx.stroke(); break;
      case 'fl': ctx.fillStyle = 'rgba(255,220,90,.9)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .45, 0, 2 * P); ctx.fill(); ctx.strokeStyle = AMBER; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = f.a + i * P / 3; ctx.moveTo(f.x + Math.cos(a) * 3, f.y + Math.sin(a) * 3); ctx.lineTo(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r) } ctx.stroke(); break;
      case 'fall': { const age = f.max - f.life, u = Math.min(1, age / .28), ang = (f.flip ? 1 : -1) * 1.45 * u * u; ctx.globalAlpha = Math.min(1, f.life / .5); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(ang); drawFig(ctx, enemyFig(f.ty, f.ph), 0, 0, f.flip, f.sc, f.seed, .9); ctx.restore(); break }
      case 'p': switch (f.t) {
        case 'ink': ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 2 * P); ctx.fill(); break;
        case 'blood': ctx.fillStyle = ERA === 'fut' ? '#334155' : BLOOD; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 2 * P); ctx.fill(); break;
        case 'fire': { const u = 1 - k; ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = u < .25 ? '#fff3b0' : u < .5 ? '#fbbf24' : u < .75 ? '#f97316' : '#b91c1c'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.5 + k * .7), 0, 2 * P); ctx.fill(); break }
        case 'smoke': ctx.globalAlpha = k * .55; ctx.fillStyle = 'rgba(90,90,90,.35)'; ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + (1 - k) * 1.6), 0, 2 * P); ctx.fill(); ctx.stroke(); break;
        case 'debris': ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.globalAlpha = Math.min(1, k * 2); ctx.strokeStyle = K; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-f.r, 0); ctx.lineTo(f.r, 0); ctx.lineTo(f.r * .4, f.r * .6); ctx.stroke(); ctx.restore(); break;
        case 'spark': ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * .03, f.y - f.vy * .03); ctx.stroke(); break;
        case 'shell': ctx.fillStyle = '#b8860b'; ctx.fillRect(f.x - 1.5, f.y - 1, 3, 2); break;
        case 'heal': ctx.globalAlpha = k; ctx.strokeStyle = GREEN; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x - f.r, f.y); ctx.lineTo(f.x + f.r, f.y); ctx.moveTo(f.x, f.y - f.r); ctx.lineTo(f.x, f.y + f.r); ctx.stroke(); break;
        case 'inkspark': ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, 2 * P); ctx.fill(); break } break;
      case 'ring': ctx.globalAlpha = k; ctx.strokeStyle = K; ctx.lineWidth = 3 * k + 1; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.R * (1 - k), f.R * (1 - k) * .55, 0, 0, 2 * P); ctx.stroke(); break;
      case 'flash': ctx.globalAlpha = k; ctx.fillStyle = '#fff7c2'; ctx.beginPath(); ctx.arc(f.x, f.y, f.R, 0, 2 * P); ctx.fill(); break;
      case 'beam': { const a = f.life / f.max; ctx.save(); ctx.globalAlpha = a * .35; ctx.strokeStyle = f.col; ctx.lineWidth = f.w * 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(f.x1, f.y1); ctx.stroke();
        ctx.globalAlpha = a; ctx.lineWidth = f.w; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = f.w * .4; ctx.stroke(); ctx.restore(); break }
      case 'arw': { const u = Math.min(1, f.t / f.dur), x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * P) * (f.kind === 'stone' || f.kind === 'knife' ? 18 : 8), a = Math.atan2(f.y1 - f.y0, f.x1 - f.x0) - Math.cos(u * P) * .25;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = K; ctx.fillStyle = K; ctx.lineCap = 'round';
        if (f.kind === 'plasma' || f.kind === 'pulse') { ctx.fillStyle = f.kind === 'plasma' ? '#a855f7' : CY; ctx.globalAlpha = .4; ctx.beginPath(); ctx.ellipse(0, 0, f.kind === 'plasma' ? 9 : 8, f.kind === 'plasma' ? 7 : 3, 0, 0, 2 * P); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, f.kind === 'plasma' ? 4 : 5, f.kind === 'plasma' ? 4 : 1.4, 0, 0, 2 * P); ctx.fill() }
        else if (f.kind === 'stone' || f.kind === 'ball') { ctx.beginPath(); ctx.arc(0, 0, f.kind === 'ball' ? 4.5 : 3.2, 0, 2 * P); ctx.fill() }
        else if (f.kind === 'knife') { ctx.rotate(f.t * 26); ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(12, 0); ctx.stroke(); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(13, 0); ctx.lineTo(-2, 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = BROWN; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-3, 0); ctx.stroke() }
        else { const L = f.kind === 'spear' ? 30 : f.kind === 'bolt' ? 16 : 22; ctx.lineWidth = f.kind === 'spear' ? 3.2 : 2; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(-5, -3.5); ctx.lineTo(-5, 3.5); ctx.closePath(); ctx.fill();
          if (f.kind === 'arrow') { ctx.strokeStyle = RED; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L - 4, -4); ctx.moveTo(-L, 0); ctx.lineTo(-L - 4, 4); ctx.stroke() } }
        ctx.restore(); break }
      case 'shell2': case 'dyn': if (ERA === 'fut') { const u = f.t / f.dur, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * P) * 40; ctx.fillStyle = 'rgba(37,99,235,.35)'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 2 * P); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 2 * P); ctx.fill(); break }
      if (ERA === 'med') { const u = f.t / f.dur, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * P) * 40; ctx.fillStyle = f.k === 'dyn' ? BROWN : '#555'; ctx.strokeStyle = K; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, f.k === 'dyn' ? 5 : 6, 0, 2 * P); ctx.fill(); ctx.stroke(); if (f.k === 'dyn') { ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x + 3, y - 6, 2.2, 0, 2 * P); ctx.fill() } break }
      { const u = f.t / f.dur, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * P) * 40; if (f.k === 'dyn') { ctx.fillStyle = RED; ctx.fillRect(x - 4, y - 2, 8, 4); ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x + 5, y - 3, 2, 0, 2 * P); ctx.fill() } else { ctx.fillStyle = K; ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * P); ctx.fill() } break }
      case 'lob': { const u = f.t / f.dur, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * P) * (f.dur > 1 ? 260 : 110); const pj = f.u && f.u.proj; if (pj === 'pot') { ctx.fillStyle = BROWN; ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 7, 6, 0, 0, 2 * P); ctx.fill(); ctx.stroke(); ctx.fillRect(x - 3, y - 9, 6, 4); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x + 2, y - 11, 2.5 + Math.random() * 1.5, 0, 2 * P); ctx.fill() }
        else if (pj === 'rock') { ctx.save(); ctx.translate(x, y); ctx.rotate(f.t * 8); ctx.fillStyle = '#9ca3af'; ctx.strokeStyle = K; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(-3, -8); ctx.lineTo(6, -6); ctx.lineTo(9, 2); ctx.lineTo(3, 8); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore() }
        else { ctx.fillStyle = K; ctx.beginPath(); ctx.arc(x, y, f.big ? 5 : 4, 0, 2 * P); ctx.fill() } if (Math.random() < .5) part({ t: 'smoke', x, y, vx: 0, vy: 0, g: 0, r: 3, life: .4 }); break }
      case 'bomb': if (ERA === 'med') { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(f.x, f.y, 7, 0, 2 * P); ctx.fill(); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(f.x, f.y, 3.5, 0, 2 * P); ctx.fill(); if (Math.random() < .6) part({ t: 'fire', x: f.x, y: f.y - 4, vx: 0, vy: -30, g: 0, r: 5, life: .3 }); break } ctx.fillStyle = K; ctx.beginPath(); ctx.ellipse(f.x, f.y, 4, 7, 0, 0, 2 * P); ctx.fill(); break;
      case 'bolt': { ctx.globalAlpha = k; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.beginPath(); let x = f.x + 40, y = -50; ctx.moveTo(x, y); const r = mulberry(f.seed * 1000 | 0); while (y < f.y) { x += (r() - .5) * 50; y += 40; ctx.lineTo(x, Math.min(y, f.y)) } ctx.stroke(); ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.stroke(); break }
      case 'txt': { const s = Tx(f.s); ctx.globalAlpha = Math.min(1, k * 2); ctx.font = '700 ' + f.size + 'px ' + TF; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.strokeText(s, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(s, f.x, f.y); break }
      case 'drop': { const u = Math.min(1, f.t / f.dur), e = u * u * (3 - 2 * u), I = G.inkIcon, cx = (f.x0 + I[0]) / 2, cy = Math.min(f.y0, I[1]) - 120, x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * cx + e * e * I[0], y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * cy + e * e * I[1]; dropIcon(x, y, .85); break }
      case 'gdrop': { let x = f.x, y = f.y; if (!f.landed) { const u = f.t / f.fall; x = f.x0 + (f.x - f.x0) * u; y = f.y0 + (f.y - f.y0) * u - Math.sin(u * P) * 70 } const left = f.life - f.t; if (left < 2 && Math.floor(f.t * 8) % 2) break;
        if (f.landed) { const pr = (f.t * 1.4) % 1; ctx.strokeStyle = 'rgba(30,58,138,' + (1 - pr) * .7 + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 6, 10 + pr * 16, 4 + pr * 6, 0, 0, 2 * P); ctx.stroke(); ctx.fillStyle = 'rgba(30,58,138,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 7, 10, 3.5, 0, 0, 2 * P); ctx.fill() }
        dropIcon(x, y - (f.landed ? Math.abs(Math.sin(f.t * 4)) * 3 : 0), 1.15); break }
      case 'er': { const t = f.t; ctx.globalAlpha = k; drawFig(ctx, unitFig(t.k, t.lv), t.x, t.y, t.flip, TS, t.seed, .7); ctx.fillStyle = '#c9a2a2'; for (let i = 0; i < 8; i++) { const a = i * .8, r = (1 - k) * 40; ctx.fillRect(t.x + Math.cos(a) * r, t.y - 20 + Math.sin(a) * r * .6 + (1 - k) * 20, 4, 3) } break }
    } }
  ctx.globalAlpha = 1;
}
// погода поверх поля
const nightCv = document.createElement('canvas');
function drawWeather() {
  const t = G.weather, w = G.w; if (!t || w <= 0) return;
  if (t === 'sand') { ctx.fillStyle = 'rgba(214,180,120,' + .22 * w + ')'; ctx.fillRect(-OX / SC, -OY / SC, W / SC, H / SC); ctx.strokeStyle = 'rgba(140,100,50,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const q of G.wp) { ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + q.s, q.y + q.s * .08) } ctx.stroke() }
  if (t === 'rain' || t === 'storm') { ctx.fillStyle = 'rgba(70,90,120,' + .12 * w + ')'; ctx.fillRect(-OX / SC, -OY / SC, W / SC, H / SC); ctx.strokeStyle = 'rgba(40,70,140,.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const q of G.wp) { ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + q.s * .12, q.y + q.s) } ctx.stroke() }
  if (t === 'snow' || t === 'blizzard') { if (t === 'blizzard') { ctx.fillStyle = 'rgba(230,238,250,' + .25 * w + ')'; ctx.fillRect(-OX / SC, -OY / SC, W / SC, H / SC) } ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(60,80,120,.6)'; ctx.lineWidth = 1; for (const q of G.wp) { ctx.beginPath(); ctx.arc(q.x + Math.sin(q.a * 2) * 6, q.y, q.s, 0, 2 * P); ctx.fill(); ctx.stroke() } }
  if (t === 'fog' || t === 'smog') { const col = t === 'fog' ? '245,247,250' : '170,175,150'; for (const q of G.wp) { const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.s); g.addColorStop(0, 'rgba(' + col + ',' + .55 * w + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.fillRect(q.x - q.s, q.y - q.s, q.s * 2, q.s * 2) } if (t === 'smog') { ctx.fillStyle = 'rgba(120,125,90,' + .12 * w + ')'; ctx.fillRect(-OX / SC, -OY / SC, W / SC, H / SC) } }
  if (t === 'night') {
    if (nightCv.width !== cv.width || nightCv.height !== cv.height) { nightCv.width = cv.width; nightCv.height = cv.height }
    const c = nightCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, nightCv.width, nightCv.height); c.fillStyle = 'rgba(10,15,40,' + .55 * w + ')'; c.fillRect(0, 0, nightCv.width, nightCv.height);
    c.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); c.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
    for (const t of G.towers) hole(t.x, t.y - 20, 70); hole(G.baseC[0], G.baseC[1], 130); for (const f of G.fx) { if (f.k === 'fl') hole(f.x, f.y, 90); if (f.k === 'flash') hole(f.x, f.y, f.R * 2.5); if (f.k === 'p' && f.t === 'fire') hole(f.x, f.y, 40) }
    c.globalCompositeOperation = 'source-over'; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(nightCv, 0, 0); ctx.restore()
  }
}
function drawRange(x, y, r, col) { ctx.save(); ctx.setLineDash([8, 8]); ctx.lineDashOffset = -T * 20; ctx.strokeStyle = col; ctx.globalAlpha = .65; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * P); ctx.stroke(); ctx.globalAlpha = .06; ctx.fillStyle = col; ctx.fill(); ctx.restore() }
function drawGhost() { const g = G.ghost; if (!g || !G.sel) return; const u = UNITS[G.sel], ok = g.ok && g.rich, st = unitStats(G.sel, 1); if (st.r && st.r < 1000) drawRange(g.x, g.y - 20, st.r * weatherMod('rng'), ok ? K : RED);
  ctx.globalAlpha = .4; drawFig(ctx, unitFig(G.sel, 1), g.x, g.y, g.x > 360, TS, 1, .5); ctx.globalAlpha = 1;
  if (!ok) { drawStroke(ctx, [[g.x - 18, g.y - 48], [g.x + 18, g.y - 8]], RED, 4, 1, 1); drawStroke(ctx, [[g.x + 18, g.y - 48], [g.x - 18, g.y - 8]], RED, 4, 2, 1) } drawPen(g.x + 4, g.y - 6) }
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
function popupRects(t) { let y = t.y - 158; if (y < 120 + SAFE) y = t.y + 46; const x = Math.max(50, Math.min(t.x - 75, 552)); return { up: [x, y, x + 72, y + 58], del: [x + 80, y, x + 152, y + 58] } }
function drawPopup() {
  const t = G.popup; if (!t || G.phase !== 'play') return; const st = unitStats(t.k, t.lv); if (st.r && st.r < 1000) drawRange(t.x, t.y - 20, st.r * (UNITS[t.k].support ? 1 : weatherMod('rng')), K); const R = popupRects(t);
  { const nm = Tx(UNITS[t.k].name) + ' ' + ROMAN[t.lv] + (t.kills ? ' · ✝' + t.kills : ''); fitF(nm, 300, 20, FN); const nw = ctx.measureText(nm).width, nx = clamp(R.up[0] + 76, 50 + nw / 2, 712 - nw / 2), ny = R.up[1] > t.y ? R.up[3] + 16 : R.up[1] - 14; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(nx - nw / 2 - 6, ny - 12, nw + 12, 24); ctx.textAlign = 'center'; ctx.fillStyle = K; ctx.fillText(nm, nx, ny) }
  drawUnitStats(t);
  if (t.k === 'hero') { mbox(R.up, GOLD, 2.5, '#fff', 3); text('ГЕРОЙ', R.up[0] + 36, R.up[1] + 29, 19, GOLD, 'center', 66) }
  else if (t.lv < G.maxLv) { const c = upCost(t.k, t.lv), can = G.ink >= c; mbox(R.up, can ? GREEN : GREY, 3, '#fff', 3); text('▲ ' + ROMAN[t.lv + 1], R.up[0] + 36, R.up[1] + 19, 22, can ? GREEN : GREY, 'center'); dropIcon(R.up[0] + 16, R.up[1] + 41, .65); text(c, R.up[0] + 44, R.up[1] + 42, 22, can ? K : GREY, 'center'); addUI(R.up, () => upgrade(t)) }
  else { mbox(R.up, GREY, 2.5, '#fff', 3); text(t.lv >= 4 ? 'МАКС' : Tx('макс ') + ROMAN[t.lv], R.up[0] + 36, R.up[1] + 29, 19, GREY, 'center', 66) }
  mbox(R.del, RED, 3, '#fff', 4); text('✕ стереть', R.del[0] + 36, R.del[1] + 19, 17, RED, 'center'); text('+' + Math.floor(t.spent / 2), R.del[0] + 46, R.del[1] + 42, 22, K, 'center'); dropIcon(R.del[0] + 18, R.del[1] + 41, .65); addUI(R.del, () => erase(t))
}
function drawHUD() {
  if (G.lv.noBase) { ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fillRect(20, 26, 680, G.enemies.some(e => e.boss) ? 112 : 64) }
  ctx.textBaseline = 'middle'; let x = 44; const s1 = 'HP: ' + G.hp + '/' + G.maxHp; text(s1, x, 58, 29, G.hp <= G.maxHp / 4 ? RED : K); ctx.font = '29px ' + FN; x += ctx.measureText(s1).width + 18; heart(x, 57, 1.1, G.hp < G.maxHp); x += 28;
  const s2 = Tx('ЧЕРНИЛА: '); text(s2, x, 58, 29); ctx.font = '29px ' + FN; x += ctx.measureText(s2).width; const b = 1 + G.inkBump * .25; ctx.save(); ctx.translate(x, 58); ctx.scale(b, b); text(Math.round(G.inkShown), 0, 0, 29, INK); ctx.restore();
  ctx.font = '29px ' + FN; x += ctx.measureText(String(Math.round(G.inkShown))).width * b + 16; G.inkIcon = [x, 56]; dropIcon(x, 56, 1); x += 26; text(Tx('ВОЛНА ') + G.wave + (G.endless ? ' · ∞' : '/' + G.waves.length), x, 58, 29, K, 'left', 625 - x);
  const pr = [640, 26, 700, 86]; mbox(pr, K, 3.2, 'rgba(255,255,255,.6)', 7); ctx.fillStyle = K; ctx.fillRect(658, 41, 8, 30); ctx.fillRect(674, 41, 8, 30); addUI(pr, () => { if (G.phase === 'play') { G.phase = 'pause'; G.popup = null; G.sel = null } });
  bgStroke(ctx, [[24, 94], [230, 95], [460, 93], [622, 95]], K, 3, 4, 1);
  const wd = WEATHER[G.weather]; if (wd && G.w > 0 && !wd.cosmetic) { ctx.globalAlpha = .5 + .5 * G.w; mbox([598, 102, 700, 138], INK, 2, 'rgba(255,255,255,.85)', 5); text(wd.icon + ' ' + Math.round(G.w * 100) + '%', 649, 121, 20, INK, 'center', 96); ctx.globalAlpha = 1 }
}
function slotLayout() { const n = G.squad.length, x0 = 312, w = Math.min(112, (712 - x0) / n); return G.squad.map((k, i) => [x0 + i * w + 2, 1132, x0 + (i + 1) * w - 4, 1232]) }
function drawBottom() {
  ctx.save(); ctx.translate(0, DY); UIDY = DY; drawBottomInner(); ctx.restore(); UIDY = 0
}
function drawBottomInner() {
  bgStroke(ctx, [[306, 1120], [540, 1118], [714, 1119]], K, 3, 5, 1); bgStroke(ctx, [[306, 1120], [307, 1200], [306, 1276]], K, 3, 6, 1);
  const sk = hasSkills(), br = sk ? [44, 1132, 296, 1196] : [44, 1138, 296, 1236], bc = (br[1] + br[3]) / 2;
  if (!G.waveRun && G.wave < G.waves.length && G.endT <= 0) { const pulse = 1 + Math.sin(T * 5) * .03; ctx.save(); ctx.translate(170, bc); ctx.scale(pulse, pulse); ctx.translate(-170, -bc);
    mbox(br, K, 4, 'rgba(255,255,255,.75)', 9); mbox([br[0] + 6, br[1] + 6, br[2] - 6, br[3] - 6], K, 1.8, null, 12); fitF(Tx('НАЧАТЬ ВОЛНУ!'), 220, sk ? 38 : 44, TF, '700'); ctx.textAlign = 'center'; ctx.fillStyle = K; ctx.fillText(Tx('НАЧАТЬ ВОЛНУ!'), 170, bc + 3); ctx.restore(); addUI(br, startWave) }
  else if (G.waveRun) { mbox(br, K, 3.5, 'rgba(255,255,255,.65)', 9); const sl = (G.spd > 1 ? '▶▶' : '▶') + Tx(' СКОРОСТЬ ×') + G.spd; fitF(sl, 220, sk ? 36 : 42, TF, '700'); ctx.textAlign = 'center'; ctx.fillStyle = G.spd > 1 ? RED : K; ctx.fillText(sl, 170, bc + 3); addUI(br, () => { G.spd = G.spd > 1 ? 1 : 2 }) }
  if (sk) drawSkills(); else { const hs = Tx(G.waveRun ? 'Тапай по каплям чернил на карте!' : 'Нажми на бойца — улучшить/стереть'); fitF(hs, 250, 19, FN); ctx.textAlign = 'center'; ctx.fillStyle = GREY; ctx.fillText(hs, 170, 1260) }
  slotLayout().forEach((r, i) => { const k = G.squad[i], u = UNITS[k], on = G.sel === k, rich = G.ink >= u.cost, w = r[2] - r[0];
    ctx.globalAlpha = rich || on ? 1 : .4; mbox(r, on ? AMBER : K, on ? 4.5 : 3, on ? '#fff5d1' : 'rgba(255,255,255,.75)', 20 + i);
    const nm = shortName(u); fitF(nm, w - 6, 16, FN); ctx.textAlign = 'center'; ctx.fillStyle = K; ctx.fillText(nm, (r[0] + r[2]) / 2, r[1] + 14);
    const f = unitFig(k, 1), s = Math.min(.95, (w - 10) / f.bw, 62 / f.bh); drawFig(ctx, f, (r[0] + r[2]) / 2 - f.cx * s, r[1] + 92, false, s, 7 + i, .4);
    if (u.air) { ctx.font = '14px ' + FN; ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText('✈', r[2] - 4, r[3] - 8) }
    dropIcon((r[0] + r[2]) / 2 - 14, 1258, .7); text(u.cost, (r[0] + r[2]) / 2 - 2, 1259, 22, rich ? K : RED, 'left'); ctx.globalAlpha = 1;
    addUI([r[0], r[1], r[2], 1275], () => { G.sel = G.sel === k ? null : k; G.popup = null }) });
}
function drawTopInfo() {
  const boss = G.enemies.find(e => e.boss);
  if (boss) { const pulse = .5 + .5 * Math.sin(T * 8); text(Tx(BOSSES[boss.ty].name), 30, 124, 22, RED, 'left', 150); ctx.fillStyle = '#fff'; ctx.fillRect(185, 114, 400, 18); ctx.fillStyle = RED; ctx.fillRect(185, 114, 400 * Math.max(0, boss.hp / boss.max), 18); mbox([185, 114, 585, 132], K, 2.5, null, 3);
    ctx.globalAlpha = pulse; text(ERA === 'med' ? '⚠ не подпускай к замку!' : ERA === 'ww2' ? '⚠ не дай доехать до базы!' : '⚠ не подпускай к базе!', 360, 152, 20, RED, 'center'); ctx.globalAlpha = 1; return }
  let h = null;
  if (G.sel) h = Tx(UNITS[G.sel].name) + Tx(': веди пальцем по карте и отпусти');
  else if (!G.picked && G.fx.some(f => f.k === 'gdrop')) h = 'Капли упали на карту — тапни, чтобы собрать!';
  else if (!G.towers.length && !G.waveRun) h = 'Выбери бойца внизу и нарисуй его у дороги';
  else if (!G.waveRun && G.wave < G.waves.length && G.endT <= 0) h = 'Готов? Жми «НАЧАТЬ ВОЛНУ!»';
  if (h) { h = Tx(h); fitF(h, 560, 24, FN); const w = ctx.measureText(h).width + 30; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(330 - w / 2, 106, w, 36); mbox([330 - w / 2, 106, 330 + w / 2, 142], GREY, 1.8, null, 2); ctx.textAlign = 'center'; ctx.fillStyle = K; ctx.fillText(h, 330, 125) }
}
function drawBanner() { const b = G.banner; if (!b) return; const btx = Tx(b.text), bsub = Tx(b.sub); const k = b.t / b.dur, a = k < .1 ? k / .1 : k > .75 ? (1 - k) / .25 : 1, s = k < .1 ? .6 + 4 * k : 1;
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(360, VH * .41); ctx.rotate(-.04); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fitF(btx, 640, 92, TF, '700'); ctx.lineWidth = 12; ctx.strokeStyle = '#fff'; ctx.strokeText(btx, 0, 0); ctx.fillStyle = b.col; ctx.fillText(btx, 0, 0);
  const w = Math.min(520, btx.length * 40); drawStroke(ctx, [[-w / 2, 44], [0, 40], [w / 2, 46]], b.col, 4, b.text.length, 2);
  if (bsub) { fitF(bsub, 640, 32, FN); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.strokeText(bsub, 0, 86); ctx.fillStyle = K; ctx.fillText(bsub, 0, 86) } ctx.restore() }
function drawIntro() {
  const t = G.introT; let tip = null;
  if (t < 3.4) { const k1 = Math.min(1, t / 1.7), k2 = Math.max(0, Math.min(1, (t - 1.7) / 1.7)); const a = bgStroke(ctx, G.RL, K, 3.6, 3, .4, G.EL * k1); tip = a.tip; if (k2 > 0) { const b = bgStroke(ctx, G.RR, K, 3.6, 9, .4, G.EL * k2); tip = b.tip } }
  else { roadFill(ctx, Math.min(1, (t - 3.4) / .4)); bgStroke(ctx, G.RL, K, 3.6, 3, .4); bgStroke(ctx, G.RR, K, 3.6, 9, .4) }
  if (t >= 3.8 && !G.lv.noBase) { const bp = Math.min(1, (t - 3.8) / 1.8) * BASE_FIG.L; const bt = drawBase(bp >= BASE_FIG.L ? undefined : bp); if (bp < BASE_FIG.L) tip = bt }
  if (tip && t < 5.6) drawPen(tip[0], tip[1], true);
  ctx.save(); ctx.globalAlpha = .6 + .4 * Math.sin(T * 4); text('коснись, чтобы пропустить', 360, VH - 100, 24, GREY, 'center'); ctx.restore();
  title(Tx('Уровень ') + G.n + ' · ' + Tx(G.lv.name), 360, 140 + SAFE, 60, K, 620, -.03);
  addUI([-1000, -1000, 3000, 3000], endIntro)
}
function battleRender() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(G.phase === 'intro' || G.phase === 'tut' ? G.bgA : G.bgB, 0, 0);
  const sh = G.shake, sx = sh > 0 ? (Math.random() - .5) * 16 * sh : 0, sy = sh > 0 ? (Math.random() - .5) * 16 * sh : 0;
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * (OX + sx * SC), DPR * (OY + sy * SC)); ctx.textBaseline = 'middle'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (G.phase === 'tut') { drawWeather(); drawTutorial(); return }
  if (G.phase === 'intro') { drawWeather(); drawIntro(); return }
  drawGround(); if (G.blots) drawBlots(); drawBase();
  const ents = G.towers.map(o => ({ y: o.y, t: 1, o })).concat(G.enemies.filter(e => !e.air).map(o => ({ y: o.y, t: 0, o }))).sort((a, b) => a.y - b.y);
  for (const e of ents) e.t ? drawTower(e.o) : drawEnemy(e.o);
  drawFx(); for (const e of G.enemies) if (e.air) drawEnemy(e);
  drawWeather(); if (G.flash > 0) { ctx.fillStyle = 'rgba(255,255,240,' + G.flash + ')'; ctx.fillRect(-OX / SC, -OY / SC, W / SC, H / SC) }
  drawGhost(); drawPopup();
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
  ctx.save(); ctx.translate(0, SAFE); UIDY = SAFE; drawTopInfo(); drawHUD(); ctx.restore(); UIDY = 0; G.inkIcon[1] += SAFE; drawBottom(); drawBanner();
  if (G.phase === 'pause') drawPause(); else if (G.phase === 'win') drawWin(); else if (G.phase === 'lose') drawLose();
}
