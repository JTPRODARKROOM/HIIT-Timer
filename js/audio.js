/* Sound engine: tick + beeps (Web Audio) and the coach voice.
   Voice lines are pre-recorded clips in audio/voice/<key>.mp3 (listed in js/voice-manifest.js).
   Anything without a clip (custom text) falls back to the device's built-in speech. */
(function () {
  "use strict";
  const clips = new Set(window.VOICE_CLIPS || []);
  const buffers = new Map();
  const cfg = { voice: true, voiceVol: 1, fx: true, fxVol: 0.8 };
  let ctx = null, fxGain = null, voiceGain = null, comp = null;
  let queue = [], current = null, token = 0, curSrc = null, ttsVoice = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10; comp.knee.value = 8; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.15;
      fxGain = ctx.createGain(); voiceGain = ctx.createGain();
      fxGain.connect(comp); voiceGain.connect(comp); comp.connect(ctx.destination);
      applyVolumes();
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older iOS */ }
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  function applyVolumes() {
    if (!ctx) return;
    fxGain.gain.setTargetAtTime(cfg.fx ? cfg.fxVol : 0, ctx.currentTime, 0.01);
    voiceGain.gain.setTargetAtTime(cfg.voice ? cfg.voiceVol * 1.6 : 0, ctx.currentTime, 0.01);
  }
  function configure(o) { Object.assign(cfg, o); applyVolumes(); if (!cfg.voice) stopVoice(); }

  function tone(freq, dur, delay, type, gain, endFreq) {
    if (!cfg.fx || !ensure()) return;
    const now = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, now);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.006);
    g.gain.setValueAtTime(gain, now + Math.max(0.012, dur - 0.035));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g).connect(fxGain); o.start(now); o.stop(now + dur + 0.05);
  }
  /* clock-like "tick ... tock" */
  function tick(n) { tone(n % 2 ? 1900 : 1500, 0.035, 0, "square", 0.16, n % 2 ? 1500 : 1100); }
  function beep(kind) {
    if (kind === "count") tone(1320, 0.09, 0, "sine", 0.3);
    else if (kind === "go") { tone(880, 0.12, 0, "square", 0.32); tone(1320, 0.34, 0.13, "square", 0.36, 1500); }
    else if (kind === "rest") { tone(990, 0.16, 0, "sine", 0.4, 760); tone(660, 0.34, 0.18, "sine", 0.4, 520); }
    else if (kind === "set") { tone(880, 0.1, 0, "sine", 0.32); tone(1175, 0.18, 0.11, "sine", 0.32); }
    else if (kind === "complete") { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.6 : 0.16, i * 0.16, "triangle", 0.42)); }
  }

  function loadClip(key) {
    if (buffers.has(key)) return buffers.get(key);
    const p = fetch(`audio/voice/${key}.mp3`).then(r => { if (!r.ok) throw new Error("missing"); return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)));
    buffers.set(key, p);
    p.catch(() => { buffers.delete(key); clips.delete(key); });
    return p;
  }
  function preload(keys) { if (!ensure()) return; keys.forEach(k => { if (clips.has(k)) loadClip(k).catch(() => {}); }); }

  function pickTtsVoice() {
    if (ttsVoice || !window.speechSynthesis) return ttsVoice;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    ttsVoice = vs.find(v => /Samantha|Daniel|Google US English|Aaron|Alex/i.test(v.name)) || vs.find(v => v.localService) || vs[0] || null;
    return ttsVoice;
  }
  function tts(text, done) {
    if (!window.speechSynthesis || !text) return done();
    let finished = false;
    const end = () => { if (!finished) { finished = true; clearTimeout(timer); done(); } };
    const u = new SpeechSynthesisUtterance(text);
    const v = pickTtsVoice(); if (v) u.voice = v;
    u.rate = 1.05; u.pitch = 1; u.volume = Math.min(1, cfg.voiceVol);
    u.onend = end; u.onerror = end;
    const timer = setTimeout(end, 1500 + text.length * 110);
    try { speechSynthesis.speak(u); } catch (e) { end(); }
  }
  function next() {
    const part = queue.shift();
    if (!part) { current = null; return; }
    current = part;
    const my = ++token;
    const done = () => { if (my === token) { current = null; curSrc = null; next(); } };
    if (clips.has(part.k) && ensure()) {
      loadClip(part.k).then(buf => {
        if (my !== token) return;
        const src = ctx.createBufferSource();
        src.buffer = buf; src.connect(voiceGain); src.onended = done; src.start(); curSrc = src;
      }).catch(() => { if (my === token) tts(part.t, done); });
    } else tts(part.t, done);
  }
  /* parts: [{k: clipKey, t: fallbackText}] spoken back to back */
  function say(parts, opts) {
    if (!cfg.voice) return;
    if (opts && opts.interrupt) stopVoice();
    queue.push(...parts);
    if (!current) next();
  }
  function stopVoice() {
    queue = []; token++; current = null;
    if (curSrc) { try { curSrc.onended = null; curSrc.stop(); } catch (e) { /* already stopped */ } curSrc = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { ttsVoice = null; };

  window.Sound = { unlock: ensure, configure, tick, beep, say, stopVoice, preload, hasClip: k => clips.has(k), speaking: () => !!current };
})();
