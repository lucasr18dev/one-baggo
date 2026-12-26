let ctx = null;
const buzzPhone = pattern => navigator.vibrate?.(pattern);

function ensure() {
  if (!SFX.enabled) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctx && AC) ctx = new AC();
  if (ctx?.state === 'suspended') ctx.resume();
  return ctx;
}

// Frequência vai de f0 a f1 em fTime; volume cai de vol a quase zero em vTime (segundos).
function tone({ type, f0, f1, fTime, vol, vTime, stop, ramp = 'exponentialRampToValueAtTime' }) {
  const c = ensure(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  const t = c.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency[ramp](f1, t + fTime);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + vTime);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(t + stop);
}

export const SFX = {
  enabled: true,
  snap()   { buzzPhone(12); tone({ type: 'sine',     f0: 220, f1: 95,  fTime: 0.06, vol: 0.14,  vTime: 0.07,  stop: 0.075 }); },
  rotate: () => tone({ type: 'triangle', f0: 560, f1: 260, fTime: 0.04, vol: 0.09,  vTime: 0.045, stop: 0.05 }),
  buzz()   { buzzPhone([25, 40, 25]); tone({ type: 'sawtooth', f0: 135, f1: 90,  fTime: 0.14, vol: 0.075, vTime: 0.15,  stop: 0.16, ramp: 'linearRampToValueAtTime' }); },
  stamp()  { buzzPhone(30); tone({ type: 'triangle', f0: 135, f1: 42,  fTime: 0.16, vol: 0.24,  vTime: 0.18,  stop: 0.19 }); },
  kiChord() {
    const c = ensure(); if (!c) return;
    [392, 493.88, 587.33].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      const t = c.currentTime + i * 0.055;
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + 0.38);
    });
  }
};
