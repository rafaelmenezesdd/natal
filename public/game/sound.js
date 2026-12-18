const tones = {
  unlocked: [587, 784, 988],
  chime: [988],
  miss: [247, 196],
  pop: [196, 262, 392, 659, 1047],
  stuck: [392, 311, 196],
  investigate: [295, 330],
  child: [622, 659],
  skill: [784, 988, 1319],
  treeDone: [659, 784],
  pick: [523, 784],
  delivered: [659, 784, 988],
  jump: [294, 440],
  throw: [370, 247],
  complete: [523, 659, 784, 1047, 988, 1175, 1568],
  door: [330, 220],
  slide: [392, 349, 262],
  train: [700, 700],
  chimney: [523, 659, 784, 1047, 1319, 1568],
  window: [440, 660, 880],
  back: [330, 220],
  cellar: [523, 392, 330],
  locked: [196, 165],
  route: [660, 784],
  warning: [392, 392],
  awake: [392, 311, 247, 196, 131],
  reset: [440, 660],
};
let context;
let enabled = true;
let next = 0;
let note = 0;
const melody = [
  76, 0, 79, 81, 83, 0, 79, 0, 74, 0, 78, 79, 81, 0, 74, 0, 72, 0, 76, 79, 83, 81, 79, 76, 74, 0, 71, 74,
  79, 0, 0, 0,
];

export function audioOn(on) {
  enabled = on;
  if (!context && on && window.AudioContext) context = new AudioContext();
  if (context) {
    if (on) context.resume();
    else context.suspend();
  }
}

function play(frequency, delay, length, volume, wave = 'sine') {
  const oscillator = context.createOscillator(),
    gain = context.createGain();
  const start = context.currentTime + delay;
  oscillator.type = wave;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.00001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.00001, start + length);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

export function effect(event, indoor) {
  if (!enabled || !context) return;
  if (event === 'step' || event === 'land') {
    play((indoor ? 147 : 99) + Math.random() * 19, 0, 0.11, event === 'land' ? 0.114 : 0.047, 'triangle');
  }
  if (event === 'bark') {
    for (const delay of [0, 0.255]) {
      const voice = context.createOscillator(),
        band = context.createBiquadFilter(),
        amp = context.createGain();
      const at = context.currentTime + delay;
      voice.type = 'sawtooth';
      voice.frequency.setValueAtTime(delay ? 152 : 196, at);
      voice.frequency.exponentialRampToValueAtTime(305, at + 0.033);
      voice.frequency.exponentialRampToValueAtTime(89, at + 0.174);
      band.type = 'bandpass';
      band.frequency.value = 765;
      band.Q.value = 0.82;
      amp.gain.setValueAtTime(0.00001, at);
      amp.gain.exponentialRampToValueAtTime(0.17, at + 0.021);
      amp.gain.exponentialRampToValueAtTime(0.00001, at + 0.2);
      voice.connect(band).connect(amp).connect(context.destination);
      voice.start(at);
      voice.stop(at + 0.203);
    }
  }
  if (event === 'chimney' || event === 'chime' || event === 'complete') {
    for (let i = 0; i < 3; i++) {
      const pitch = [1396.92, 1760, 2093][i];
      play(pitch, 0.102 * i, 0.6, 0.021);
      play(pitch * 1.995, 0.102 * i, 0.39, 0.009);
    }
  }
  tones[event]?.forEach((freq, i) => play(freq, i * 0.095, 0.426, 0.064));
}

export function music() {
  if (!enabled || !context || context.currentTime < next) return;
  const value = melody[note];
  next = context.currentTime + 0.307;
  if (value) {
    const hz = 440 * 2 ** ((value - 69) / 12);
    play(hz, 0, 0.95, 0.025);
    play(hz * 2.008, 0, 0.565, 0.006);
    if (note % 4 === 0) play(hz * 0.25, 0, 1.289, 0.021);
  }
  note = (note + 1) % melody.length;
  if (!note) next += 5.2;
}
// Short rustle of the two parchment rolls.
export function paperSound(opening) {
  if (!enabled || !context) return;
  const length = opening ? 0.43 : 0.28;
  const source = context.createBufferSource(),
    band = context.createBiquadFilter(),
    volume = context.createGain();
  const samples = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
  const data = samples.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / data.length;
    data[i] = (Math.random() - 0.5) * Math.sin(t * Math.PI) * (0.67 + 0.29 * Math.cos(47 * t * t));
  }
  source.buffer = samples;
  band.type = 'bandpass';
  band.frequency.setValueAtTime(opening ? 950 : 2480, context.currentTime);
  band.frequency.exponentialRampToValueAtTime(opening ? 2600 : 750, context.currentTime + length);
  volume.gain.value = 0.21;
  source.connect(band);
  band.connect(volume);
  volume.connect(context.destination);
  source.start();
}
