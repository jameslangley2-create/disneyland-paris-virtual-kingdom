// Original western underscore, synthesised in the browser. No game audio is sampled.

export function createAudio() {
  let ctx = null, master = null, timer = 0, step = 0, started = false;
  const melody = [0, 3, 5, 7, 5, 3, 0, -2, 0, 3, 7, 10, 7, 5, 3, 0];

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.08;
    master.connect(ctx.destination);
  }

  function tone(freq, dur, type, gain, when) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }

  function tick() {
    if (!ctx) return;
    const now = ctx.currentTime;
    const note = melody[step % melody.length];
    const freq = 196 * Math.pow(2, note / 12);
    tone(freq, 0.16, "triangle", 0.5, now);
    if (step % 2 === 0) tone(98, 0.12, "square", 0.12, now);
    if (step % 4 === 0) tone(70, 0.08, "sawtooth", 0.08, now);
    step++;
  }

  return {
    start() {
      ensure();
      if (!ctx || started) return;
      started = true;
      ctx.resume?.();
      timer = setInterval(tick, 180);
    },
    blip(kind) {
      ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      if (kind === "coin") tone(880, 0.08, "square", 0.3, now);
      else if (kind === "boost") tone(420, 0.2, "sawtooth", 0.25, now);
      else if (kind === "hit") tone(140, 0.18, "square", 0.3, now);
      else tone(520, 0.1, "triangle", 0.25, now);
    },
    stop() {
      clearInterval(timer);
      started = false;
    }
  };
}
