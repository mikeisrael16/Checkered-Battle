"use strict";
// ======================================================
//  Битва в Клетку — ядро: холст, утилиты, рисование фломастером
// ======================================================
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const LW = 720, LH = 1280, P = Math.PI;
const K = '#161616', EN = '#1d4ed8', ENL = '#8fb0f4', BLOOD = '#c81e1e', RED = '#dc2626', GREY = '#6b7280',
  BROWN = '#8b5a2b', INK = '#1e3a8a', PAPER = '#f8f9f7', AMBER = '#f59e0b', GREEN = '#15803d', GOLD = '#d4a017';
const FN = "Neucha, Caveat, 'Comic Sans MS', cursive", TF = "Caveat, Neucha, 'Comic Sans MS', cursive";
let W, H, DPR, SC, OX, OY, T = 0;
// VH — видимая логическая высота (на длинных телефонах больше 1280), DY = VH-1280, MS — масштаб карты боя
let VH = 1280, DY = 0, MS = 1, UIDY = 0, SAFE = 0;  // SAFE — отступ сверху под камеру/вырез экрана

// ---------- утилиты ----------
const rr = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
function jit(s, i) { const x = Math.sin(s * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x) - .5 }
function circ(cx, cy, r, n) { n = n || 14; const a = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 * P; a.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]) } return a }
function ell(cx, cy, rx, ry, n) { n = n || 14; const a = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 * P; a.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]) } return a }
function arc(cx, cy, r, a0, a1, n) { n = n || 10; const a = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; a.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]) } return a }
function ln(a, b, c, d) { return [[a, b], [c, d]] }
function rc(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]] }
function hatch(x0, y0, x1, y1, g) { const h = y1 - y0, o = []; for (let k = x0 - h; k < x1; k += g) { const xs = Math.max(x0, k), xe = Math.min(x1, k + h); if (xe - xs > 1) o.push([[xs, y1 - (xs - k)], [xe, y1 - (xe - k)]]) } return o }
// фигура = список штрихов
function F() { const f = []; f.add = (p, c, w) => { f.push({ p, c, w: w || 3 }); return f }; f.hat = (arr, c, w) => { arr.forEach(p => f.push({ p, c, w: w || 1.6 })); return f }; return f }
function figLen(f) { let L = 0; for (const s of f) for (let i = 1; i < s.p.length; i++) L += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]); return L }

// штрих фломастера с дрожанием; limit — сколько пикселей нарисовать (эффект рисования)
function drawStroke(c, pts, col, w, seed, amp, limit) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  let px = pts[0][0] + jit(seed, 0) * amp, py = pts[0][1] + jit(seed, 1) * amp; c.moveTo(px, py); let used = 0, tip = [px, py];
  for (let i = 1; i < pts.length; i++) {
    let x = pts[i][0] + jit(seed, i * 2) * amp, y = pts[i][1] + jit(seed, i * 2 + 1) * amp; const d = Math.hypot(x - px, y - py);
    if (limit !== undefined && used + d > limit) { const f = (limit - used) / (d || 1); x = px + (x - px) * f; y = py + (y - py) * f; c.lineTo(x, y); c.stroke(); return { used: limit, tip: [x, y] } }
    c.lineTo(x, y); used += d; px = x; py = y; tip = [x, y]
  }
  c.stroke(); return { used, tip };
}
function drawFig(c, fig, x, y, flip, sc, seed, amp, prog, col) {
  c.save(); c.translate(x, y); c.scale(flip ? -sc : sc, sc);
  const lim = prog !== undefined && prog !== null && prog !== Infinity; let rem = lim ? prog / sc : Infinity, tip = null;
  for (let k = 0; k < fig.length; k++) { if (rem <= 0) break; const s = fig[k]; const r = drawStroke(c, s.p, col || s.c, s.w, seed + k * 7.1, amp, lim ? rem : undefined); if (lim) { rem -= r.used; tip = r.tip } }
  c.restore(); return tip ? [x + (flip ? -tip[0] : tip[0]) * sc, y + tip[1] * sc] : null;
}

// ---------- картинки ----------
const IMGS = {};
function loadImages(list, onProgress, done) {
  let n = 0; const total = list.length;
  list.forEach(([key, src]) => { const im = new Image(); im.onload = im.onerror = () => { n++; onProgress && onProgress(n / total); if (n === total) done() }; im.src = src; IMGS[key] = im });
}
function gridPaper(c) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPER; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  const step = LW / 27 * SC * DPR, ox = (OX * DPR) % step, oy = (OY * DPR) % step; c.strokeStyle = '#c3cdd8'; c.lineWidth = Math.max(1, DPR * .8); c.beginPath();
  for (let x = ox; x < c.canvas.width; x += step) { c.moveTo(x, 0); c.lineTo(x, c.canvas.height) } for (let y = oy; y < c.canvas.height; y += step) { c.moveTo(0, y); c.lineTo(c.canvas.width, y) } c.stroke()
}
// лист-картинка на всю логическую область + продолжение листа вверх/вниз на длинных экранах
// mode: 'top' — лист сверху, продолжение вниз; 'bottom' — лист прижат к низу; 'cover' — растянуть на весь экран (поле боя)
function drawPage(c, im, mode) {
  if (!im || !im.width) return; const k = im.height / LH;
  if (mode === 'cover') { const m = VH / LH, w = LW * m; c.drawImage(im, 360 - w / 2, 0, w, VH); if (m > 1.02) drawSpiral(c); return }
  if (mode === 'bottom') { for (let y = DY - 40; y > -OY / SC - 40; y -= 40) c.drawImage(im, 0, 2 * k, im.width, 40 * k, 0, y, LW, 40); c.drawImage(im, 0, DY, LW, LH); return }
  // чистая полоса у верхнего края листа (сетка + пружина) повторяется вверх и вниз
  for (let y = -40; y > -OY / SC - 40; y -= 40) c.drawImage(im, 0, 2 * k, im.width, 40 * k, 0, y, LW, 40);
  for (let y = LH; y < (H - OY) / SC + 40; y += 40) c.drawImage(im, 0, 2 * k, im.width, 40 * k, 0, y, LW, 40);
  c.drawImage(im, 0, 0, LW, LH)
}
// пружина блокнота слева (когда картинка растянута и её пружина ушла за край)
function drawSpiral(c) { c.save(); for (let y = 14; y < VH; y += 37) { c.fillStyle = '#fff'; c.strokeStyle = '#888'; c.lineWidth = 1.5; c.beginPath(); c.arc(36, y + 5, 5, 0, 2 * P); c.fill(); c.stroke();
  c.fillStyle = '#1e1e1e'; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(30, y - 6, 38, y + 3); c.quadraticCurveTo(30, y + 13, 0, y + 9); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(4, y + 2, 18, 2) } c.restore() }
function bgStroke(c, pts, col, w, seed, amp, lim) { c.globalAlpha = .16; drawStroke(c, pts, col, w + 3, seed, amp, lim); c.globalAlpha = 1; return drawStroke(c, pts, col, w, seed, amp, lim) }

// ---------- текст и элементы интерфейса ----------
let ui = [];
function addUI(r, fn, tag) { ui.push({ r: [r[0], r[1] + UIDY, r[2], r[3] + UIDY], fn, tag }) }
function inR(p, r) { return p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3] }
function fitF(str, maxW, size, fam, wt) { let z = size; do { ctx.font = (wt || '') + ' ' + z + 'px ' + fam; if (ctx.measureText(str).width <= maxW) break; z -= 2 } while (z > 12); return z }
function text(s, x, y, size, col, align, maxW) { s = Tx(s); if (maxW) fitF(String(s), maxW, size, FN); else ctx.font = size + 'px ' + FN; ctx.fillStyle = col || K; ctx.textAlign = align || 'left'; ctx.fillText(s, x, y) }
function title(s, x, y, size, col, maxW, rot) { s = Tx(s); ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); fitF(s, maxW || 640, size, TF, '700'); ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(s, 0, 0); ctx.fillStyle = col || K; ctx.fillText(s, 0, 0); ctx.restore() }
function wrapText(s, x, y, maxW, size, col, lh, align) { s = Tx(s);
  ctx.font = size + 'px ' + FN; ctx.fillStyle = col || K; ctx.textAlign = align || 'left'; const words = s.split(' '); let line = '', yy = y;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = w } else line = t }
  if (line) ctx.fillText(line, x, yy); return yy + lh
}
function mbox(r, col, w, fill, seed) { const [x0, y0, x1, y1] = r; if (fill) { ctx.fillStyle = fill; ctx.fillRect(x0, y0, x1 - x0, y1 - y0) } drawStroke(ctx, [[x0, y0], [x1, y0 + 1], [x1, y1], [x0 + 1, y1], [x0, y0 - 2]], col, w, seed || 1, 1.6) }
function bigBtn(r, label, col, fn, size, disabled) { label = Tx(label);
  ctx.globalAlpha = disabled ? .45 : 1; mbox(r, col || K, 4, 'rgba(255,255,255,.92)', r[0] + r[1]);
  fitF(label, r[2] - r[0] - 24, size || 46, TF, '700'); ctx.textAlign = 'center'; ctx.fillStyle = col || K; ctx.fillText(label, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 2); ctx.globalAlpha = 1;
  if (!disabled) addUI(r, fn)
}
function smallBtn(r, label, col, fn, size) { label = Tx(label); mbox(r, col || K, 3, 'rgba(255,255,255,.92)', r[0] * 3 + r[1]); fitF(label, r[2] - r[0] - 12, size || 26, FN); ctx.textAlign = 'center'; ctx.fillStyle = col || K; ctx.fillText(label, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 1); addUI(r, fn) }
function dropShape(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -12); ctx.bezierCurveTo(6, -4, 9, 1, 9, 5); ctx.arc(0, 5, 9, 0, P); ctx.bezierCurveTo(-9, 1, -6, -4, 0, -12); ctx.restore() }
function dropIcon(x, y, s) { dropShape(x, y, s); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x - 3 * s, y + 5 * s, 2.2 * s, 0, 2 * P); ctx.fill() }
function medalIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(6, -16); ctx.lineTo(3, -4); ctx.lineTo(-3, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -P / 2 + i * P / 5, q = i % 2 ? 4.5 : 10; ctx.lineTo(Math.cos(a) * q, 4 + Math.sin(a) * q) } ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.stroke(); ctx.restore() }
function heart(x, y, s, fill) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 10); ctx.bezierCurveTo(-14, 0, -12, -12, -5, -12); ctx.bezierCurveTo(-2, -12, 0, -9, 0, -7); ctx.bezierCurveTo(0, -9, 2, -12, 5, -12); ctx.bezierCurveTo(12, -12, 14, 0, 0, 10);
  if (fill) { ctx.fillStyle = RED; ctx.fill() } ctx.lineWidth = 2.6; ctx.strokeStyle = K; ctx.stroke(); ctx.restore() }
function star(x, y, r, fill) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -P / 2 + i * P / 5, q = i % 2 ? r * .45 : r; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q) } ctx.closePath(); if (fill) { ctx.fillStyle = AMBER; ctx.fill() } ctx.lineWidth = Math.max(1.5, r / 11); ctx.strokeStyle = K; ctx.stroke() }
function lockIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3; ctx.strokeStyle = K; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -8, 8, P, 2 * P); ctx.stroke(); ctx.fillRect(-12, -8, 24, 18); ctx.strokeRect(-12, -8, 24, 18); ctx.fillStyle = K; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, 2 * P); ctx.fill(); ctx.restore() }
// фломастер (и рука), кончик в (x,y)
function drawPen(x, y, hand, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(.55); col = col || K;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, -11); ctx.lineTo(4, -11); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = K; ctx.fillStyle = '#fff'; ctx.fillRect(-7, -64, 14, 53); ctx.strokeRect(-7, -64, 14, 53);
  ctx.fillStyle = col; ctx.fillRect(-7, -40, 14, 12); ctx.fillRect(-8, -84, 16, 20); ctx.strokeRect(-8, -84, 16, 20);
  if (hand) {
    ctx.lineWidth = 2.6; ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.moveTo(-2, -130); ctx.lineTo(-10, -60); ctx.quadraticCurveTo(-14, -36, 2, -30); ctx.quadraticCurveTo(26, -28, 30, -52); ctx.lineTo(40, -130); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-10 + i, -50 + i * 9, 7, 5, -.3, 0, 2 * P); ctx.fill(); ctx.stroke() }
    ctx.beginPath(); ctx.ellipse(10, -38, 9, 6, .5, 0, 2 * P); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -118); ctx.lineTo(38, -118); ctx.stroke();
    ctx.strokeStyle = '#999'; ctx.lineWidth = 1.4; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 7, -128); ctx.lineTo(4 + i * 7, -120); ctx.stroke() }
  }
  ctx.restore()
}
function cover(a) { ctx.fillStyle = 'rgba(248,249,247,' + (a || .84) + ')'; ctx.fillRect(-OX / SC - 2, -OY / SC - 2, W / SC + 4, H / SC + 4) }
