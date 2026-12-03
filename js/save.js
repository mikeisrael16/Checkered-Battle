"use strict";
// ======================================================
//  Сохранения (localStorage). Сложность выбирается один раз и не меняется.
// ======================================================
const SAVE_KEY = 'checkered_battle_save_v1';
const DIFF = {
  easy: { name: 'Простой', hp: 1, sp: 1, boss: 1, budget: 1, ink: 0, reward: 1, medals: 1 },
  mid: { name: 'Огневой рубеж', hp: 1.5, sp: 1.08, boss: 1.4, budget: 1.25, ink: -20, reward: .85, medals: 1.25 },
  war: { name: 'Настоящая война', hp: 1.75, sp: 1.12, boss: 1.65, budget: 1.4, ink: -30, reward: .8, medals: 1.5, arm: 1, drop: -1.5 },
};
let SAVE = null;
function newSave(diff) {
  return { v: 1, diff, unlocked: 1, stars: {}, cleared: {}, medals: 0, shop: {}, seen: {}, squad: [], settings: { music: A.music, sfx: A.sfx }, created: Date.now() }
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null; const s = JSON.parse(raw);
    if (!s || !DIFF[s.diff]) return null;
    // защита от повреждённых/старых полей
    s.unlocked = clamp(s.unlocked | 0 || 1, 1, 10); s.stars = s.stars || {}; s.cleared = s.cleared || {}; s.medals = Math.max(0, s.medals | 0);
    s.shop = s.shop || {}; s.seen = s.seen || {}; s.squad = Array.isArray(s.squad) ? s.squad.filter(k => UNITS[k]) : []; s.settings = s.settings || { music: true, sfx: true };
    return s
  } catch (e) { return null }
}
function writeSave() { if (!SAVE) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)) } catch (e) { } }
function readSettings() { try { const s = JSON.parse(localStorage.getItem('checkered_battle_settings') || '{}'); if (typeof s.music === 'boolean') A.music = s.music; if (typeof s.sfx === 'boolean') A.sfx = s.sfx } catch (e) { } }
function writeSettings() { try { localStorage.setItem('checkered_battle_settings', JSON.stringify({ music: A.music, sfx: A.sfx })) } catch (e) { } setVolumes() }
function shopLv(id) { return SAVE && SAVE.shop[id] | 0 || 0 }
function shopDmgMul() { return 1 + .1 * shopLv('train') }
function diffCfg() { return DIFF[SAVE ? SAVE.diff : 'easy'] }
function buyShop(item) {
  const lv = shopLv(item.id); if (lv >= item.max) return false; const c = item.cost[lv]; if (SAVE.medals < c) return false;
  SAVE.medals -= c; SAVE.shop[item.id] = lv + 1; writeSave(); return true
}
// итог уровня: звёзды и медали
function finishLevel(n, stars) {
  const first = !SAVE.cleared[n]; const prev = SAVE.stars[n] | 0;
  let medals = 10 + stars * 5; if (first) medals += 20; if (stars > prev) medals += (stars - prev) * 5;
  medals = Math.round(medals * diffCfg().medals);
  SAVE.medals += medals; SAVE.cleared[n] = 1; SAVE.stars[n] = Math.max(prev, stars); SAVE.unlocked = Math.max(SAVE.unlocked, Math.min(10, n + 1)); writeSave();
  return { medals, first }
}
