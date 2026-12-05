"use strict";
// ======================================================
//  Звук: всё синтезируется кодом (Web Audio), без файлов
// ======================================================
const A = { ctx: null, music: true, sfx: true };
function audioInit() {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const C = new AC(); A.ctx = C;
  A.master = C.createGain(); A.master.gain.value = .9; A.master.connect(C.destination);
  A.sfxG = C.createGain(); A.sfxG.gain.value = A.sfx ? .7 : 0; A.sfxG.connect(A.master);
  A.musG = C.createGain(); A.musG.gain.value = A.music ? .3 : 0; A.musG.connect(A.master);
  A.ambG = C.createGain(); A.ambG.gain.value = A.sfx ? .5 : 0; A.ambG.connect(A.master);
  const b = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; A.noise = b;
  A.delay = C.createDelay(); A.delay.delayTime.value = .17; A.fb = C.createGain(); A.fb.gain.value = .32; A.delay.connect(A.fb); A.fb.connect(A.delay); A.delay.connect(A.sfxG);
  // музыкальный «зал» — лёгкое эхо
  A.rev = C.createDelay(); A.rev.delayTime.value = .29; A.revG = C.createGain(); A.revG.gain.value = .28; A.rev.connect(A.revG); A.revG.connect(A.rev); A.revG.connect(A.musG);
}
function setVolumes() { if (!A.ctx) return; const t = A.ctx.currentTime; A.sfxG.gain.setTargetAtTime(A.sfx ? .7 : 0, t, .05); A.ambG.gain.setTargetAtTime(A.sfx ? .5 : 0, t, .05); A.musG.gain.setTargetAtTime(A.music ? .3 : 0, t, .05) }
function nb(t, dur, type, freq, q, g, dest, f2) {
  const C = A.ctx, s = C.createBufferSource(); s.buffer = A.noise; const f = C.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q;
  const gn = C.createGain(); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(gn); gn.connect(dest || A.sfxG); s.start(t, Math.random() * .5); s.stop(t + dur + .03)
}
function tone(t, f, d, type, g, dest, f2, att) {
  const C = A.ctx, o = C.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  const gn = C.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + (att || .008)); gn.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gn); gn.connect(dest || A.sfxG); o.start(t); o.stop(t + d + .03)
}
function brass(t, f, d, g, dest) {
  const C = A.ctx, o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(2300, t + .05);
  const gn = C.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + .03); gn.gain.setValueAtTime(g, t + d * .7); gn.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(fl); fl.connect(gn); gn.connect(dest || A.sfxG); o.start(t); o.stop(t + d + .05)
}
const mf = m => 440 * Math.pow(2, (m - 69) / 12); const lastS = {};
function sfx(n) {
  if (!A.ctx || !A.sfx || A.ctx.state !== 'running') return; const t = A.ctx.currentTime;
  const thr = { ar: .12, laser: .06, pulse: .05, plasma: .1, rail: .1, ion: .2, heli: .5, hum: .5, bow: .05, xbow: .05, knife: .04, sling: .05, mg: .045, rifle: .05, smg: .04, die: .05, drop: .05, click: .05, splat: .06, pickup: .04, expl: .08, flame: .3, heal: .3 }[n] || .02;
  if (lastS[n] && t - lastS[n] < thr) return; lastS[n] = t;
  switch (n) {
    case 'ar': for (let i = 0; i < 3; i++) { nb(t + i * .07, .06, 'bandpass', 1700 + i * 100, .8, .5); tone(t + i * .07, 170, .05, 'sine', .3, null, 60) } break;
    case 'laser': tone(t, 1500 + Math.random() * 200, .16, 'sawtooth', .1, null, 260); tone(t, 3000, .07, 'sine', .07, null, 900); break;
    case 'pulse': tone(t, 950 + Math.random() * 150, .06, 'square', .06, null, 380); break;
    case 'plasma': tone(t, 320, .28, 'sawtooth', .16, null, 70); nb(t, .22, 'lowpass', 900, 1, .25); tone(t, 1200, .1, 'sine', .08, null, 200); break;
    case 'rail': tone(t, 400, .14, 'sine', .08, null, 2600); nb(t + .12, .1, 'highpass', 2600, .7, .55); tone(t + .12, 150, .25, 'square', .12, null, 50); nb(t + .12, .3, 'bandpass', 900, .8, .2, A.delay); break;
    case 'ion': tone(t, 140, .55, 'sawtooth', .22, null, 40); nb(t, .45, 'bandpass', 700, .6, .35, null, 180); tone(t, 2200, .2, 'sine', .06, null, 300); break;
    case 'heli': for (let i = 0; i < 10; i++) nb(t + i * .075, .05, 'lowpass', 380, 1, .28); break;
    case 'hum': tone(t, 70, 1.2, 'sawtooth', .14, null, 150); tone(t, 140, 1.2, 'sine', .1, null, 300); break;
    case 'atgm': nb(t, .2, 'highpass', 1500, .7, .4); nb(t + .05, .6, 'bandpass', 700, .6, .4, null, 2600); break;
    case 'bow': tone(t, 210 + Math.random() * 30, .16, 'triangle', .22, null, 120); nb(t + .01, .12, 'bandpass', 2600, 1.4, .22, null, 900); break;
    case 'xbow': nb(t, .05, 'highpass', 2200, .8, .45); tone(t, 140, .12, 'square', .08, null, 70); nb(t + .02, .14, 'bandpass', 1800, 1.2, .2, null, 700); break;
    case 'knife': nb(t, .09, 'bandpass', 3200 + Math.random() * 600, 2, .22, null, 1400); break;
    case 'sling': nb(t, .18, 'bandpass', 900, 1.5, .2, null, 2400); tone(t + .12, 500, .05, 'triangle', .1, null, 250); break;
    case 'catapult': tone(t, 90, .25, 'sine', .5, null, 45); nb(t, .08, 'lowpass', 700, .8, .5); nb(t + .05, .3, 'bandpass', 600, 1, .2, null, 1600); break;
    case 'trap': tone(t, 1500, .05, 'square', .12, null, 400); nb(t, .07, 'highpass', 3000, .8, .4); tone(t + .03, 180, .1, 'square', .1, null, 90); break;
    case 'roar': { const C = A.ctx, o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(160, t); o.frequency.linearRampToValueAtTime(70, t + 1.1); const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = C.createGain();
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .12); g.gain.exponentialRampToValueAtTime(.001, t + 1.2); o.connect(f); f.connect(g); g.connect(A.sfxG); o.start(t); o.stop(t + 1.25); nb(t, 1, 'bandpass', 500, .8, .35, null, 200); break }
    case 'rifle': nb(t, .14, 'bandpass', 1400, .8, .7); tone(t, 160, .12, 'sine', .5, null, 50); break;
    case 'smg': nb(t, .05, 'bandpass', 2200, 1.2, .4); break;
    case 'sniper': nb(t, .08, 'highpass', 2600, .7, .8); nb(t, .4, 'lowpass', 900, .7, .7); nb(t, .25, 'bandpass', 1200, 1, .35, A.delay); tone(t, 120, .25, 'sine', .6, null, 40); break;
    case 'mg': nb(t, .06, 'bandpass', 1900 + Math.random() * 400, 1.2, .45); tone(t, 220, .04, 'square', .05, null, 90); break;
    case 'hmg': nb(t, .08, 'bandpass', 1200 + Math.random() * 300, 1, .55); tone(t, 140, .06, 'square', .06, null, 60); break;
    case 'thump': tone(t, 180, .18, 'sine', .5, null, 60); nb(t, .1, 'lowpass', 600, .7, .3); break;
    case 'mortar': tone(t, 260, .25, 'sine', .45, null, 90); nb(t, .2, 'bandpass', 800, .8, .35); break;
    case 'cannon': nb(t, .5, 'lowpass', 700, .7, 1, null, 120); tone(t, 90, .4, 'sine', .8, null, 35); nb(t, .08, 'highpass', 1800, .7, .6); break;
    case 'aa': nb(t, .07, 'bandpass', 1600, 1, .5); tone(t, 300, .05, 'square', .06, null, 150); break;
    case 'rocket': nb(t, .45, 'bandpass', 900, .7, .55, null, 3000); break;
    case 'flame': nb(t, .6, 'bandpass', 600, .6, .45, null, 1800); break;
    case 'die': tone(t, 300 + Math.random() * 80, .22, 'triangle', .18, null, 110); break;
    case 'splat': nb(t, .12, 'lowpass', 500, 1, .35); break;
    case 'drop': tone(t, 1300 + Math.random() * 300, .12, 'sine', .16, null, 1900); break;
    case 'pickup': tone(t, 880, .08, 'triangle', .22, null, 1320); tone(t + .06, 1320, .12, 'sine', .18, null, 1760); break;
    case 'land': tone(t, 600, .06, 'sine', .12, null, 300); break;
    case 'place': tone(t, 220, .1, 'sine', .35, null, 90); tone(t + .06, 660, .12, 'triangle', .15); break;
    case 'error': tone(t, 150, .16, 'square', .12); tone(t + .09, 110, .2, 'square', .12); break;
    case 'click': tone(t, 750, .05, 'triangle', .15, null, 500); break;
    case 'paper': nb(t, .12, 'highpass', 3000, .7, .25); nb(t + .05, .1, 'bandpass', 5000, 1, .15); break;
    case 'castle': tone(t, 70, .35, 'sine', .6, null, 40); nb(t, .25, 'lowpass', 500, .7, .5); break;
    case 'heal': tone(t, 660, .15, 'sine', .15); tone(t + .1, 880, .2, 'sine', .15); break;
    case 'upgrade': [60, 64, 67, 72].forEach((m, i) => tone(t + i * .07, mf(m + 12), .2, 'triangle', .2)); break;
    case 'buy': [67, 72, 76, 79].forEach((m, i) => tone(t + i * .06, mf(m + 12), .25, 'triangle', .2)); nb(t, .1, 'highpass', 6000, .7, .15); break;
    case 'erase': for (let i = 0; i < 5; i++) nb(t + i * .07, .07, 'bandpass', 500 + Math.random() * 300, 1.5, .35); break;
    case 'bugle': [[67, .13], [72, .13], [76, .13], [79, .35], [76, .13], [79, .5]].reduce((tt, [m, d]) => { brass(tt, mf(m), d, .22); return tt + d + .02 }, t); break;
    case 'clear': [[72, .12], [76, .12], [79, .12], [84, .4]].reduce((tt, [m, d]) => { brass(tt, mf(m), d, .18); return tt + d + .02 }, t); break;
    case 'win': [[72, .15], [72, .1], [72, .1], [76, .3], [74, .15], [76, .15], [79, .7]].reduce((tt, [m, d]) => { brass(tt, mf(m), d, .22); return tt + d + .03 }, t); [60, 64, 67].forEach(m => tone(t + 1.4, mf(m), 1.2, 'triangle', .12)); break;
    case 'lose': [[67, .35], [63, .35], [60, .35], [55, 1]].reduce((tt, [m, d]) => { brass(tt, mf(m), d, .2); return tt + d + .05 }, t); break;
    case 'expl': nb(t, .7, 'lowpass', 500, .7, .8, null, 80); tone(t, 60, .5, 'sine', .6, null, 30); break;
    case 'bigboom': nb(t, 1.8, 'lowpass', 900, .7, 1.1, null, 60); tone(t, 55, 1.4, 'sine', .9, null, 24); nb(t, .35, 'bandpass', 1500, .8, .7); nb(t + .25, 1.2, 'lowpass', 400, .7, .5);
      for (let i = 0; i < 6; i++) nb(t + .3 + i * .18, .15, 'bandpass', 800 + Math.random() * 1500, 2, .25); break;
    case 'plane': { const C = A.ctx, o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(95, t + 2.5); const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .8); g.gain.linearRampToValueAtTime(0, t + 3); o.connect(f); f.connect(g); g.connect(A.sfxG); o.start(t); o.stop(t + 3.1); break }
    case 'whistle': tone(t, 1400, .7, 'sine', .08, null, 500, .2); break;
    case 'thunder': nb(t, 2.4, 'lowpass', 300, .7, .9, A.ambG, 60); nb(t, .3, 'lowpass', 1200, .7, .4, A.ambG); break;
    case 'alarm': { const C = A.ctx, o = C.createOscillator(); o.type = 'square'; const g = C.createGain(); g.gain.value = .07; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500;
      o.frequency.setValueAtTime(500, t); for (let i = 0; i < 3; i++) { o.frequency.linearRampToValueAtTime(820, t + i * .6 + .3); o.frequency.linearRampToValueAtTime(500, t + i * .6 + .6) }
      g.gain.setValueAtTime(.07, t + 1.7); g.gain.linearRampToValueAtTime(0, t + 1.8); o.connect(f); f.connect(g); g.connect(A.sfxG); o.start(t); o.stop(t + 1.85); break }
  }
}
// скрип фломастера
let scrib = null;
function scribble(on) {
  if (!A.ctx) return;
  if (on && !scrib && A.sfx) { const C = A.ctx, s = C.createBufferSource(); s.buffer = A.noise; s.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 5; f.frequency.value = 3000;
    const f2 = C.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 1400; const g = C.createGain(); g.gain.value = 0; s.connect(f); f.connect(f2); f2.connect(g); g.connect(A.sfxG); s.start(); scrib = { s, f, g, t: 0 } }
  else if (!on && scrib) { scrib.g.gain.setTargetAtTime(0, A.ctx.currentTime, .03); const s = scrib.s; setTimeout(() => { try { s.stop() } catch (e) { } }, 250); scrib = null }
}
function scribbleTick() { if (!scrib) return; const now = A.ctx.currentTime; if (now > scrib.t) { scrib.f.frequency.setTargetAtTime(2000 + Math.random() * 3800, now, .02); scrib.g.gain.setTargetAtTime(Math.random() < .22 ? .015 : .25 + Math.random() * .25, now, .015); scrib.t = now + .04 + Math.random() * .11 } }
// мотор босса
let eng = null;
function engine(on, kind) {
  if (!A.ctx) return;
  if (on && !eng && A.sfx) { const C = A.ctx, o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = kind === 'air' ? 80 : 42; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'air' ? 600 : 220;
    const g = C.createGain(); g.gain.value = .12; const l = C.createOscillator(); l.frequency.value = kind === 'air' ? 14 : 9; const lg = C.createGain(); lg.gain.value = .07; l.connect(lg); lg.connect(g.gain); o.connect(f); f.connect(g); g.connect(A.sfxG); o.start(); l.start(); eng = { o, l, g } }
  else if (!on && eng) { eng.g.gain.setTargetAtTime(0, A.ctx.currentTime, .1); const e = eng; setTimeout(() => { try { e.o.stop(); e.l.stop() } catch (_) { } }, 600); eng = null }
}
// фоновые петли: ветер / дождь
const loops = {};
function ambLoop(name, gain) {
  if (!A.ctx) return; let L = loops[name];
  if (!L) { const C = A.ctx, s = C.createBufferSource(); s.buffer = A.noise; s.loop = true; const f = C.createBiquadFilter();
    if (name === 'rain') { f.type = 'highpass'; f.frequency.value = 2500 } else { f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .8 }
    const g = C.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(A.ambG); s.start(); L = loops[name] = { s, f, g } }
  L.g.gain.setTargetAtTime(gain, A.ctx.currentTime, .4);
  if (name === 'wind') L.f.frequency.setTargetAtTime(300 + Math.sin(T * .7) * 120 + gain * 400, A.ctx.currentTime, .5);
}
function ambStop() { for (const k in loops) loops[k].g.gain.setTargetAtTime(0, A.ctx.currentTime, .3) }
let ambBoomT = 5;
function ambTick(dt, battle) {
  if (!A.ctx || !A.sfx || A.ctx.state !== 'running') return;
  if (battle) { ambBoomT -= dt; if (ambBoomT <= 0) { ambBoomT = rr(6, 15); const t = A.ctx.currentTime; nb(t, 2.2, 'lowpass', 220, .7, .35, A.ambG, 50); if (Math.random() < .4) for (let i = 0; i < 5; i++) nb(t + 1 + i * .09, .05, 'bandpass', 900, 1, .05, A.ambG) } }
}

// ---------------- музыка ----------------
// ---- музыка боя из файлов: обычная и для босса ----
// Web Audio: буфер крутится по кругу без пауз (лишняя тишина от MP3 по краям отрезается).
// Если загрузка через fetch невозможна (открыто как файл) — запасной вариант <audio loop>.
const TRACKS = {};
// Вторая мировая — короткие петли (буфер Web Audio). Остальные эпохи — длинные треки:
// они играют через <audio> (не держат в памяти десятки МБ) и подключены к Web Audio для плавной громкости.
function trackKey(mode) { return mode + (ERA === 'ww2' ? '' : '_' + ERA) }
function getTrack(key) {
  if (TRACKS[key]) return TRACKS[key]; if (!A.ctx) return null;
  const T0 = TRACKS[key] = { v: 0, src: null, buf: null, el: null, g: A.ctx.createGain(), boss: key.startsWith('boss') }; T0.g.gain.value = 0; T0.g.connect(A.master);
  const url = 'assets/audio/music_' + key + '.mp3';
  const asEl = () => { const el = new Audio(url); el.loop = true; el.preload = 'auto'; el.crossOrigin = 'anonymous'; T0.el = el; try { A.ctx.createMediaElementSource(el).connect(T0.g); T0.wa = true } catch (e) { el.volume = 0 } };
  if (ERA !== 'ww2' && key.includes('_')) asEl();
  else fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(ab => new Promise((res, rej) => A.ctx.decodeAudioData(ab, res, rej))).then(buf => { T0.buf = buf; T0.loop = trimBuffer(buf) }).catch(asEl);
  return T0
}
function trimBuffer(buf) {
  const d = buf.getChannelData(0), n = d.length; let s = 0, e = n - 1; while (s < n && Math.abs(d[s]) < 1e-4) s++; while (e > s && Math.abs(d[e]) < 1e-4) e--;
  return [s / buf.sampleRate, (e + 1) / buf.sampleRate]
}
function trackTick(mode, dt) {
  if (!A.ctx) return; const want = mode === 'battle' || mode === 'boss' ? trackKey(mode) : null; if (want) { getTrack(want); if (mode === 'battle') getTrack(trackKey('boss')) }
  for (const k in TRACKS) {
    const tk = TRACKS[k], on = A.music && k === want && !document.hidden, tgt = on ? (tk.boss ? .6 : .5) : 0;
    tk.v += (tgt - tk.v) * Math.min(1, dt * (on ? 1.2 : 2.5)); if (Math.abs(tk.v - tgt) < .004) tk.v = tgt;
    if (tk.buf) {
      tk.g.gain.setTargetAtTime(tk.v, A.ctx.currentTime, .03);
      if (on && !tk.src) { const s = A.ctx.createBufferSource(); s.buffer = tk.buf; s.loop = true; s.loopStart = tk.loop[0]; s.loopEnd = tk.loop[1]; s.connect(tk.g); s.start(0, tk.loop[0]); tk.src = s }
      if (!on && tk.v <= .004 && tk.src) { try { tk.src.stop() } catch (e) { } tk.src = null }
    } else if (tk.el) {
      const a = tk.el; if (tk.wa) tk.g.gain.setTargetAtTime(tk.v, A.ctx.currentTime, .03); else try { a.volume = clamp(tk.v, 0, 1) } catch (e) { }
      if (on && a.paused) { if (tk.boss && tk.v < .02) try { a.currentTime = 0 } catch (e) { } const p = a.play(); if (p && p.catch) p.catch(() => { }) }
      if (!on && tk.v <= .004 && !a.paused) a.pause()
    }
  }
}
// эпичная музыка трейлера: слои включаются по времени ролика
const TMEL = [62, 0, 65, 69, 67, 0, 65, 64, 62, 0, 57, 0, 62, 65, 69, 74, 72, 0, 70, 69, 67, 0, 65, 67, 69, 0, 0, 0, 74, 0, 0, 0];
function trailerMusic() {
  const C = A.ctx, e8 = 60 / 84 / 2; if (mus.next < C.currentTime) mus.next = C.currentTime + .05;
  while (mus.next < C.currentTime + .25) {
    const t = mus.next, i = mus.step, tt = TR ? TR.t + (t - C.currentTime) : 99;
    if (tt < 12.4) { if (i % 16 === 0) { pad(t, mf(50), e8 * 17); pad(t, mf(57), e8 * 17); tone(t, mf(38), e8 * 16, 'sine', .25, A.musG, null, .8) } if (tt > 4.5 && i % 4 === 0) musicBox(t, mf([62, 65, 69, 74, 69, 65, 62, 57][(i / 4) % 8])) }
    else if (tt < 15) { }
    else if (tt < 21.3) { if (i % 4 === 0) { tone(t, 58, .6, 'sine', .75, A.musG, 32); nb(t, .4, 'lowpass', 180, .7, .5, A.musG) } if (i % 8 === 6) tone(t, 70, .4, 'sine', .5, A.musG, 35);
      if (i % 8 === 0) { brass(t, mf(38), e8 * 4, .12, A.musG); brass(t, mf(45), e8 * 4, .08, A.musG) } if (i % 16 === 0) pad(t, mf(50), e8 * 17) }
    else if (tt < 29.4) { if (i % 2 === 0) { tone(t, 58, .45, 'sine', .8, A.musG, 32); nb(t, .3, 'lowpass', 200, .7, .45, A.musG) } if (i % 4 === 2) nb(t, .15, 'bandpass', 2200, .6, .3, A.musG);
      if (i % 16 >= 13) { nb(t, .06, 'bandpass', 2400, .6, .25, A.musG); nb(t + e8 / 2, .06, 'bandpass', 2400, .6, .25, A.musG) }
      const m = TMEL[i % 32]; if (m) { brass(t, mf(m), e8 * 1.8, .14, A.musG); brass(t, mf(m - 12), e8 * 1.8, .07, A.musG) }
      if (i % 8 === 0) { tone(t, mf(38), e8 * 7, 'sawtooth', .1, A.musG); pad(t, mf(50), e8 * 9) } }
    else if (tt < 40) { if (i % 16 === 0) { pad(t, mf(50), e8 * 17); pad(t, mf(54), e8 * 17); pad(t, mf(57), e8 * 17) } if (i % 8 === 0) tone(t, 50, .9, 'sine', .45, A.musG, 30) }
    mus.next += e8; mus.step++
  }
}
// 0: меню (вальс-шкатулка), 1: бой (марш), 2: босс (тревожная)
const MUS = {
  menu: { bpm: 84, mel: [76, 0, 72, 0, 69, 72, 77, 0, 76, 74, 72, 0, 76, 0, 72, 0, 67, 72, 74, 0, 71, 0, 67, 0, 72, 0, 76, 0, 81, 79, 77, 0, 74, 0, 77, 76, 74, 0, 71, 68, 71, 0, 69, 0, 0, 0, 0, 0],
    ch: [[45, 0], [41, 1], [48, 1], [43, 1], [45, 0], [50, 0], [40, 1], [45, 0]] },
  battle: { bpm: 118, mel: [67, 0, 72, 0, 71, 72, 74, 0, 71, 0, 67, 0, 62, 0, 67, 0, 69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 65, 0, 69, 72, 0, 0, 67, 0, 72, 0, 71, 72, 74, 0, 76, 0, 74, 0, 71, 0, 67, 0, 69, 72, 77, 76, 74, 0, 71, 0, 72, 0, 67, 0, 72, 0, 0, 0],
    bas: [48, 48, 43, 43, 45, 45, 41, 41, 48, 48, 43, 43, 41, 43, 48, 48] },
  boss: { bpm: 140, mel: [69, 0, 69, 72, 71, 0, 69, 0, 68, 0, 64, 0, 68, 71, 0, 0, 69, 0, 69, 72, 76, 0, 74, 72, 71, 0, 68, 0, 64, 0, 0, 0, 72, 0, 72, 74, 76, 0, 77, 76, 74, 0, 71, 0, 68, 0, 71, 0, 69, 72, 76, 0, 75, 0, 74, 0, 69, 0, 64, 0, 57, 0, 0, 0],
    bas: [45, 45, 40, 40, 45, 45, 40, 40, 41, 41, 43, 43, 40, 40, 45, 45] }
};
const mus = { next: 0, step: 0, mode: '' };
function lead(t, f, d, g) {
  const C = A.ctx, o = C.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const v = C.createOscillator(); v.frequency.value = 5.5; const vg = C.createGain(); vg.gain.value = f * .012; v.connect(vg); vg.connect(o.frequency);
  const gn = C.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g || .2, t + .02); gn.gain.setValueAtTime(g || .2, t + d * .6); gn.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gn); gn.connect(A.musG); o.start(t); v.start(t); o.stop(t + d + .03); v.stop(t + d + .03);
  const o2 = C.createOscillator(); o2.type = 'square'; o2.frequency.value = f; const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 3; bp.Q.value = 3;
  const g2 = C.createGain(); g2.gain.setValueAtTime(.0001, t); g2.gain.exponentialRampToValueAtTime(.05, t + .02); g2.gain.exponentialRampToValueAtTime(.0001, t + d); o2.connect(bp); bp.connect(g2); g2.connect(A.musG); o2.start(t); o2.stop(t + d + .03)
}
function musicBox(t, f) { tone(t, f, 1.4, 'sine', .16, A.musG); tone(t, f * 2, .6, 'sine', .04, A.musG); tone(t, f, 1.2, 'sine', .05, A.rev) }
function pad(t, f, d) { for (const k of [1, 1.5, 2]) { const C = A.ctx, o = C.createOscillator(); o.type = 'triangle'; o.frequency.value = f * k * (1 + (Math.random() - .5) * .004); const g = C.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(A.musG); o.start(t); o.stop(t + d + .05) } }
function musicTick(mode) {
  if (!A.ctx || !A.music || A.ctx.state !== 'running') return; const C = A.ctx;
  if (mode !== mus.mode) { mus.mode = mode; mus.step = 0; mus.next = C.currentTime + .1 }
  if (!mode) return;
  if (mode === 'trailer') { trailerMusic(); return }
  if (mode === 'battle' || mode === 'boss') return; // играют файлы (trackTick)
  const M = MUS[mode], e8 = 60 / M.bpm / 2;
  if (mus.next < C.currentTime) mus.next = C.currentTime + .05;
  while (mus.next < C.currentTime + .25) {
    const t = mus.next;
    if (mode === 'menu') {
      const i = mus.step % 48, e = i % 6, bar = Math.floor(i / 6), m = M.mel[i], ch = M.ch[bar];
      if (m) musicBox(t, mf(m));
      if (e === 0) { pad(t, mf(ch[0] + 12), e8 * 6.5); tone(t, mf(ch[0] - 12 + 12), e8 * 5, 'sine', .22, A.musG) }
      if (e === 2 || e === 4) { const third = ch[1] ? 4 : 3; tone(t, mf(ch[0] + 12 + third), e8 * 1.5, 'triangle', .05, A.musG); tone(t, mf(ch[0] + 19), e8 * 1.5, 'triangle', .04, A.musG) }
    } else if (mode === 'battle') {
      const i = mus.step % 64, e = i % 8, m = M.mel[i];
      if (m) lead(t, mf(m), e8 * 1.7);
      const r = M.bas[Math.floor(i / 4)] - 12; if (e % 2 === 0) tone(t, mf(i % 4 === 0 ? r : r + 7), e8 * .9, 'triangle', .35, A.musG);
      if (e === 0 || e === 4) tone(t, 110, .15, 'sine', .45, A.musG, 45); if (e === 2 || e === 6) nb(t, .09, 'bandpass', 2500, .6, .16, A.musG);
      if (G && G.waveRun && e % 2 === 1) nb(t, .03, 'highpass', 7000, .7, .08, A.musG);
    } else {
      const i = mus.step % 64, e = i % 8, bar = Math.floor(i / 8), m = M.mel[i];
      if (m) brass(t, mf(m), e8 * 1.6, .11, A.musG);
      const r = M.bas[Math.floor(i / 4)] - 12; tone(t, mf(r), e8 * .7, 'sawtooth', .16, A.musG); tone(t, mf(r - 12), e8 * .8, 'sine', .3, A.musG);
      if (e % 2 === 0) tone(t, 95, .18, 'sine', .6, A.musG, 40);
      if (e === 2 || e === 6) nb(t, .12, 'bandpass', 2200, .6, .24, A.musG);
      if (bar % 2 === 1 && e >= 6) { nb(t, .05, 'bandpass', 2400, .6, .18, A.musG); nb(t + e8 / 2, .05, 'bandpass', 2400, .6, .2, A.musG) }
      nb(t, .03, 'highpass', 7000, .7, .1, A.musG);
      if (e === 0 && bar % 2 === 0) { brass(t, mf(r + 24), e8 * 3, .06, A.musG); brass(t, mf(r + 27), e8 * 3, .05, A.musG) }
    }
    mus.next += e8; mus.step++
  }
}
