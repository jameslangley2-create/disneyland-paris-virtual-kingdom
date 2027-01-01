// Race audio. The owner supplies the music file. Until that file is present,
// the short placeholder loop from the first demo keeps playing.
// Engine, drift, and item sounds are synthesised here. Nothing is sampled
// from Magical Racing Tour.
//
// Swap the music by replacing the file named in RACE_MUSIC.src.
// Looping and volume come from the same entry. No other code change is required.

export const RACE_MUSIC = Object.freeze({
  src: "audio/big-thunder-race.mp3",
  volume: 0.42,
  loop: true
});

export function createAudio() {
  let ctx = null, master = null, engine = null, engineGain = null;
  let timer = 0, step = 0, started = false, musicEl = null, usingFile = false;
  let gestureBound = false;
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

  function noise(dur, gain, when, freq) {
    if (!ctx) return;
    const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(when);
    src.stop(when + dur + 0.02);
  }

  function tick() {
    if (!ctx || usingFile) return;
    const now = ctx.currentTime;
    const note = melody[step % melody.length];
    const freq = 196 * Math.pow(2, note / 12);
    tone(freq, 0.16, "triangle", 0.5, now);
    if (step % 2 === 0) tone(98, 0.12, "square", 0.12, now);
    if (step % 4 === 0) tone(70, 0.08, "sawtooth", 0.08, now);
    step++;
  }

  function startPlaceholder() {
    if (timer || usingFile) return;
    timer = setInterval(tick, 180);
  }

  function stopPlaceholder() {
    clearInterval(timer);
    timer = 0;
  }

  function musicUrl() {
    return new URL(RACE_MUSIC.src, document.baseURI).href;
  }

  async function filePresent() {
    try {
      const response = await fetch(musicUrl(), {method: "HEAD", cache: "no-store"});
      if (response.ok) return true;
      if (response.status === 405 || response.status === 501) {
        const get = await fetch(musicUrl(), {method: "GET", cache: "no-store"});
        return get.ok;
      }
      return false;
    } catch {
      return false;
    }
  }

  function bindGestureRetry() {
    if (gestureBound) return;
    gestureBound = true;
    const retry = () => {
      if (!started || usingFile) return;
      ctx?.resume?.();
      startMusicFile();
    };
    addEventListener("pointerdown", retry, {passive: true});
    addEventListener("keydown", retry);
  }

  async function startMusicFile() {
    if (usingFile) return true;
    if (!(await filePresent())) {
      if (started) startPlaceholder();
      return false;
    }
    if (!musicEl) {
      musicEl = new Audio(musicUrl());
      musicEl.loop = RACE_MUSIC.loop;
      musicEl.volume = RACE_MUSIC.volume;
      musicEl.preload = "auto";
      musicEl.addEventListener("error", () => {
        usingFile = false;
        musicEl = null;
        if (started) startPlaceholder();
      });
    } else {
      musicEl.loop = RACE_MUSIC.loop;
      musicEl.volume = RACE_MUSIC.volume;
    }
    try {
      await musicEl.play();
      usingFile = true;
      stopPlaceholder();
      return true;
    } catch {
      bindGestureRetry();
      if (started) startPlaceholder();
      return false;
    }
  }

  function ensureEngine() {
    ensure();
    if (!ctx || engine) return;
    engine = ctx.createOscillator();
    engine.type = "sawtooth";
    engine.frequency.value = 70;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engine.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(master);
    engine.start();
  }

  return {
    start() {
      ensure();
      if (started) return;
      started = true;
      ctx?.resume?.();
      startPlaceholder();
      startMusicFile();
      ensureEngine();
      bindGestureRetry();
    },
    drive(speed, drifting, throttle) {
      if (!started) return;
      ensureEngine();
      if (!engine || !ctx) return;
      const now = ctx.currentTime;
      engine.frequency.setTargetAtTime(58 + Math.abs(speed) * 4.4, now, 0.05);
      engineGain.gain.setTargetAtTime(throttle || speed > 1 ? 0.04 : 0.01, now, 0.08);
      if (drifting && Math.random() < 0.18) noise(0.09, 0.035, now, 780);
    },
    blip(kind) {
      ensure();
      if (!ctx) return;
      ctx.resume?.();
      const now = ctx.currentTime;
      if (kind === "coin") {
        tone(880, 0.08, "square", 0.3, now);
        tone(1174, 0.1, "square", 0.18, now + 0.05);
      } else if (kind === "boost") {
        tone(240, 0.16, "sawtooth", 0.22, now);
        tone(480, 0.2, "sawtooth", 0.16, now + 0.05);
      } else if (kind === "hit") {
        noise(0.16, 0.12, now, 380);
        tone(140, 0.18, "square", 0.28, now);
      } else if (kind === "drift") {
        noise(0.12, 0.05, now, 700);
      } else if (kind === "count") {
        tone(392, 0.12, "triangle", 0.28, now);
      } else if (kind === "go") {
        tone(523, 0.18, "triangle", 0.3, now);
        tone(784, 0.24, "triangle", 0.22, now + 0.08);
      } else {
        tone(520, 0.1, "triangle", 0.25, now);
        tone(740, 0.12, "sine", 0.14, now + 0.05);
      }
    },
    status() {
      return {
        src: RACE_MUSIC.src,
        volume: RACE_MUSIC.volume,
        loop: RACE_MUSIC.loop,
        usingFile,
        placeholder: !!timer && !usingFile,
        playing: !!(musicEl && !musicEl.paused),
        elementLoop: musicEl ? musicEl.loop : null,
        elementVolume: musicEl ? musicEl.volume : null
      };
    },
    stop() {
      stopPlaceholder();
      started = false;
      usingFile = false;
      if (musicEl) {
        musicEl.pause();
        musicEl = null;
      }
      if (engineGain && ctx) engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    }
  };
}
