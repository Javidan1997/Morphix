// Tiny synthesized sound for Light Up: no audio files. Starts on the first tap (browser autoplay rules).
export function createSound() {
  let ctx = null, master = null, on = true, noise = null;
  const unlock = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .55;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
    master.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  const ok = () => ctx && on && ctx.state === 'running';
  const src = () => { const s = ctx.createBufferSource(); s.buffer = noise; return s; };

  return {
    unlock,
    toggle() { on = !on; return on; },
    launch() {
      if (!ok()) return;
      const t = ctx.currentTime, s = src(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3200, t + .7);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .08); g.gain.exponentialRampToValueAtTime(.001, t + .75);
      s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + .8);
    },
    boom(size = .8, crackle = false) {
      if (!ok()) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + .5);
      g.gain.setValueAtTime(.9 * size, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.2);
      o.connect(g).connect(master); o.start(t); o.stop(t + 1.3);
      const s = src(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(200, t + .6);
      ng.gain.setValueAtTime(.5 * size, t); ng.gain.exponentialRampToValueAtTime(.001, t + .7);
      s.connect(f).connect(ng).connect(master); s.start(t, Math.random()); s.stop(t + .8);
      if (crackle) for (let i = 0; i < 26; i++) {
        const tt = t + .35 + Math.random() * .9, c = src(), cg = ctx.createGain(), hp = ctx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 3000;
        cg.gain.setValueAtTime(.18, tt); cg.gain.exponentialRampToValueAtTime(.001, tt + .03);
        c.connect(hp).connect(cg).connect(master); c.start(tt, Math.random()); c.stop(tt + .04);
      }
    },
    chime(n = 1) {
      if (!ok()) return;
      const t = ctx.currentTime;
      [1318.5, 1760, 2217, 2637].slice(0, Math.min(4, n + 1)).forEach((f, k) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + k * .06); g.gain.linearRampToValueAtTime(.12, t + k * .06 + .005); g.gain.exponentialRampToValueAtTime(.001, t + k * .06 + .8);
        o.connect(g).connect(master); o.start(t + k * .06); o.stop(t + k * .06 + .9);
      });
    },
    tick(i = 0) {
      if (!ok()) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 660 + i * 60;
      g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
      o.connect(g).connect(master); o.start(t); o.stop(t + .3);
    },
  };
}
