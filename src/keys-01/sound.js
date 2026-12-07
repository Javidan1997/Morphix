// Synthesized switch sounds (WebAudio, no samples). A press = bottom-out (body thump + filtered noise
// click through the case resonance); a release = a lighter top-out. Switch type and plate change the voice.
const VOICE = {
  linear: { body: 1, bodyHz: 210, click: .55, clickHz: 1700, q: 1.6, bump: 0, clicky: 0, up: .45, gain: 1 },
  tactile: { body: .85, bodyHz: 240, click: .7, clickHz: 2100, q: 1.8, bump: .35, clicky: 0, up: .5, gain: 1 },
  clicky: { body: .6, bodyHz: 260, click: .6, clickHz: 2400, q: 2, bump: 0, clicky: 1, up: .6, gain: .9 },
  silent: { body: .55, bodyHz: 170, click: .15, clickHz: 1200, q: 1.2, bump: 0, clicky: 0, up: .12, gain: .75 },
};
const PLATE = { aluminum: 1, brass: .82, carbon: 1.08, pom: .74 }; // pitch multiplier (brass deeper, POM thockier)

export function createSound() {
  let ctx = null, master = null, noise = null, muted = false;
  let voice = VOICE.linear, pitch = 1;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = .9;
    master.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function burst(t, hz, q, gain, dur, pan = 0) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.playbackRate.value = .8 + Math.random() * .4;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .0015); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    s.connect(f).connect(g).connect(p).connect(master); s.start(t, Math.random() * .3); s.stop(t + dur + .02);
  }
  function thump(t, hz, gain, dur, pan = 0) {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(hz * 1.6, t); o.frequency.exponentialRampToValueAtTime(hz, t + .012);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    o.connect(g).connect(p).connect(master); o.start(t); o.stop(t + dur + .02);
  }

  return {
    unlock() { init(); if (ctx.state === 'suspended') ctx.resume(); },
    set(switchId, plateId) { voice = VOICE[switchId] || VOICE.linear; pitch = PLATE[plateId] || 1; },
    get muted() { return muted; },
    toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : .9; return muted; },
    /** units = key width (big keys sound deeper), x = -1..1 for stereo. */
    down(units = 1, x = 0) {
      if (!ctx || muted) return;
      const t = ctx.currentTime + .002, v = voice, big = units >= 2 ? .72 : 1, r = .94 + Math.random() * .12, pan = x * .5;
      if (v.clicky) { burst(t, 4200 * r, 6, .5, .018, pan); burst(t + .012, 3600 * r, 5, .3, .02, pan); }
      if (v.bump) burst(t, 2600 * r, 3, v.bump * .5, .012, pan);
      const at = t + (v.clicky ? .018 : .008);
      thump(at, v.bodyHz * pitch * big * r, .5 * v.body * v.gain, .07 * (units >= 6 ? 1.6 : 1), pan);
      burst(at, v.clickHz * pitch * big * r, v.q, .7 * v.click * v.gain, .045, pan);
      burst(at, 650 * pitch * big * r, 1.1, .35 * v.body * v.gain, .06, pan);
      if (units >= 6) burst(at + .006, 5200, 4, .08 * v.gain, .05, pan); // stabilizer tick
    },
    up(units = 1, x = 0) {
      if (!ctx || muted) return;
      const t = ctx.currentTime + .002, v = voice, r = .94 + Math.random() * .12;
      if (v.clicky) burst(t, 3800 * r, 5, .25, .015, x * .5);
      burst(t, v.clickHz * 1.25 * pitch * r, v.q, .35 * v.up * v.gain, .03, x * .5);
      thump(t, v.bodyHz * 1.4 * pitch * r, .16 * v.up * v.gain, .04, x * .5);
    },
  };
}
