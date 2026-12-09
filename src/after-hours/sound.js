// AFTER HOURS sound: all synthesized with Web Audio (no files). Starts on the first click/tap (autoplay rules).
export function createSound() {
  let ctx = null, master = null, on = true, noise = null, hum = null, beat = null, drone = null;
  const ok = () => ctx && on && ctx.state === 'running';
  const src = () => { const s = ctx.createBufferSource(); s.buffer = noise; return s; };
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
    master.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // HVAC / fluorescent hum: filtered noise + 50 Hz mains buzz, its level follows the house lights
    const n = src(); n.loop = true; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const hg = ctx.createGain(); hg.gain.value = 0;
    const buzz = ctx.createOscillator(); buzz.type = 'sawtooth'; buzz.frequency.value = 100; const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 200; bf.Q.value = 8;
    const bg = ctx.createGain(); bg.gain.value = .05;
    n.connect(lp).connect(hg); buzz.connect(bf).connect(bg).connect(hg); hg.connect(master); n.start(); buzz.start();
    hum = hg;

    // low dread drone, rises as the showroom goes dark
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.frequency.value = 43; o2.frequency.value = 43.6; o1.type = o2.type = 'sine';
    const dg = ctx.createGain(); dg.gain.value = 0; o1.connect(dg); o2.connect(dg); dg.connect(master); o1.start(); o2.start();
    drone = dg;

    // heartbeat bus
    beat = { gain: 0, next: 0 };
  }

  return {
    unlock,
    toggle() { on = !on; if (master) master.gain.value = on ? .8 : 0; return on; },
    /** house lights 0..1, dread 0..1 */
    ambience(lights, dread) {
      if (!ctx) return; const t = ctx.currentTime;
      hum.gain.setTargetAtTime(.05 + .12 * lights, t, .3);
      drone.gain.setTargetAtTime(.04 + .22 * dread, t, .8);
    },
    step(sprint) {
      if (!ok()) return; const t = ctx.currentTime, s = src(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.frequency.value = sprint ? 900 : 600; env(g, t, .005, sprint ? .22 : .13, .09);
      s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + .15);
    },
    clunk() {
      if (!ok()) return; const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + .15);
      env(g, t, .002, .7, .25); o.connect(g).connect(master); o.start(t); o.stop(t + .3);
      const s = src(), f = ctx.createBiquadFilter(), ng = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 3;
      env(ng, t, .001, .5, .05); s.connect(f).connect(ng).connect(master); s.start(t, Math.random()); s.stop(t + .08);
    },
    key() {
      if (!ok()) return; const t = ctx.currentTime, s = src(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 900; f.Q.value = 4; env(g, t, .001, .55, .04);
      s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + .06);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = 180; env(og, t, .001, .25, .06); o.connect(og).connect(master); o.start(t); o.stop(t + .08);
    },
    /** soft reveal sting: you noticed something changed */
    sting() {
      if (!ok()) return; const t = ctx.currentTime;
      [311, 329.6, 466].forEach((fq, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = fq; o.detune.value = (Math.random() - .5) * 30;
        env(g, t + i * .02, .04, .07, 1.6); o.connect(g).connect(master); o.start(t); o.stop(t + 1.8);
      });
    },
    /** plastic creak when the mannequin moves somewhere you can't see */
    creak(vol = .3) {
      if (!ok()) return; const t = ctx.currentTime, s = src(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 12; f.frequency.setValueAtTime(700 + Math.random() * 300, t); f.frequency.linearRampToValueAtTime(400, t + .25);
      env(g, t, .02, vol, .25); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + .35);
    },
    /** heartbeat rate/volume follow proximity 0..1 */
    heart(k, now) {
      if (!ok() || k < .05) return;
      if (now < beat.next) return; beat.next = now + (1.1 - .55 * k);
      const t = ctx.currentTime;
      for (const [dt, v] of [[0, 1], [.16, .7]]) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(62, t + dt); o.frequency.exponentialRampToValueAtTime(38, t + dt + .12);
        env(g, t + dt, .01, .55 * k * v, .16); o.connect(g).connect(master); o.start(t + dt); o.stop(t + dt + .25);
      }
    },
    flicker() {
      if (!ok()) return; const t = ctx.currentTime;
      for (let i = 0; i < 4; i++) { const s = src(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 2000; env(g, t + i * .07 + Math.random() * .04, .001, .2, .03); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + .5); }
    },
    scare() {
      if (!ok()) return; const t = ctx.currentTime;
      for (const fq of [92, 97, 185, 370, 740]) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fq, t); o.frequency.exponentialRampToValueAtTime(fq * .7, t + 1.4);
        env(g, t, .01, .22, 1.4); o.connect(g).connect(master); o.start(t); o.stop(t + 1.6);
      }
      const s = src(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 1200; env(g, t, .005, .9, 1.1);
      s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + 1.3);
    },
    door() {
      if (!ok()) return; const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 880; env(g, t, .002, .08, .12); o.connect(g).connect(master); o.start(t); o.stop(t + .15);
      const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'square'; o2.frequency.value = 1320; env(g2, t + .14, .002, .08, .2); o2.connect(g2).connect(master); o2.start(t + .14); o2.stop(t + .4);
    },
    win() {
      if (!ok()) return; const t = ctx.currentTime;
      [392, 523.3, 659.3].forEach((fq, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = fq; env(g, t + i * .12, .02, .12, 1.2); o.connect(g).connect(master); o.start(t + i * .12); o.stop(t + i * .12 + 1.4); });
    },
  };
}
