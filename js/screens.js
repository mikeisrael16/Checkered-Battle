"use strict";
// ======================================================
//  Экраны: загрузка, главное меню, сложность, уровни, отряд, магазин, обучение, итоги
// ======================================================
let scr = 'load', loadP = 0, menuT = 0, selLevel = 1, squadSel = [], infoUnit = null, confirmNew = false, toast = null;
const paperCv = document.createElement('canvas');
function buildPaper() { paperCv.width = cv.width; paperCv.height = cv.height; gridPaper(paperCv.getContext('2d')) }
function bgImage(key) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(paperCv, 0, 0); ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); if (key) drawPage(ctx, IMGS[key]); ctx.textBaseline = 'middle'; ctx.lineCap = 'round'; ctx.lineJoin = 'round' }
function showToast(s) { toast = { s, t: 2.2 } }
function drawToast(dt) { if (!toast) return; toast.t -= dt; if (toast.t <= 0) { toast = null; return } ctx.globalAlpha = Math.min(1, toast.t * 2); fitF(toast.s, 600, 26, FN); const w = ctx.measureText(toast.s).width + 40; mbox([360 - w / 2, 1180, 360 + w / 2, 1230], K, 2.5, '#fff', 3); ctx.fillStyle = K; ctx.textAlign = 'center'; ctx.fillText(toast.s, 360, 1206); ctx.globalAlpha = 1 }
function backBtn(fn, label) { smallBtn([30, 24, 200, 80], label || '← Назад', K, fn, 26) }
function medalsPill(x, y) { const s = String(SAVE ? SAVE.medals : 0); ctx.font = '28px ' + FN; const w = ctx.measureText(s).width + 64; mbox([x - w, y - 24, x, y + 24], K, 2.5, 'rgba(255,255,255,.92)', 9); medalIcon(x - w + 24, y, 1); text(s, x - w + 44, y + 1, 28, K) }

// ---------- загрузка ----------
function drawLoad() { bgImage(null); title('Битва в Клетку', 360, 520, 90, K, 620, -.03); text('Checkered Battle', 360, 600, 34, RED, 'center'); mbox([160, 680, 560, 716], K, 3, '#fff', 2); ctx.fillStyle = INK; ctx.fillRect(166, 686, 388 * loadP, 24); text('Точим фломастеры…', 360, 760, 26, GREY, 'center') }

// ---------- главное меню ----------
function drawMenu(dt) {
  bgImage('menu'); const prev = menuT; menuT += dt;
  // «Mikhail Game Studio» рисуется фломастером
  const S = 'Mikhail Game Studio', dur = 2.4, k = Math.min(1, menuT / dur);
  ctx.save(); fitF(S, 520, 46, TF, '700'); ctx.textAlign = 'center'; const tw = ctx.measureText(S).width, x0 = 360 - tw / 2;
  ctx.beginPath(); ctx.rect(x0 - 10, 50, (tw + 20) * k, 90); ctx.clip(); ctx.fillStyle = K; ctx.fillText(S, 360, 96); ctx.restore();
  if (k < 1) { drawPen(x0 + tw * k, 96 + Math.sin(menuT * 40) * 8, true); scribble(true) } else if (prev < dur) { scribble(false); drawStroke(ctx, [[x0, 124], [360, 120], [x0 + tw, 125]], K, 3, 5, 1.5) } else drawStroke(ctx, [[x0, 124], [360, 120], [x0 + tw, 125]], K, 3, 5, 1.5);
  title('БИТВА В КЛЕТКУ', 360, 205, 96, K, 640, -.03); text('Checkered Battle', 360, 268, 34, RED, 'center');
  if (SAVE) { bigBtn([150, 310, 570, 384], 'ПРОДОЛЖИТЬ', K, () => { scr = 'levels' }, 48); text(DIFF[SAVE.diff].name + ' · уровень ' + SAVE.unlocked + '/10 · ' + SAVE.medals + ' медалей', 360, 396, 21, GREY, 'center', 560) }
  bigBtn([150, SAVE ? 414 : 330, 570, SAVE ? 482 : 404], 'НОВАЯ ИГРА', SAVE ? GREY : K, () => { confirmNew = !!SAVE; scr = 'diff' }, 42);
  bigBtn([150, SAVE ? 496 : 420, 570, SAVE ? 564 : 494], 'МАГАЗИН', K, () => { if (SAVE) scr = 'shop'; else showToast('Сначала начни новую игру') }, 42, false);
  smallBtn([170, 584, 350, 630], (A.music ? '♪ Музыка: вкл' : '♪ Музыка: выкл'), K, () => { A.music = !A.music; writeSettings() }, 22);
  smallBtn([370, 584, 550, 630], (A.sfx ? '🔊 Звук: вкл' : '🔈 Звук: выкл'), K, () => { A.sfx = !A.sfx; writeSettings(); if (!A.sfx) { scribble(false); engine(false) } }, 22);
}
// ---------- выбор сложности ----------
function drawDiff() {
  bgImage('menu'); cover(.88); backBtn(() => { scr = 'menu' }, '← Меню');
  title('Выбери сложность', 360, 150, 72, K, 620, -.02); text('Выбор нельзя будет изменить в этой игре', 360, 210, 24, RED, 'center');
  if (confirmNew) text('Внимание: текущий прогресс будет удалён!', 360, 245, 22, RED, 'center');
  const card = (r, name, col, lines, d) => { mbox(r, col, 4, 'rgba(255,255,255,.95)', r[1]); title(name, 360, r[1] + 55, 58, col, 560); lines.forEach((l, i) => text(l, 360, r[1] + 115 + i * 36, 25, K, 'center', 560));
    addUI(r, () => { SAVE = newSave(d); writeSave(); scr = 'levels'; sfx('bugle') }) };
  card([80, 290, 640, 560], 'ПРОСТОЙ', GREEN, ['Спокойная оборона для знакомства.', 'Враги слабее, чернил больше.', 'Как первый уровень сейчас.'], 'easy');
  card([80, 600, 640, 900], 'НАСТОЯЩАЯ ВОЙНА', RED, ['Враги в 1,5 раза крепче,', 'боссы ещё сильнее, чернил меньше.', 'Зато медалей в 1,5 раза больше!'], 'war');
  drawFig(ctx, UF.rifle(1), 150, 540, false, 1.2, 3, .6); drawFig(ctx, EF.tank(T * 3), 560, 880, true, .8, 5, .8);
}
// ---------- выбор уровня ----------
function levelRect(n) { const c = (n - 1) % 2, r = Math.floor((n - 1) / 2); return [46 + c * 320, 140 + r * 206, 354 + c * 320, 332 + r * 206] }
function drawLevels() {
  bgImage(null); backBtn(() => { scr = 'menu' }, '← Меню'); medalsPill(690, 52); title('Выбор уровня', 360, 52, 56, K, 280);
  smallBtn([480, 1236, 690, 1272], '🛒 Магазин', K, () => { scr = 'shop' }, 22); text(DIFF[SAVE.diff].name, 50, 1254, 22, SAVE.diff === 'war' ? RED : GREEN);
  for (let n = 1; n <= 10; n++) {
    const r = levelRect(n), L = LEVELS[n], open = n <= SAVE.unlocked, im = IMGS[L.img]; const tw = r[2] - r[0] - 16, th = 112;
    mbox(r, open ? K : GREY, 3, '#fff', n * 11);
    if (im && im.width) { ctx.save(); ctx.globalAlpha = open ? 1 : .35; const sy = im.height * .32, sh = im.height * .3; ctx.drawImage(im, 0, sy, im.width, sh, r[0] + 8, r[1] + 8, tw, th); if (L.snow) { ctx.fillStyle = 'rgba(230,240,255,.4)'; ctx.fillRect(r[0] + 8, r[1] + 8, tw, th) } ctx.restore(); ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.strokeRect(r[0] + 8, r[1] + 8, tw, th) }
    text(n + '. ' + L.name, r[0] + 12, r[1] + 140, 26, open ? K : GREY, 'left', tw - 90);
    for (let s = 0; s < 3; s++) star(r[2] - 72 + s * 26, r[1] + 140, 10, (SAVE.stars[n] | 0) > s);
    text('Босс: ' + BOSSES[L.boss].name, r[0] + 12, r[1] + 172, 18, open ? RED : GREY, 'left', tw);
    if (!open) lockIcon((r[0] + r[2]) / 2, r[1] + 70, 1.6);
    if (open) addUI(r, () => openLevel(n)); else addUI(r, () => showToast('Сначала пройди уровень ' + (n - 1)));
  }
}
function openLevel(n) { selLevel = n; if (n >= 3) { const av = unitsFor(n); squadSel = (SAVE.squad || []).filter(k => av.includes(k)).slice(0, 5); if (!squadSel.length) squadSel = av.slice(0, 5); infoUnit = null; scr = 'loadout' } else startLevel(n, ['rifle', 'sniper', 'mg']) }
// ---------- отряд (с 3-го уровня) ----------
const SLOT_X = [139, 263, 388, 512, 636];
function drawLoadout() {
  bgImage('loadout'); const L = LEVELS[selLevel]; backBtn(() => { scr = 'levels' });
  mbox([220, 22, 700, 82], K, 3, 'rgba(255,255,255,.95)', 4); title('Ур. ' + selLevel + ' · ' + L.name, 460, 52, 40, K, 460);
  // сводка миссии
  mbox([40, 458, 680, 556], INK, 2.5, 'rgba(255,255,255,.93)', 6);
  text('Босс: ' + BOSSES[L.boss].name + '  ·  Волн: ' + L.waves, 360, 482, 24, RED, 'center', 620);
  text((L.newE ? 'Новый враг: ' + ENEMIES[L.newE].name : 'Враги: пехота') + (L.weather && !WEATHER[L.weather].cosmetic ? '  ·  Погода: ' + WEATHER[L.weather].name : ''), 360, 512, 22, K, 'center', 620);
  text('Улучшение бойцов до ' + ROMAN[maxUnitLv(selLevel)] + ' уровня  ·  выбери до 5 бойцов', 360, 540, 20, GREY, 'center', 620);
  // 5 слотов (пунктирные квадраты на картинке)
  for (let i = 0; i < 5; i++) { const x = SLOT_X[i], y = 638, r = [x - 52, y - 58, x + 52, y + 58]; const k = squadSel[i];
    if (k) { ctx.fillStyle = 'rgba(255,245,209,.85)'; ctx.fillRect(r[0] + 3, r[1] + 3, 98, 110); const f = unitFig(k, 1), s = Math.min(1, 90 / f.bw, 70 / f.bh); drawFig(ctx, f, x - f.cx * s, y + 34, false, s, i * 3, .5); text(UNITS[k].name, x, y + 50, 15, K, 'center', 96); addUI(r, () => { squadSel.splice(i, 1); sfx('erase') }) }
    else text('+', x, y, 40, GREY, 'center') }
  // список бойцов
  const av = unitsFor(selLevel); text(infoUnit ? UNITS[infoUnit].name + ': ' + UNITS[infoUnit].desc : 'Нажми на бойца, чтобы взять его в отряд', 360, 712, 21, infoUnit ? INK : GREY, 'center', 650);
  av.forEach((k, i) => { const c = i % 5, row = Math.floor(i / 5), r = [40 + c * 130, 734 + row * 106, 164 + c * 130, 834 + row * 106], on = squadSel.includes(k), u = UNITS[k], nw = u.from === selLevel;
    mbox(r, on ? AMBER : K, on ? 4 : 2.5, on ? '#fff5d1' : 'rgba(255,255,255,.9)', i * 7 + 3); const f = unitFig(k, 1), s = Math.min(.9, 104 / f.bw, 52 / f.bh); drawFig(ctx, f, (r[0] + r[2]) / 2 - f.cx * s, r[1] + 66, false, s, i, .4);
    text(u.name, (r[0] + r[2]) / 2, r[1] + 13, 15, K, 'center', 118); dropIcon(r[0] + 14, r[3] - 15, .6); text(u.cost, r[0] + 24, r[3] - 14, 18, K); if (u.air) text('✈', r[2] - 8, r[3] - 14, 16, INK, 'right');
    if (nw) { ctx.save(); ctx.translate(r[2] - 20, r[1] + 26); ctx.rotate(.3); text('NEW', 0, 0, 16, RED, 'center'); ctx.restore() }
    if (on) text('✓', r[0] + 12, r[1] + 32, 24, GREEN, 'center');
    addUI(r, () => { infoUnit = k; if (on) squadSel = squadSel.filter(x => x !== k); else if (squadSel.length < 5) squadSel.push(k); else showToast('В отряде уже 5 бойцов') }) });
  bigBtn([370, 1166, 690, 1250], 'В БОЙ! ▶', RED, () => { SAVE.squad = squadSel.slice(); writeSave(); startLevel(selLevel, squadSel) }, 50, !squadSel.length);
  text('В отряде: ' + squadSel.length + '/5', 60, 1208, 26, K);
}
// ---------- магазин ----------
function drawShop() {
  bgImage('shop'); backBtn(() => { scr = SAVE ? 'levels' : 'menu' }); medalsPill(690, 52);
  title('Магазин', 360, 520, 60, K, 400, -.02); text('Медали дают за победы и звёзды', 360, 566, 22, GREY, 'center');
  SHOP.forEach((it, i) => { const y = 594 + i * 84, r = [36, y, 684, y + 76], lv = shopLv(it.id), locked = it.from && SAVE.unlocked < it.from;
    ctx.globalAlpha = locked ? .5 : 1; mbox(r, K, 2.5, 'rgba(255,255,255,.93)', i * 13 + 2); text(it.name, 52, y + 22, 25, K, 'left', 330); text(it.desc, 52, y + 52, 19, GREY, 'left', 340);
    for (let j = 0; j < it.max; j++) { ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.strokeRect(400 + j * 18, y + 14, 12, 12); if (j < lv) { ctx.fillStyle = GREEN; ctx.fillRect(402 + j * 18, y + 16, 8, 8) } }
    const br = [520, y + 12, 672, y + 64];
    if (locked) text('с ' + it.from + '-го уровня', 596, y + 38, 20, GREY, 'center');
    else if (lv >= it.max) text('МАКС', 596, y + 38, 26, GREEN, 'center');
    else { const c = it.cost[lv], can = SAVE.medals >= c; mbox(br, can ? GREEN : GREY, 3, '#fff', i * 5); medalIcon(br[0] + 26, y + 38, .9); text(c, br[0] + 46, y + 39, 26, can ? K : GREY); addUI(br, () => { if (buyShop(it)) { sfx('buy'); showToast(it.name + ' — куплено!') } else { sfx('error'); showToast('Не хватает медалей') } }) }
    ctx.globalAlpha = 1 });
}
// ---------- обучение ----------
function drawTutorial() {
  ui = []; cover(.6); const pg = G.tutPages[G.tutI]; mbox([60, 300, 660, 980], INK, 4, '#fff', 3);
  title(pg.t, 360, 360, 60, INK, 540); const f = pg.fig;
  if (f === 'drop') { dropIcon(320, 470, 3); dropIcon(400, 490, 2.2) }
  else if (f === 'base') { ctx.save(); ctx.translate(360, 530); ctx.scale(.7, .7); ctx.translate(-615, -1108); BASE_FIG.forEach((s, k) => drawStroke(ctx, s.p, s.c, s.w, k * 3.3, 1)); ctx.restore() }
  else if (f === 'weather') { text('🌪 ☔ 🌫 ❄ 🌙', 360, 470, 54, K, 'center') }
  else if (f && f.startsWith('boss:')) { const b = f.slice(5); drawFig(ctx, EF[b](T * 3), 360, b === 'bomber' || b === 'zeppelin' ? 520 : 530, false, b === 'colossus' ? .9 : 1.1, 4, .8) }
  else if (f) { const k = f.replace(/\d$/, ''), lv = +(f.match(/\d$/) || [1])[0]; drawFig(ctx, unitFig(k, lv), 360, 540, false, 1.8, 2, .6) }
  let y = 600; for (const l of pg.l) y = wrapText(l, 360, y, 520, 27, K, 36, 'center') + 8;
  for (let i = 0; i < G.tutPages.length; i++) { ctx.fillStyle = i === G.tutI ? INK : '#ccc'; ctx.beginPath(); ctx.arc(360 + (i - (G.tutPages.length - 1) / 2) * 24, 880, 6, 0, 2 * P); ctx.fill() }
  const last = G.tutI >= G.tutPages.length - 1;
  bigBtn([220, 900, 500, 964], last ? 'ПОНЯТНО!' : 'ДАЛЬШЕ ▶', INK, () => { sfx('paper'); if (last) { SAVE.seen['t' + G.n] = 1; writeSave(); G.phase = 'intro'; G.introT = 0 } else G.tutI++ }, 40);
}
// ---------- пауза и итоги ----------
function drawPause() {
  ui = []; cover(); mbox([110, 330, 610, 990], K, 3.5, '#fff', 2); title('ПАУЗА', 360, 395, 72, K, 400);
  bigBtn([170, 450, 550, 530], 'Продолжить', GREEN, () => { G.phase = 'play' }, 40);
  bigBtn([170, 545, 550, 625], 'Музыка: ' + (A.music ? 'вкл' : 'выкл'), K, () => { A.music = !A.music; writeSettings() }, 36);
  bigBtn([170, 640, 550, 720], 'Звуки: ' + (A.sfx ? 'вкл' : 'выкл'), K, () => { A.sfx = !A.sfx; writeSettings(); if (!A.sfx) { scribble(false); engine(false) } }, 36);
  bigBtn([170, 735, 550, 815], 'Заново', RED, () => restartLevel(), 40);
  bigBtn([170, 830, 550, 910], 'Выйти к уровням', K, () => { ambStop(); scr = 'levels'; G = null }, 36);
  text(DIFF[SAVE.diff].name + ' · уровень ' + G.n, 360, 950, 22, GREY, 'center');
}
function restartLevel() { const n = G.n, sq = G.squad; ambStop(); startLevel(n, sq); if (G.phase === 'intro') { G.phase = 'play'; G.introT = 99 } }
function drawWin() {
  ui = []; cover(); const r = G.result; mbox([70, 300, 650, 1010], GREEN, 4, '#fff', 5);
  title(G.n === 10 ? 'ПОБЕДА В ВОЙНЕ!' : 'ПОБЕДА!', 360, 375, 86, GREEN, 520, -.03);
  for (let i = 0; i < 3; i++) star(250 + i * 110, 490, 40, i < r.stars);
  text('База устояла! HP ' + G.hp + '/' + G.maxHp, 360, 575, 30, K, 'center');
  medalIcon(300, 630, 1.4); text('+' + r.medals + (r.first ? ' (первая победа!)' : ''), 330, 632, 30, K, 'left', 300);
  if (G.n < 10) text('Открыт уровень ' + (G.n + 1) + ': ' + LEVELS[G.n + 1].name, 360, 685, 24, INK, 'center', 540); else text('Все 10 уровней пройдены. Ты — настоящий командир!', 360, 685, 22, INK, 'center', 540);
  if (G.n < 10) bigBtn([170, 725, 550, 805], 'ДАЛЬШЕ ▶', GREEN, () => { ambStop(); const n = G.n + 1; G = null; openLevel(n) }, 46);
  bigBtn([170, G.n < 10 ? 820 : 740, 550, G.n < 10 ? 892 : 812], 'К УРОВНЯМ', K, () => { ambStop(); G = null; scr = 'levels' }, 38);
  bigBtn([170, G.n < 10 ? 907 : 827, 550, G.n < 10 ? 979 : 899], 'ЕЩЁ РАЗ', K, () => restartLevel(), 38);
}
function drawLose() {
  ui = []; cover(); mbox([80, 360, 640, 920], RED, 4, '#fff', 5); title('ПОРАЖЕНИЕ', 360, 440, 86, RED, 500, -.03);
  text(G.loseWhy || 'База пала…', 360, 540, 30, K, 'center', 520); text('Попробуй других бойцов или прокачку в магазине', 360, 590, 22, GREY, 'center', 520);
  bigBtn([170, 650, 550, 730], 'ЗАНОВО', RED, () => restartLevel(), 46);
  bigBtn([170, 750, 550, 822], 'К УРОВНЯМ', K, () => { ambStop(); G = null; scr = 'levels' }, 38);
  bigBtn([170, 837, 550, 900], 'МАГАЗИН', K, () => { ambStop(); G = null; scr = 'shop' }, 34);
}
