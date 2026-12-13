// Every sound is made here with Web Audio, no files: the plop of the float, the tick of a nibble,
// the bite's splash, the reel's ratchet while winding, the crack of a snapped line, the landing
// splash and the coin chime. Audio starts on the first key or click, as browsers require.

export function createSound() {
  let audio = null;
  let noise = null;

  function ensure() {
    if (audio) return audio;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx();
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return audio;
  }

  function tone(freq, endFreq, seconds, gain, type = 'sine') {
    const a = ensure();
    if (!a) return;
    const osc = a.createOscillator();
    const amp = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, a.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, a.currentTime + seconds);
    amp.gain.setValueAtTime(gain, a.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + seconds);
    osc.connect(amp).connect(a.destination);
    osc.start();
    osc.stop(a.currentTime + seconds);
  }

  function hiss(seconds, gain, cutoff) {
    const a = ensure();
    if (!a) return;
    const src = a.createBufferSource();
    src.buffer = noise;
    const filter = a.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const amp = a.createGain();
    amp.gain.setValueAtTime(gain, a.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + seconds);
    src.connect(filter).connect(amp).connect(a.destination);
    src.start();
    src.stop(a.currentTime + seconds);
  }

  const SOUNDS = {
    cast: () => hiss(0.35, 0.15, 2400),
    plop: () => tone(420, 120, 0.18, 0.25),
    nibble: () => tone(900, 700, 0.06, 0.12, 'triangle'),
    bite: () => { tone(300, 80, 0.3, 0.35); hiss(0.3, 0.2, 1500); },
    hook: () => tone(180, 90, 0.2, 0.3, 'square'),
    run: () => tone(1400, 1100, 0.05, 0.05, 'sawtooth'),
    snap: () => { hiss(0.12, 0.5, 6000); tone(1600, 200, 0.25, 0.2, 'triangle'); },
    lost: () => tone(300, 150, 0.4, 0.15, 'triangle'),
    landed: () => { hiss(0.6, 0.35, 1200); tone(660, 660, 0.15, 0.15, 'triangle'); setTimeout(() => tone(990, 990, 0.25, 0.15, 'triangle'), 120); },
    buy: () => tone(1320, 1760, 0.12, 0.15, 'triangle'),
    dayEnd: () => { tone(392, 392, 0.8, 0.1); tone(494, 494, 0.8, 0.08); tone(587, 587, 0.8, 0.08); },
  };

  let clickTimer = 0;
  return {
    unlock: ensure,
    play(name) {
      if (audio && SOUNDS[name]) SOUNDS[name]();
    },
    /** The reel's ratchet: a click every few hundredths of a second while winding. */
    reel(winding, dt) {
      if (!audio || !winding) return;
      clickTimer -= dt;
      if (clickTimer <= 0) {
        clickTimer = 0.07;
        tone(2200, 1800, 0.02, 0.04, 'square');
      }
    },
  };
}
