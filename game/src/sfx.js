// LETTERBURN — tiny synthesised sounds (WebAudio, no audio files): a warm two-note
// chime for a good word, a low thud for a strike. Silent when audio is unavailable.

let context = null;

function audio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, when, length, type = 'sine', gain = 0.08) {
  const ctx = audio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + length);
  } catch {
    // Sound is garnish; a failure never breaks the game.
  }
}

export function beepGood() {
  tone(523.25, 0, 0.12);
  tone(783.99, 0.09, 0.18);
}

export function beepBad() {
  tone(160, 0, 0.22, 'triangle', 0.1);
}
