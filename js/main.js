"use strict";
// ======================================================
//  Запуск, главный цикл, ввод
// ======================================================
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  SC = Math.min(W / LW, H / LH); OX = (W - LW * SC) / 2; OY = (H - LH * SC) / 2; buildPaper(); if (G) buildLevelBG()
}
addEventListener('resize', resize);

function update(dt) {
  T += dt; scribbleTick();
  const inMenu = scr !== 'battle' && scr !== 'load';
  musicTick(inMenu ? 'menu' : scr === 'battle' && G ? (G.enemies.some(e => e.boss) && G.phase === 'play' ? 'boss' : (G.phase === 'win' || G.phase === 'lose' ? '' : 'battle')) : '');
  if (scr === 'battle' && G) battleUpdate(dt);
  else if (scr !== 'menu') { scribble(false); engine(false) }
}
function render(dt) {
  ui = [];
  switch (scr) {
    case 'load': drawLoad(); break;
    case 'menu': drawMenu(dt); break;
    case 'diff': drawDiff(); break;
    case 'levels': drawLevels(); break;
    case 'loadout': drawLoadout(); break;
    case 'shop': drawShop(); break;
    case 'battle': if (G) battleRender(); break;
  }
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); drawToast(dt);
}
// ---------- ввод ----------
function lp(e) { return [(e.clientX - OX) / SC, (e.clientY - OY) / SC] }
let dragging = false, pdown = false;
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit(); const p = lp(e);
  for (let i = ui.length - 1; i >= 0; i--) { const u = ui[i]; if (inR(p, u.r)) { if (!(scr === 'battle' && G && G.phase === 'intro')) sfx('click'); u.fn(); return } }
  if (scr !== 'battle' || !G || G.phase !== 'play') return;
  if (p[1] > 100 && p[1] < 1118) {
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
readSettings(); SAVE = loadSave(); resize();
const IMG_LIST = [['menu', 'assets/img/ui/menu.jpg'], ['shop', 'assets/img/ui/shop.jpg'], ['loadout', 'assets/img/ui/loadout.jpg']];
for (let n = 1; n <= 10; n++) if (n !== 3) IMG_LIST.push(['level' + n, 'assets/img/levels/level' + n + '.jpg']);
loadImages(IMG_LIST, p => { loadP = p }, () => { setTimeout(() => { scr = 'menu'; menuT = 0 }, 300) });
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; try { update(dt); render(dt) } catch (err) { console.error(err) } requestAnimationFrame(frame) }
requestAnimationFrame(frame);
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('30px Neucha'), document.fonts.load('700 40px Caveat')]).catch(() => { });
