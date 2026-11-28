// Tiny WebAudio sound effects, created on first user interaction so the
// page never autoplays audio. Every effect is a short oscillator blip.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context || typeof window === 'undefined') return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }

  function blip(frequency, duration, type, slideTo) {
    if (muted) return;
    ensure();
    if (!context) return;
    if (context.state === 'suspended') context.resume();
    const start = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(frequency, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  return {
    unlock() {
      ensure();
      if (context && context.state === 'suspended') context.resume();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    play(eventName) {
      if (eventName === 'feather') blip(880, 0.12, 'sine', 1320);
      else if (eventName === 'corn') blip(660, 0.14, 'triangle', 990);
      else if (eventName === 'pardon') blip(523, 0.3, 'sine', 1046);
      else if (eventName === 'hit') blip(220, 0.2, 'sawtooth', 110);
      else if (eventName === 'caught-hit') blip(160, 0.35, 'sawtooth', 70);
      else if (eventName === 'near-miss') blip(1046, 0.09, 'sine', 1568);
      else if (eventName === 'zone-clear') blip(392, 0.35, 'triangle', 784);
      else if (eventName === 'jump') blip(440, 0.1, 'square', 660);
      else if (eventName === 'dash') blip(300, 0.16, 'sawtooth', 900);
    },
  };
}
