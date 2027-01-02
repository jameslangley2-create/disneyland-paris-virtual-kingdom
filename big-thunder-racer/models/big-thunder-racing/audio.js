// Race audio. The owner supplies the music file. Until that file is present,
// the short placeholder loop from the first demo keeps playing.
// Engine, drift, and item sounds are synthesised here. Nothing is sampled
// from Magical Racing Tour.
//
// Swap the music by replacing the file named in RACE_MUSIC.src.
// Looping and volume come from the same entry. No other code change is required.
// Music stays silent through the countdown, starts on GO, loops until the
// finish, then fades on the results screen.

export const RACE_MUSIC = Object.freeze({
  src: "audio/big-thunder-race.mp3",
  volume: 0.42,
  loop: true
});

export function createAudio() {
  let ctx = null, master = null, sfx = null;
  let engine = null, engineB = null, engineGain = null, engineFilter = null;
  let timer = 0, step = 0, started = false, musicEl = null, usingFile = false;
  let gestureBound = false, fading = false, driftCool = 0;
  const melody = [0, 3, 5, 7, 5, 3, 0, -2, 0, 3, 7, 10, 7, 5, 3, 0];

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    sfx = ctx.createGain();
    sfx.gain.value = 0.16;
    sfx.connect(master);
  }

  function tone(freq, dur, type, gain, when, dest) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(Math.max(0.001, gain), when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(g);
    g.connect(dest || sfx);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }

  function sweep(freq, end, dur, type, gain, when) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), when + dur);
    g.gain.setValueAtTime(Math.max(0.001, gain), when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(g);
    g.connect(sfx);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }

  function noise(dur, gain, when, freq, type) {
    if (!ctx) return;
    const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type || "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, gain), when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(sfx);
    src.start(when);
    src.stop(when + dur + 0.02);
  }

  function tick() {
    if (!ctx || usingFile || !started) return;
    const now = ctx.currentTime;
    const note = melody[step % melody.length];
    const freq = 196 * Math.pow(2, note / 12);
    tone(freq, 0.16, "triangle", 0.22, now);
    if (step % 2 === 0) tone(98, 0.12, "square", 0.05, now);
    if (step % 4 === 0) tone(70, 0.08, "sawtooth", 0.04, now);
    step++;
  }

  function startPlaceholder() {
    if (timer || usingFile || !started) return;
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
      ctx?.resume?.();
      if (!started || usingFile || fading) return;
      startMusicFile();
    };
    addEventListener("pointerdown", retry, {passive: true});
    addEventListener("keydown", retry);
  }

  async function startMusicFile() {
    if (usingFile || fading) return true;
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
        if (started && !fading) startPlaceholder();
      });
    } else {
      musicEl.loop = RACE_MUSIC.loop;
      musicEl.volume = RACE_MUSIC.volume;
    }
    try {
      musicEl.currentTime = 0;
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
    engineB = ctx.createOscillator();
    engine.type = "sawtooth";
    engineB.type = "square";
    engine.frequency.value = 72;
    engineB.frequency.value = 74;
    engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 680;
    engineFilter.Q.value = 2.4;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    const buzz = ctx.createGain();
    buzz.gain.value = 0.35;
    engine.connect(engineFilter);
    engineB.connect(buzz);
    buzz.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(sfx);
    engine.start();
    engineB.start();
  }

  function hushEngine() {
    if (engineGain && ctx) engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }

  return {
    unlock() {
      ensure();
      ctx?.resume?.();
      bindGestureRetry();
    },
    start() {
      ensure();
      if (started || fading) return;
      started = true;
      ctx?.resume?.();
      startPlaceholder();
      startMusicFile();
      ensureEngine();
      bindGestureRetry();
    },
    drive(speed, drifting, throttle) {
      if (!started || fading) return;
      ensureEngine();
      if (!engine || !ctx) return;
      const now = ctx.currentTime;
      const pace = Math.abs(speed);
      const freq = 62 + pace * 5.1;
      engine.frequency.setTargetAtTime(freq, now, 0.04);
      engineB.frequency.setTargetAtTime(freq * 1.01, now, 0.04);
      engineFilter.frequency.setTargetAtTime(420 + pace * 28, now, 0.06);
      const buzz = throttle || pace > 1 ? 0.055 : 0.018;
      engineGain.gain.setTargetAtTime(buzz, now, 0.06);
      driftCool -= 0.016;
      if (drifting && driftCool <= 0) {
        driftCool = 0.07;
        noise(0.11, 0.045, now, 1400 + Math.random() * 500, "bandpass");
        if (Math.random() < 0.45) tone(1800 + Math.random() * 900, 0.03, "square", 0.03, now);
      }
    },
    blip(kind) {
      ensure();
      if (!ctx) return;
      ctx.resume?.();
      const now = ctx.currentTime;
      if (kind === "coin") {
        tone(988, 0.07, "square", 0.22, now);
        tone(1318, 0.11, "square", 0.16, now + 0.05);
        tone(1976, 0.08, "triangle", 0.08, now + 0.09);
      } else if (kind === "boost") {
        noise(0.28, 0.08, now, 900, "highpass");
        sweep(180, 720, 0.26, "sawtooth", 0.08, now);
      } else if (kind === "whistle") {
        tone(622, 0.28, "triangle", 0.14, now);
        tone(784, 0.32, "sine", 0.1, now);
        tone(622, 0.18, "triangle", 0.08, now + 0.22);
        noise(0.18, 0.04, now, 2400, "highpass");
      } else if (kind === "hit") {
        noise(0.14, 0.1, now, 280, "lowpass");
        sweep(220, 70, 0.16, "square", 0.12, now);
      } else if (kind === "wall") {
        noise(0.08, 0.08, now, 180, "lowpass");
        tone(90, 0.09, "square", 0.1, now);
      } else if (kind === "pop") {
        noise(0.07, 0.12, now, 1600, "highpass");
        sweep(640, 180, 0.09, "triangle", 0.1, now);
      } else if (kind === "launch") {
        sweep(420, 980, 0.12, "square", 0.08, now);
        noise(0.1, 0.05, now, 1200, "bandpass");
      } else if (kind === "drift") {
        noise(0.12, 0.05, now, 1100, "bandpass");
      } else if (kind === "count") {
        tone(440, 0.11, "square", 0.16, now);
        tone(440, 0.04, "triangle", 0.06, now + 0.02);
      } else if (kind === "go") {
        tone(880, 0.16, "square", 0.18, now);
        tone(1320, 0.22, "triangle", 0.1, now + 0.04);
      } else if (kind === "lap") {
        tone(523, 0.1, "square", 0.12, now);
        tone(659, 0.1, "square", 0.12, now + 0.1);
        tone(784, 0.16, "square", 0.14, now + 0.2);
      } else if (kind === "finish") {
        tone(392, 0.14, "square", 0.12, now);
        tone(523, 0.14, "square", 0.12, now + 0.12);
        tone(659, 0.14, "square", 0.13, now + 0.24);
        tone(784, 0.28, "triangle", 0.14, now + 0.38);
        tone(1046, 0.32, "triangle", 0.08, now + 0.42);
      } else {
        tone(520, 0.1, "triangle", 0.12, now);
        tone(740, 0.12, "sine", 0.08, now + 0.05);
      }
    },
    fadeOut() {
      if (fading) return;
      fading = true;
      stopPlaceholder();
      hushEngine();
      if (!musicEl) {
        started = false;
        return;
      }
      const startVol = musicEl.volume;
      const t0 = performance.now();
      const stepFade = () => {
        if (!musicEl) return;
        const t = Math.min(1, (performance.now() - t0) / 900);
        musicEl.volume = startVol * (1 - t);
        if (t < 1) requestAnimationFrame(stepFade);
        else {
          musicEl.pause();
          musicEl.currentTime = 0;
          musicEl.volume = RACE_MUSIC.volume;
          started = false;
          usingFile = false;
        }
      };
      stepFade();
    },
    status() {
      return {
        src: RACE_MUSIC.src,
        volume: RACE_MUSIC.volume,
        loop: RACE_MUSIC.loop,
        usingFile,
        placeholder: !!timer && !usingFile,
        playing: !!(musicEl && !musicEl.paused) || !!timer,
        started,
        fading,
        elementLoop: musicEl ? musicEl.loop : null,
        elementVolume: musicEl ? musicEl.volume : null
      };
    },
    stop() {
      stopPlaceholder();
      started = false;
      usingFile = false;
      fading = false;
      if (musicEl) {
        musicEl.pause();
        musicEl = null;
      }
      hushEngine();
    }
  };
}
