"use strict";
// ======================================================
//  Экраны: загрузка, главное меню, сложность, уровни, отряд, магазин, обучение, итоги
// ======================================================
let scr = 'load', loadP = 0, menuT = 0, selLevel = 1, squadSel = [], infoUnit = null, toast = null;
const paperCv = document.createElement('canvas');
function buildPaper() { paperCv.width = cv.width; paperCv.height = cv.height; gridPaper(paperCv.getContext('2d')) }
function bgImage(key, mode) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(paperCv, 0, 0); ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); if (key) drawPage(ctx, IMGS[key], mode); ctx.textBaseline = 'middle'; ctx.lineCap = 'round'; ctx.lineJoin = 'round' }
function showToast(s) { toast = { s, t: 2.2 } }
function drawToast(dt) { if (!toast) return; toast.t -= dt; if (toast.t <= 0) { toast = null; return } ctx.globalAlpha = Math.min(1, toast.t * 2); fitF(toast.s, 600, 26, FN); const w = ctx.measureText(toast.s).width + 40; mbox([360 - w / 2, VH - 100, 360 + w / 2, VH - 50], K, 2.5, '#fff', 3); ctx.fillStyle = K; ctx.textAlign = 'center'; ctx.fillText(toast.s, 360, VH - 74); ctx.globalAlpha = 1 }
function backBtn(fn, label) { smallBtn([50, 24 + SAFE, 210, 80 + SAFE], label || '← Назад', K, fn, 26) }
function medalsPill(x, y) { const s = String(SAVE ? SAVE.medals : 0); ctx.font = '28px ' + FN; const w = ctx.measureText(s).width + 64; mbox([x - w, y - 24, x, y + 24], K, 2.5, 'rgba(255,255,255,.92)', 9); medalIcon(x - w + 24, y, 1); text(s, x - w + 44, y + 1, 28, K) }

function withCenter(fn) { const oy = DY / 2; ctx.save(); ctx.translate(0, oy); UIDY = oy; try { fn() } finally { ctx.restore(); UIDY = 0 } }
let unitInfo = null;

// ---------- загрузка ----------
function drawLoad() { bgImage(null); withCenter(() => { title('Битва в Клетку', 360, 520, 90, K, 600, -.03); text('Checkered Battle', 360, 600, 34, RED, 'center'); mbox([160, 680, 560, 716], K, 3, '#fff', 2); ctx.fillStyle = INK; ctx.fillRect(166, 686, 388 * loadP, 24); text('Точим фломастеры…', 360, 760, 26, GREY, 'center') }) }

// ---------- главное меню ----------
function drawMenu(dt) {
  bgImage('menu', 'bottom'); const prev = menuT; menuT += dt; const oy = DY * .5; ctx.save(); ctx.translate(0, oy); UIDY = oy;
  // «Mikhail Game Studio» рисуется фломастером
  const S = 'Mikhail Game Studio', dur = 2.4, k = Math.min(1, menuT / dur);
  ctx.save(); fitF(S, 500, 46, TF, '700'); ctx.textAlign = 'center'; const tw = ctx.measureText(S).width, x0 = 360 - tw / 2;
  ctx.beginPath(); ctx.rect(x0 - 10, 50, (tw + 20) * k, 90); ctx.clip(); ctx.fillStyle = K; ctx.fillText(S, 360, 96); ctx.restore();
  if (k < 1) { drawPen(x0 + tw * k, 96 + Math.sin(menuT * 40) * 8, true); scribble(true) } else { if (prev < dur) scribble(false); drawStroke(ctx, [[x0, 124], [360, 120], [x0 + tw, 125]], K, 3, 5, 1.5) }
  title('БИТВА В КЛЕТКУ', 360, 205, 96, K, 600, -.03); text('Checkered Battle', 360, 268, 34, RED, 'center');
  let y = 306;
  if (SAVE) { const le = ROOT.lastEra; bigBtn([150, y, 570, y + 72], 'ПРОДОЛЖИТЬ', K, () => { selectEra(le); scr = 'levels' }, 48); text(Tx(DIFF[SAVE.diff].name) + ' · ' + Tx(eraName(le)) + Tx(' · уровень ') + SAVE.eras[le].unlocked + '/10 · ' + SAVE.medals + Tx(' медалей'), 360, y + 86, 21, GREY, 'center', 560); y += 104 }
  bigBtn([150, y, 570, y + 66], SAVE ? 'СЛОЖНОСТЬ И ЭПОХА' : 'НОВАЯ ИГРА', SAVE ? INK : K, () => { scr = 'diff' }, 40); y += 80;
  bigBtn([150, y, 570, y + 66], 'МАГАЗИН', K, () => { if (SAVE) scr = 'shop'; else showToast('Сначала начни новую игру') }, 42); y += 84;
  smallBtn([150, y, 352, y + 46], (A.music ? '♪ Музыка: вкл' : '♪ Музыка: выкл'), K, () => { A.music = !A.music; writeSettings() }, 22);
  smallBtn([368, y, 570, y + 46], (A.sfx ? '🔊 Звук: вкл' : '🔈 Звук: выкл'), K, () => { A.sfx = !A.sfx; writeSettings(); if (!A.sfx) { scribble(false); engine(false) } }, 22); y += 58;
  smallBtn([250, y, 470, y + 46], '🎬 Трейлер', RED, () => { scribble(false); startTrailer(() => { scr = 'menu'; menuT = 9 }) }, 24);
  langSwitch(y + 62);
  ctx.restore(); UIDY = 0
}
// переключатель языка с флажками: выбранный язык подсвечен
function langSwitch(y) {
  const opts = [['ru', 'Русский', [150, y, 356, y + 54]], ['en', 'English', [364, y, 570, y + 54]]];
  for (const [code, name, r] of opts) { const on = LANG === code; mbox(r, on ? K : GREY, on ? 4 : 2, on ? '#fff5d1' : 'rgba(255,255,255,.75)', r[0]);
    ctx.globalAlpha = on ? 1 : .55; drawFlag(code, r[0] + 16, r[1] + 13, 40, 28); text(name, r[0] + 70, (r[1] + r[3]) / 2 + 1, 26, K, 'left', r[2] - r[0] - 80);
    if (on) text('✓', r[2] - 18, (r[1] + r[3]) / 2, 24, GREEN, 'center'); ctx.globalAlpha = 1;
    addUI(r, () => { if (!on) { setLang(code); sfx('paper') } }) }
}
function drawFlag(code, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (code === 'ru') { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h / 3); ctx.fillStyle = '#1c3faa'; ctx.fillRect(x, y + h / 3, w, h / 3); ctx.fillStyle = '#d52b1e'; ctx.fillRect(x, y + 2 * h / 3, w, h / 3 + 1) }
  else { ctx.fillStyle = '#012169'; ctx.fillRect(x, y, w, h); ctx.lineCap = 'butt';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = h * .22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = h * .08; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = h * .34; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = h * .2; ctx.stroke() }
  ctx.restore(); ctx.strokeStyle = K; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, w, h)
}
// ---------- выбор сложности ----------
function afterNewGame() { let seen = false; try { seen = localStorage.getItem('checkered_battle_trailer') === '1' } catch (e) { }
  if (!seen) { try { localStorage.setItem('checkered_battle_trailer', '1') } catch (e) { } startTrailer(() => { scr = 'era' }) } else scr = 'era' }
function drawDiff() {
  bgImage('menu', 'bottom'); cover(.88); backBtn(() => { scr = 'menu' }, '← Меню');
  withCenter(() => {
    title('Выбери сложность', 360, 150, 72, K, 600, -.02); text('Прогресс на каждой сложности сохраняется отдельно', 360, 212, 23, INK, 'center', 600);
    const card = (r, name, col, lines, d) => { const p = ROOT && ROOT.profiles[d], cur = SAVE && SAVE.diff === d; mbox(r, col, cur ? 6 : 4, cur ? '#fffbea' : 'rgba(255,255,255,.95)', r[1]); title(name, 360, r[1] + 50, 54, col, 520);
      if (p) { lines = lines.slice(0, 1); lines.push(Tx('Средневековье ') + eraDone('med', p) + '/10' + (eraOpen('ww2', p) ? Tx(' · 2-я мировая ') + eraDone('ww2', p) + '/10' : '') + ' · 🏅' + p.medals) }
      lines.forEach((l, i) => text(l, 360, r[1] + 102 + i * 34, 24, p && i === lines.length - 1 ? INK : K, 'center', 520));
      addUI(r, () => { selectProfile(d); sfx('bugle'); afterNewGame() }) };
    card([80, 270, 640, 480], 'ПРОСТОЙ', GREEN, ['Спокойная оборона для знакомства.', 'Враги слабее, чернил больше.'], 'easy');
    card([80, 500, 640, 710], 'ОГНЕВОЙ РУБЕЖ', AMBER, ['Враги крепче, волны длиннее.', 'Для тех, кто уже освоился.', 'Медалей больше в 1,25 раза.'], 'mid');
    card([80, 730, 640, 980], 'НАСТОЯЩАЯ ВОЙНА', RED, ['Враги почти вдвое крепче и быстрее,', 'боссы ещё сильнее, чернил меньше.', 'Зато медалей в 1,5 раза больше!'], 'war');
    drawFig(ctx, UF.rifle(1), 140, 470, false, 1.1, 3, .6); drawFig(ctx, UF.mg(1), 600, 700, true, 1, 3, .6); drawFig(ctx, EF.inf(T * 3), 580, 965, true, 1, 5, .8);
  })
}
// ---------- выбор эпохи ----------
function eraRect(i) { const top = 118 + SAFE, h = (VH - top - 96) / 4; return [54, top + i * h, 666, top + (i + 1) * h - 16] }
function drawEra() {
  bgImage(null); drawSpiral(ctx); backBtn(() => { scr = 'diff' }, '← Сложность'); medalsPill(668, 52 + SAFE); title('Главы войны', 400, 52 + SAFE, 50, K, 260);
  text(Tx(DIFF[SAVE.diff].name), 60, VH - 52, 24, SAVE.diff === 'war' ? RED : SAVE.diff === 'mid' ? AMBER : GREEN, 'left', 300);
  smallBtn([468, VH - 74, 668, VH - 30], '🛒 Магазин', K, () => { scr = 'shop' }, 22);
  ERA_LIST.forEach((E, i) => {
    const r = eraRect(i), open = !E.soon && eraOpen(E.id), im = E.img && IMGS[E.img], h = r[3] - r[1], tw = Math.min(250, (h - 16) * .9);
    mbox(r, open ? K : GREY, open ? 3.5 : 2.5, open ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.7)', i * 17 + 3);
    if (im && im.width) { ctx.save(); ctx.globalAlpha = open ? 1 : .35; const sh = im.height * .5, sw = sh * tw / (h - 16); ctx.drawImage(im, (im.width - sw) / 2, im.height * .22, sw, sh, r[0] + 8, r[1] + 8, tw, h - 16); ctx.restore(); ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.strokeRect(r[0] + 8, r[1] + 8, tw, h - 16) }
    else { ctx.save(); ctx.globalAlpha = .5; text('?', r[0] + 8 + tw / 2, (r[1] + r[3]) / 2, 90, GREY, 'center'); ctx.restore() }
    const tx = r[0] + tw + 26, cw = r[2] - tx - 12, cy = (r[1] + r[3]) / 2;
    text((i + 1) + '. ' + Tx(E.name), tx, cy - h * .22, 34, open ? K : GREY, 'left', cw); text(E.sub, tx, cy + 4, 21, GREY, 'left', cw);
    if (open) { const n = eraDone(E.id); text(Tx('Пройдено: ') + n + '/10', tx, cy + h * .24, 24, n >= 10 ? GREEN : INK, 'left', cw); let st = 0; for (let k = 1; k <= 10; k++) st += SAVE.eras[E.id].stars[k] | 0; star(r[2] - 70, cy + h * .24, 11, st > 0); text(st + '/30', r[2] - 54, cy + h * .24, 20, K, 'left') }
    else { lockIcon(r[0] + 8 + tw / 2, cy, 1.4); text(E.soon ? 'Скоро!' : Tx('Пройди 10 уровней: ') + Tx(eraName(ERA_IDS[ERA_IDS.indexOf(E.id) - 1])), tx, cy + h * .24, 20, E.soon ? AMBER : RED, 'left', cw) }
    addUI(r, () => { if (open) { selectEra(E.id); sfx('paper'); scr = 'levels' } else showToast(E.soon ? 'Эта эпоха появится в обновлении' : Tx('Сначала пройди эпоху: ') + Tx(eraName(ERA_IDS[ERA_IDS.indexOf(E.id) - 1]))) });
  });
}
// ---------- выбор уровня ----------
function levelRect(n) { const c = (n - 1) % 2, r = Math.floor((n - 1) / 2), top = 120 + SAFE, rowH = (VH - top - 80) / 5; return [54 + c * 310, top + r * rowH, 354 + c * 310, top + (r + 1) * rowH - 14] }
function drawLevels() {
  bgImage(null); drawSpiral(ctx); backBtn(() => { scr = 'era' }, '← Эпохи'); medalsPill(668, 52 + SAFE); title(Tx(eraName()), 380, 52 + SAFE, 46, K, 260);
  smallBtn([468, VH - 64, 668, VH - 22], '🛒 Магазин', K, () => { scr = 'shop' }, 22); text(Tx(DIFF[SAVE.diff].name), 60, VH - 43, 22, SAVE.diff === 'war' ? RED : SAVE.diff === 'mid' ? AMBER : GREEN, 'left', 390);
  for (let n = 1; n <= 10; n++) {
    const r = levelRect(n), L = LEVELS[n], open = n <= SAVE.unlocked, im = IMGS[L.img]; const tw = r[2] - r[0] - 16, th = Math.max(50, r[3] - r[1] - 88);
    mbox(r, open ? K : GREY, 3, '#fff', n * 11);
    if (im && im.width) { ctx.save(); ctx.globalAlpha = open ? 1 : .35; const sh = im.height * .55 * Math.min(1, th / (tw * 1.6)) + im.height * .1, sy = im.height * .45 - sh / 2; ctx.drawImage(im, im.width * .05, sy, im.width * .9, sh, r[0] + 8, r[1] + 8, tw, th); if (L.snow) { ctx.fillStyle = 'rgba(230,240,255,.4)'; ctx.fillRect(r[0] + 8, r[1] + 8, tw, th) } ctx.restore(); ctx.strokeStyle = K; ctx.lineWidth = 1.5; ctx.strokeRect(r[0] + 8, r[1] + 8, tw, th) }
    text(n + '. ' + Tx(L.name), r[0] + 12, r[3] - 52, 25, open ? K : GREY, 'left', tw - 84);
    for (let s = 0; s < 3; s++) star(r[2] - 66 + s * 24, r[3] - 52, 10, (SAVE.stars[n] | 0) > s);
    text(Tx('Босс: ') + Tx(BOSSES[L.boss].name), r[0] + 12, r[3] - 22, 18, open ? RED : GREY, 'left', tw);
    if (!open) lockIcon((r[0] + r[2]) / 2, r[1] + 8 + th / 2, 1.6);
    if (open) addUI(r, () => openLevel(n)); else addUI(r, () => showToast(Tx('Сначала пройди уровень ') + (n - 1)));
  }
}
function openLevel(n) { selLevel = n; if (n >= 3) { const av = unitsFor(n); squadSel = (SAVE.squad || []).filter(k => av.includes(k)).slice(0, 5); if (!squadSel.length) squadSel = av.slice(0, 5); infoUnit = null; unitInfo = null; scr = 'loadout' } else startLevel(n, ['rifle', 'sniper', 'mg']) }
// ---------- отряд (с 3-го уровня) ----------
const SLOT_X = [139, 263, 388, 512, 636];
function drawLoadout() {
  bgImage('loadout', 'top'); const L = LEVELS[selLevel], EM = MODE && MODE.type === 'endless'; backBtn(() => { scr = EM ? 'endless' : 'levels' });
  mbox([222, 22 + SAFE, 668, 82 + SAFE], K, 3, 'rgba(255,255,255,.95)', 4); title(EM ? Tx('Бесконечный бой') + ' · ' + Tx(eraName()) : Tx('Ур. ') + selLevel + ' · ' + Tx(L.name), 445, 52 + SAFE, 40, K, 420);
  mbox([52, 458, 668, 556], INK, 2.5, 'rgba(255,255,255,.93)', 6);
  if (EM) { text('Волны без конца · каждые 5 волн — босс', 360, 482, 24, RED, 'center', 590); text(Tx('Все враги эпохи. Карта: ') + Tx(L.name), 360, 512, 22, K, 'center', 590) } else {
  text(Tx('Босс: ') + Tx(BOSSES[L.boss].name) + Tx('  ·  Волн: ') + L.waves, 360, 482, 24, RED, 'center', 590);
  if (MODE && MODE.type === 'chal') text(Tx('ИСПЫТАНИЕ: ') + CHALS[MODE.id].name(), 360, 512, 23, RED, 'center', 590); else text((L.newE ? Tx('Новый враг: ') + Tx(ENEMIES[L.newE].name) : Tx('Враги: пехота')) + (L.weather && !WEATHER[L.weather].cosmetic ? Tx('  ·  Погода: ') + Tx(WEATHER[L.weather].name) : ''), 360, 512, 22, K, 'center', 590) }
  text(heroOwned() ? Tx('+ герой бесплатно: ') + Tx(UNITS.hero.name) + Tx('  ·  выбери до 5 бойцов') : Tx('Улучшение бойцов до ') + ROMAN[EM ? 4 : maxUnitLv(selLevel)] + Tx(' уровня  ·  выбери до 5 бойцов'), 360, 540, 20, heroOwned() ? GOLD : GREY, 'center', 590);
  for (let i = 0; i < 5; i++) { const x = SLOT_X[i], y = 638, r = [x - 50, y - 56, x + 50, y + 56]; const k = squadSel[i];
    if (k) { ctx.fillStyle = 'rgba(255,245,209,.85)'; ctx.fillRect(r[0] + 2, r[1] + 2, 96, 108); const f = unitFig(k, 1), s = Math.min(1, 88 / f.bw, 68 / f.bh); drawFig(ctx, f, x - f.cx * s, y + 32, false, s, i * 3, .5); text(Tx(UNITS[k].name), x, y + 46, 15, K, 'center', 94); addUI(r, () => { unitInfo = k }) }
    else text('+', x, y, 40, GREY, 'center') }
  const av = loadoutUnits(selLevel); text('Нажми на бойца — посмотри, кто он, и возьми в отряд', 360, 712, 21, GREY, 'center', 610);
  av.forEach((k, i) => { const c = i % 5, row = Math.floor(i / 5), r = [52 + c * 124, 734 + row * 106, 169 + c * 124, 834 + row * 106], on = squadSel.includes(k), u = UNITS[k], nw = u.from === selLevel;
    mbox(r, on ? AMBER : K, on ? 4 : 2.5, on ? '#fff5d1' : 'rgba(255,255,255,.9)', i * 7 + 3); const f = unitFig(k, 1), s = Math.min(.9, 100 / f.bw, 52 / f.bh); drawFig(ctx, f, (r[0] + r[2]) / 2 - f.cx * s, r[1] + 66, false, s, i, .4);
    text(shortName(u), (r[0] + r[2]) / 2, r[1] + 13, 15, K, 'center', 110); dropIcon(r[0] + 14, r[3] - 15, .6); text(u.cost, r[0] + 24, r[3] - 14, 18, K); if (u.air) text('✈', r[2] - 8, r[3] - 14, 16, INK, 'right');
    if (nw) { ctx.save(); ctx.translate(r[2] - 20, r[1] + 28); ctx.rotate(.3); text('NEW', 0, 0, 15, RED, 'center'); ctx.restore() }
    if (on) text('✓', r[0] + 12, r[1] + 32, 24, GREEN, 'center');
    addUI(r, () => { unitInfo = k; sfx('paper') }) });
  text(Tx('В отряде: ') + squadSel.length + '/5', 60, VH - 74, 26, K);
  bigBtn([380, VH - 116, 668, VH - 34], 'В БОЙ! ▶', RED, () => { SAVE.squad = squadSel.slice(); writeSave(); startLevel(selLevel, squadSel) }, 48, !squadSel.length);
  if (unitInfo) drawUnitInfo();
}
// карточка бойца: описание и характеристики, затем «Взять»
function drawUnitInfo() {
  ui = []; cover(.6); const k = unitInfo, u = UNITS[k], st = unitStats(k, 1), on = squadSel.includes(k), cy = VH / 2;
  mbox([70, cy - 330, 650, cy + 330], K, 4, '#fff', 7); title(Tx(u.name), 360, cy - 280, 56, K, 520);
  const f = unitFig(k, 1), s = Math.min(2.4, 300 / f.bw, 150 / f.bh); drawFig(ctx, f, 360 - f.cx * s, cy - 70, false, s, 5, .6);
  let y = wrapText(u.desc, 360, cy - 30, 500, 26, INK, 34, 'center') + 6;
  const lines = [['Цена', u.cost + Tx(' чернил')]];
  if (u.support) lines.push(['Роль', 'поддержка']); else { lines.push(['Урон', Math.round(st.d) + (u.aoe ? Tx(' по площади') : '')]); lines.push(['Скорострельность', (1 / st.rt).toFixed(1) + Tx(' выстр./сек')]) }
  if (st.r) lines.push(['Дальность', st.r > 1000 ? 'вся карта' : Math.round(st.r) + '']);
  lines.push(['По самолётам ✈', u.air ? 'да' : 'нет']); if (u.ap) lines.push(['Броня', 'пробивает']);
  for (const [a, b] of lines) { text(a, 130, y, 23, GREY); text(Tx(b), 590, y, 23, K, 'right', 260); y += 32 }
  const full = !on && squadSel.length >= 5;
  bigBtn([100, cy + 236, 350, cy + 306], on ? 'УБРАТЬ' : 'ВЗЯТЬ ✓', on ? RED : GREEN, () => { if (on) squadSel = squadSel.filter(x => x !== k); else squadSel.push(k); sfx(on ? 'erase' : 'place'); unitInfo = null }, 38, full);
  bigBtn([370, cy + 236, 620, cy + 306], 'ЗАКРЫТЬ', K, () => { unitInfo = null }, 34);
  if (full) text('В отряде уже 5 бойцов', 225, cy + 222, 18, RED, 'center');
  addUI([-2000, -2000, -1999, -1999], () => { });
}
// ---------- магазин ----------
function drawShop() {
  bgImage('shop', 'top'); backBtn(() => { scr = SAVE ? 'levels' : 'menu' }); medalsPill(668, 52 + SAFE);
  title('Магазин', 360, 470, 56, K, 400, -.02); drawShopTabs(); if (shopTab === 1) return drawShopHeroes();
  text(Tx('Медали дают за победы и звёзды') + ' · ' + Tx('предел ') + shopCap() + '/8', 360, 534, 20, GREY, 'center', 600);
  const rowH = clamp((VH - 560 - 30) / SHOP.length, 84, 110);
  SHOP.forEach((it, i) => { const y = 556 + i * rowH, r = [52, y, 668, y + rowH - 8], lv = shopLv(it.id), locked = it.from && maxUnlocked() < it.from, my = y + (rowH - 8) / 2;
    ctx.globalAlpha = locked ? .5 : 1; mbox(r, K, 2.5, 'rgba(255,255,255,.93)', i * 13 + 2); text(Tx(it.name), 66, my - 14, 25, K, 'left', 310); text(Tx(it.desc), 66, my + 16, 19, GREY, 'left', 320);
    const cap = Math.min(it.max, shopCap()); for (let j = 0; j < it.max; j++) { ctx.strokeStyle = j < cap ? K : '#bbb'; ctx.lineWidth = 2; ctx.strokeRect(386 + j * 14, my - 24, 10, 10); if (j < lv) { ctx.fillStyle = GREEN; ctx.fillRect(388 + j * 14, my - 22, 6, 6) } }
    const br = [506, my - 26, 656, my + 26];
    if (locked) text(Tx('с ') + it.from + Tx('-го уровня'), 581, my, 20, GREY, 'center');
    else if (lv >= it.max) text('МАКС', 581, my, 26, GREEN, 'center');
    else if (lv >= cap) { text('Новая эпоха', 581, my - 10, 19, GREY, 'center', 140); text('откроет ещё', 581, my + 12, 19, GREY, 'center', 140) }
    else { const c = it.cost[lv], can = SAVE.medals >= c; mbox(br, can ? GREEN : GREY, 3, '#fff', i * 5); medalIcon(br[0] + 26, my, .9); text(c, br[0] + 46, my + 1, 26, can ? K : GREY); addUI(br, () => { if (buyShop(it)) { sfx('buy'); showToast(Tx(it.name) + Tx(' — куплено!')) } else { sfx('error'); showToast('Не хватает медалей') } }) }
    ctx.globalAlpha = 1 });
}
// ---------- обучение ----------
function drawTutorial() {
  ui = []; cover(.6); withCenter(() => { const pg = G.tutPages[G.tutI]; mbox([60, 300, 660, 980], INK, 4, '#fff', 3);
  title(pg.t, 360, 360, 60, INK, 520); const f = pg.fig;
  if (f === 'drop') { dropIcon(320, 470, 3); dropIcon(400, 490, 2.2) }
  else if (f === 'base') { ctx.save(); ctx.translate(360, 530); ctx.scale(.7, .7); ctx.translate(-615, -1108); BASE_FIG.forEach((s, k) => drawStroke(ctx, s.p, s.c, s.w, k * 3.3, 1)); ctx.restore() }
  else if (f === 'weather') { text('🌪 ☔ 🌫 ❄ 🌙', 360, 470, 54, K, 'center') }
  else if (f && f.startsWith('boss:')) { const b = f.slice(5); drawFig(ctx, EF[b](T * 3), 360, BOSSES[b].air ? 520 : 545, false, b === 'colossus' ? .9 : ['m_tower', 'm_king', 'm_giant'].includes(b) ? .75 : 1.1, 4, .8) }
  else if (f) { const k = f.replace(/\d$/, ''), lv = +(f.match(/\d$/) || [1])[0]; drawFig(ctx, unitFig(k, lv), 360, 540, false, 1.8, 2, .6) }
  let y = 600; for (const l of pg.l) y = wrapText(l, 360, y, 520, 27, K, 36, 'center') + 8;
  for (let i = 0; i < G.tutPages.length; i++) { ctx.fillStyle = i === G.tutI ? INK : '#ccc'; ctx.beginPath(); ctx.arc(360 + (i - (G.tutPages.length - 1) / 2) * 24, 880, 6, 0, 2 * P); ctx.fill() }
  const last = G.tutI >= G.tutPages.length - 1;
  bigBtn([220, 900, 500, 964], last ? 'ПОНЯТНО!' : 'ДАЛЬШЕ ▶', INK, () => { sfx('paper'); if (last) { SAVE.seen[tutKey(G.n)] = 1; writeSave(); G.phase = 'intro'; G.introT = 0 } else G.tutI++ }, 40) });
}
// ---------- пауза и итоги ----------
function drawPause() {
  ui = []; cover(); withCenter(() => { mbox([110, 330, 610, 990], K, 3.5, '#fff', 2); title('ПАУЗА', 360, 395, 72, K, 400);
  bigBtn([170, 450, 550, 530], 'Продолжить', GREEN, () => { G.phase = 'play' }, 40);
  bigBtn([170, 545, 550, 625], Tx('Музыка: ') + Tx(A.music ? 'вкл' : 'выкл'), K, () => { A.music = !A.music; writeSettings() }, 36);
  bigBtn([170, 640, 550, 720], Tx('Звуки: ') + Tx(A.sfx ? 'вкл' : 'выкл'), K, () => { A.sfx = !A.sfx; writeSettings(); if (!A.sfx) { scribble(false); engine(false) } }, 36);
  bigBtn([170, 735, 550, 815], 'Заново', RED, () => restartLevel(), 40);
  bigBtn([170, 830, 550, 910], MODE && MODE.type !== 'chal' ? 'Выйти' : 'Выйти к уровням', K, () => backFromBattle(), 36);
  text(Tx(DIFF[SAVE.diff].name) + ' · ' + Tx(eraName()) + (G.endless ? Tx(' · бесконечный') : Tx(' · уровень ') + G.n), 360, 950, 22, GREY, 'center', 480) });
}
function restartLevel() { const n = G.n, sq = G.squad; ambStop(); startLevel(n, sq); if (G.phase === 'intro') { G.phase = 'play'; G.introT = 99 } }
function drawWin() {
  if (G.result && G.result.daily) return drawDailyWin();
  ui = []; cover(); withCenter(() => { const r = G.result; mbox([70, 300, 650, 1010], GREEN, 4, '#fff', 5);
  title(G.n === 10 ? ({ ww2: 'ПОБЕДА В ВОЙНЕ!', fut: 'ИГРА ПРОЙДЕНА!' }[ERA] || 'ЭПОХА ПРОЙДЕНА!') : 'ПОБЕДА!', 360, 375, 86, GREEN, 520, -.03);
  for (let i = 0; i < 3; i++) star(250 + i * 110, 490, 40, i < r.stars);
  text(Tx(ERA === 'med' ? 'Замок устоял! HP ' : 'База устояла! HP ') + G.hp + '/' + G.maxHp, 360, 575, 30, K, 'center');
  medalIcon(290, 630, 1.4); text('+' + r.medals + (r.first ? Tx(' (первая победа!)') : ''), 320, 632, 30, K, 'left', 300);
  if (r.chal) text(r.chalOk ? Tx('Испытание пройдено! ') + (r.chalMedals ? '+' + r.chalMedals + Tx(' медалей') : '✓') : Tx('Испытание провалено: ') + CHALS[r.chal].name(), 360, 685, 26, r.chalOk ? GREEN : RED, 'center', 540); else
  if (G.n < 10) text(Tx('Открыт уровень ') + (G.n + 1) + ': ' + Tx(LEVELS[G.n + 1].name), 360, 685, 24, INK, 'center', 520); else if (r.newEra) text(Tx('Открыта новая эпоха: ') + Tx(eraName(r.newEra)) + '!', 360, 685, 26, RED, 'center', 540); else text('Все 10 уровней пройдены. Ты — настоящий командир!', 360, 685, 22, INK, 'center', 520);
  if (G.n === 10) bigBtn([170, 725, 550, 805], r.newEra ? 'НОВАЯ ЭПОХА ▶' : 'К ЭПОХАМ', r.newEra ? RED : GREEN, () => { ambStop(); G = null; scr = 'era' }, 40);
  if (G.n < 10) bigBtn([170, 725, 550, 805], 'ДАЛЬШЕ ▶', GREEN, () => { ambStop(); const n = G.n + 1; G = null; MODE = null; openLevel(n) }, 46);
  const ny = true; bigBtn([170, ny ? 820 : 740, 550, ny ? 892 : 812], 'К УРОВНЯМ', K, () => backFromBattle(), 38);
  bigBtn([170, ny ? 907 : 827, 550, ny ? 979 : 899], 'ЕЩЁ РАЗ', K, () => restartLevel(), 38) });
}
function drawLose() {
  if (G.endless && G.result) return drawEndlessLose();
  ui = []; cover(); withCenter(() => { mbox([80, 360, 640, 920], RED, 4, '#fff', 5); title('ПОРАЖЕНИЕ', 360, 440, 86, RED, 500, -.03);
  text(G.loseWhy || (ERA === 'med' ? 'Замок пал…' : 'База пала…'), 360, 540, 30, K, 'center', 520); text('Попробуй других бойцов или прокачку в магазине', 360, 590, 22, GREY, 'center', 500);
  bigBtn([170, 650, 550, 730], 'ЗАНОВО', RED, () => restartLevel(), 46);
  bigBtn([170, 750, 550, 822], MODE && MODE.type === 'daily' ? 'НАЗАД' : 'К УРОВНЯМ', K, () => backFromBattle(), 38);
  bigBtn([170, 837, 550, 900], 'МАГАЗИН', K, () => { ambStop(); G = null; scr = 'shop'; shopTab = 0 }, 34) });
}
