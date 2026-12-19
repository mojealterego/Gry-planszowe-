const PRESETS = Object.freeze({
  tap: { frequency: 520, duration: 0.045, type: 'sine', volume: 0.025 },
  move: { frequency: 660, duration: 0.075, type: 'triangle', volume: 0.035 },
  start: { frequency: 440, endFrequency: 740, duration: 0.18, type: 'sine', volume: 0.04 },
  win: { frequency: 523, endFrequency: 1046, duration: 0.32, type: 'triangle', volume: 0.05 },
  error: { frequency: 180, endFrequency: 130, duration: 0.12, type: 'sawtooth', volume: 0.018 }
});

/**
 * Small, original Web Audio feedback. No remote audio, tracking or asset requests.
 * The context is created lazily from a user gesture and can be safely unavailable.
 */
export function createAudioFeedback({ isEnabled = () => true, AudioContextCtor } = {}) {
  let context = null;
  let disposed = false;

  function getContext() {
    if (context) return context;
    const Constructor = AudioContextCtor || globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Constructor) return null;
    context = new Constructor();
    return context;
  }

  function play(kind = 'tap') {
    if (disposed || !isEnabled()) return false;
    const preset = PRESETS[kind] || PRESETS.tap;
    try {
      const audio = getContext();
      if (!audio) return false;
      if (audio.state === 'suspended' && typeof audio.resume === 'function') {
        Promise.resolve(audio.resume()).catch(() => {});
      }
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const startAt = audio.currentTime;
      const endAt = startAt + preset.duration;
      oscillator.type = preset.type;
      oscillator.frequency.setValueAtTime(preset.frequency, startAt);
      if (preset.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(preset.endFrequency, endAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(preset.volume, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, endAt);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.onended = () => {
        try { oscillator.disconnect(); gain.disconnect(); } catch {}
      };
      oscillator.start(startAt);
      oscillator.stop(endAt);
      return true;
    } catch {
      return false;
    }
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    if (context && typeof context.close === 'function') Promise.resolve(context.close()).catch(() => {});
    context = null;
  }

  return Object.freeze({ play, destroy });
}
