"use strict";
// ======================================================
//  Сохранения (localStorage), версия 2.
//  У каждой сложности — свой профиль: медали, магазин и прогресс по эпохам.
//  Магазин общий для всех эпох внутри сложности. Старое сохранение v1
//  переносится в профиль его сложности (2-я мировая остаётся открытой).
// ======================================================
const SAVE_KEY = 'checkered_battle_save_v1', SAVE_KEY2 = 'checkered_battle_save_v2';
const DIFF = {
  easy: { name: 'Простой', hp: 1, sp: 1, boss: 1, budget: 1, ink: 0, reward: 1, medals: 1 },
  mid: { name: 'Огневой рубеж', hp: 1.5, sp: 1.08, boss: 1.25, budget: 1.25, ink: -5, reward: .85, medals: 1.25 },
  war: { name: 'Настоящая война', hp: 1.6, sp: 1.12, boss: 1.45, budget: 1.4, ink: -10, reward: .8, medals: 1.5, arm: 1, drop: -1.5 },
};
const ERA_IDS = ['med', 'ww2', 'now', 'fut'];
let ROOT = null;   // { v:2, profiles:{easy,mid,war}, last, lastEra }
let SAVE = null;   // текущий профиль; SAVE.unlocked/stars/cleared/squad — прогресс текущей эпохи
function newEraProg() { return { unlocked: 1, stars: {}, cleared: {}, squad: [] } }
function newProfile(diff) { const eras = {}; ERA_IDS.forEach(e => eras[e] = newEraProg()); return { diff, medals: 0, shop: {}, seen: {}, eras, created: Date.now() } }
function fixProfile(p, diff) {
  p.diff = diff; p.medals = Math.max(0, p.medals | 0); p.shop = p.shop || {}; p.seen = p.seen || {}; p.eras = p.eras || {}; for (const k of ['chal', 'heroes', 'chests', 'mapSeen', 'daily', 'login']) p[k] = p[k] && typeof p[k] === 'object' ? p[k] : {}; p.heroTok = p.heroTok | 0;
  for (const e of ERA_IDS) { const q = p.eras[e] = p.eras[e] || newEraProg(); q.unlocked = clamp(q.unlocked | 0 || 1, 1, 10); q.stars = q.stars || {}; q.cleared = q.cleared || {}; q.squad = Array.isArray(q.squad) ? q.squad.filter(k => UNITS[k]) : [] }
  for (const k of ['unlocked', 'stars', 'cleared', 'squad']) Object.defineProperty(p, k, { get() { return p.eras[ERA][k] }, set(v) { p.eras[ERA][k] = v }, enumerable: false, configurable: true });
  return p
}
function loadSave() {
  try {
    let r = JSON.parse(localStorage.getItem(SAVE_KEY2) || 'null');
    if (!r) { // перенос старого сохранения
      const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (o && DIFF[o.diff]) { const p = newProfile(o.diff); p.medals = o.medals; p.shop = o.shop || {}; p.seen = o.seen || {};
        p.eras.ww2 = { unlocked: o.unlocked, stars: o.stars || {}, cleared: o.cleared || {}, squad: o.squad || [], open: 1 };
        r = { v: 2, profiles: { [o.diff]: p }, last: o.diff, lastEra: 'ww2' } }
    }
    if (!r || !r.profiles) return null;
    for (const d of Object.keys(r.profiles)) { if (!DIFF[d] || !r.profiles[d]) { delete r.profiles[d]; continue } fixProfile(r.profiles[d], d) }
    if (!r.profiles[r.last]) r.last = Object.keys(r.profiles)[0]; if (!r.last) return null;
    r.lastEra = ERA_IDS.includes(r.lastEra) ? r.lastEra : 'med'; return r
  } catch (e) { return null }
}
function writeSave() { if (!ROOT) return; try { localStorage.setItem(SAVE_KEY2, JSON.stringify(ROOT)) } catch (e) { } }
function selectProfile(d) {
  if (!ROOT) ROOT = { v: 2, profiles: {}, last: d, lastEra: 'med' };
  if (!ROOT.profiles[d]) ROOT.profiles[d] = fixProfile(newProfile(d), d);
  SAVE = ROOT.profiles[d]; ROOT.last = d; writeSave()
}
function selectEra(e) { setEra(e); if (ROOT) { ROOT.lastEra = e; writeSave() } }
function eraOpen(e, p) { p = p || SAVE; const i = ERA_IDS.indexOf(e); if (i === 0) return true; if (i < 0 || !p) return false; return !!(p.eras[e].open || p.eras[ERA_IDS[i - 1]].cleared[10]) }
// предел прокачки в магазине: по 2 уровня за каждую открытую эпоху (до 8)
function shopCap(p) { p = p || SAVE; if (!p) return 2; return 2 * ERA_IDS.filter(e => eraOpen(e, p)).length }
function eraDone(e, p) { p = p || SAVE; if (!p || !p.eras[e]) return 0; let n = 0; for (let i = 1; i <= 10; i++) if (p.eras[e].cleared[i]) n++; return n }
function maxUnlocked() { if (!SAVE) return 1; return Math.max(...ERA_IDS.map(e => SAVE.eras[e].unlocked)) }
function tutKey(n) { return (ERA === 'ww2' ? '' : ERA + ':') + 't' + n }
function readSettings() { try { const s = JSON.parse(localStorage.getItem('checkered_battle_settings') || '{}'); if (typeof s.music === 'boolean') A.music = s.music; if (typeof s.sfx === 'boolean') A.sfx = s.sfx } catch (e) { } }
function writeSettings() { try { localStorage.setItem('checkered_battle_settings', JSON.stringify({ music: A.music, sfx: A.sfx })) } catch (e) { } setVolumes() }
function shopLv(id) { return SAVE && SAVE.shop[id] | 0 || 0 }
function shopDmgMul() { return 1 + .06 * shopLv('train') }
function diffCfg() { return DIFF[SAVE ? SAVE.diff : 'easy'] }
function buyShop(item) {
  const lv = shopLv(item.id); if (lv >= Math.min(item.max, shopCap())) return false; const c = item.cost[lv]; if (SAVE.medals < c) return false;
  SAVE.medals -= c; SAVE.shop[item.id] = lv + 1; writeSave(); return true
}
// итог уровня: звёзды и медали; после 10-го уровня средневековья открывается 2-я мировая
function finishLevel(n, stars) {
  const first = !SAVE.cleared[n]; const prev = SAVE.stars[n] | 0;
  let medals = 10 + stars * 5; if (first) medals += 20; if (stars > prev) medals += (stars - prev) * 5;
  medals = Math.round(medals * diffCfg().medals * (1 + .3 * ERA_IDS.indexOf(ERA)));
  SAVE.medals += medals; SAVE.cleared[n] = 1; SAVE.stars[n] = Math.max(prev, stars); SAVE.unlocked = Math.max(SAVE.unlocked, Math.min(10, n + 1));
  let newEra = null; const nx = ERA_IDS[ERA_IDS.indexOf(ERA) + 1]; if (n === 10 && nx && !SAVE.eras[nx].open) { SAVE.eras[nx].open = 1; newEra = nx }
  writeSave(); return { medals, first, newEra }
}
