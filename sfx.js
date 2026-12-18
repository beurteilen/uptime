// Offline Web Audio synthesizer for crisp, minimal hardware UI sound effects.
// Zero audio files required; respects mute state saved in game.sound.
const Sfx = (function () {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function tone(freq, duration, type, volume, delay) {
    const c = getCtx();
    if (!c) return;
    const start = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.06, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  return {
    setEnabled: function (flag) {
      enabled = Boolean(flag);
    },
    isEnabled: function () {
      return enabled;
    },
    tap: function () {
      tone(520, 0.045, "triangle", 0.045, 0);
    },
    buy: function () {
      tone(440, 0.06, "triangle", 0.06, 0);
      tone(660, 0.08, "triangle", 0.05, 0.055);
    },
    error: function () {
      tone(170, 0.11, "sawtooth", 0.04, 0);
    },
    surge: function () {
      tone(587, 0.09, "sine", 0.07, 0);
      tone(880, 0.12, "sine", 0.07, 0.07);
      tone(1174, 0.18, "sine", 0.06, 0.15);
    },
    win: function () {
      tone(523.25, 0.1, "triangle", 0.06, 0);
      tone(659.25, 0.1, "triangle", 0.06, 0.08);
      tone(783.99, 0.14, "triangle", 0.06, 0.16);
      tone(1046.5, 0.22, "sine", 0.06, 0.24);
    }
  };
})();
