"use strict";
// ======================================================
//  Запуск, главный цикл, ввод
// ======================================================
// вид: ширина всегда 720, высота растёт под длинный экран (игра на весь экран)
let viewKey = '';
function computeView() {
  W = innerWidth; H = innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  if (scr === 'battle' && G && G.VH) { VH = G.VH; SC = Math.min(W / LW, H / VH) } else { SC = Math.min(W / LW, H / LH); VH = Math.max(LH, H / SC) }
  OX = (W - LW * SC) / 2; OY = (H - VH * SC) / 2; DY = VH - LH; MS = VH / LH;
  SAFE = Math.max(safeTop() / SC - OY / SC, H / W > 1.9 ? 46 : 0);
  const key = [W, H, DPR, VH, scr === 'battle'].join();
  if (key !== viewKey) { viewKey = key; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); buildPaper(); if (G && scr === 'battle') buildLevelBG() }
}
// вырез под камеру: env(safe-area-inset-top)
const safeProbe = document.createElement('div'); safeProbe.style.cssText = 'position:fixed;top:0;left:0;height:env(safe-area-inset-top,0px);width:1px;visibility:hidden;pointer-events:none'; document.body.appendChild(safeProbe);
function safeTop() { return safeProbe.offsetHeight || 0 }
function resize() { viewKey = ''; computeView() }
addEventListener('resize', resize);

function update(dt) {
  computeView(); T += dt; scribbleTick();
  const inMenu = scr !== 'battle' && scr !== 'load' && scr !== 'trailer';
  const mm = scr === 'trailer' ? 'trailer' : inMenu ? 'menu' : scr === 'battle' && G ? (G.enemies.some(e => e.boss) && G.phase === 'play' ? 'boss' : (G.phase === 'win' || G.phase === 'lose' ? '' : 'battle')) : '';
  musicTick(mm); trackTick(mm, dt);
  if (scr === 'trailer' && TR) updateTrailer(dt);
  else if (scr === 'battle' && G) battleUpdate(dt);
  else if (scr !== 'menu') { scribble(false); engine(false) }
}
function render(dt) {
  ui = [];
  switch (scr) {
    case 'load': drawLoad(); break;
    case 'menu': drawMenu(dt); break;
    case 'diff': drawDiff(); break;
    case 'era': drawEra(); break;
    case 'levels': drawLevels(); break;
    case 'loadout': drawLoadout(); break;
    case 'shop': drawShop(); break;
    case 'endless': drawEndless(); break;
    case 'daily': drawDaily(); break;
    case 'album': drawAlbum(); break;
    case 'battle': if (G) battleRender(); break;
    case 'trailer': if (TR) drawTrailer(); break;
  }
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); drawToast(dt);
}
// ---------- ввод ----------
function lp(e) { return [(e.clientX - OX) / SC, (e.clientY - OY) / SC] }
let dragging = false, pdown = false;
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit(); const p = lp(e);
  for (let i = ui.length - 1; i >= 0; i--) { const u = ui[i]; if (inR(p, u.r)) { if (!(scr === 'battle' && G && G.phase === 'intro') && scr !== 'trailer') sfx('click'); u.fn(); return } }
  if (scr !== 'battle' || !G || G.phase !== 'play') return;
  if (p[1] > 100 && p[1] < 1118 + DY) {
    if (G.aim === 'blot') { useBlot(p); return }
    if (collectAt(p, 42)) return;
    pdown = true; try { cv.setPointerCapture(e.pointerId) } catch (_) { }
    if (G.sel) { dragging = true; G.ghost = ghostAt(p) }
    else { const t = towerAt(p); G.popup = (t && t !== G.popup) ? t : null; if (t) sfx('click') }
  }
});
cv.addEventListener('pointermove', e => { if (!G || scr !== 'battle') return; const p = lp(e); if (dragging && G.sel) G.ghost = ghostAt(p); else if (pdown && G.phase === 'play') collectAt(p, 40) });
function up() { pdown = false; if (dragging) { dragging = false; if (G && G.ghost && G.sel && G.phase === 'play') place(G.ghost); if (G) G.ghost = null } }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { pdown = false; dragging = false; if (G) G.ghost = null });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && G.phase === 'play') G.phase = 'pause'; scribble(false); engine(false); A.ctx && A.ctx.suspend() } else A.ctx && A.ctx.resume() });
function tryFS() { try { const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen; if (f && !document.fullscreenElement) { const r = f.call(el); if (r && r.catch) r.catch(() => { }) } } catch (_) { }
  try { screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait').catch(() => { }) } catch (_) { } }
cv.addEventListener('pointerup', () => { if (!document.fullscreenElement && matchMedia('(pointer:coarse)').matches) tryFS() }, { once: true });

// ---------- старт ----------
readSettings(); ROOT = loadSave(); if (ROOT) { SAVE = ROOT.profiles[ROOT.last]; setEra(ROOT.lastEra); writeSave() } else setEra('med'); resize();
const IMG_LIST = [['menu', 'assets/img/ui/menu.jpg'], ['shop', 'assets/img/ui/shop.jpg'], ['loadout', 'assets/img/ui/loadout.jpg']];
// картинки уровней: сначала текущая эпоха и обложки эпох, остальное — в фоне
const ERA_IMG = { ww2: n => n === 3 ? null : ['level' + n, 'assets/img/levels/level' + n + '.jpg'], med: n => ['med' + n, 'assets/img/med/level' + n + '.jpg'], now: n => ['now' + n, 'assets/img/now/level' + n + '.jpg'], fut: n => ['fut' + n, 'assets/img/fut/level' + n + '.jpg'] };
const LATER = []; for (const e in ERA_IMG) for (let n = 1; n <= 10; n++) { const it = ERA_IMG[e](n); if (it) (n === 1 || e === ERA ? IMG_LIST : LATER).push(it) }
loadImages(IMG_LIST, p => { loadP = p }, () => { setTimeout(() => { scr = 'menu'; menuT = 0 }, 300); loadImages(LATER, null, () => { }) });
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; try { update(dt); render(dt) } catch (err) { console.error(err) } requestAnimationFrame(frame) }
requestAnimationFrame(frame);
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('30px Neucha'), document.fonts.load('700 40px Caveat')]).catch(() => { });
