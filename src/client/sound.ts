import type { Tool } from '../shared/engine/rules.ts';

export type Cue = Tool | 'goal' | 'win' | 'ready';

function pluck(
  context: BaseAudioContext,
  output: AudioNode,
  from: number,
  frequency: number,
  gain: number,
  duration: number,
  type: OscillatorType = 'triangle',
) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.0001, from);
  envelope.gain.exponentialRampToValueAtTime(gain, from + 0.013);
  envelope.gain.exponentialRampToValueAtTime(0.0001, from + duration);
  oscillator.connect(envelope).connect(output);
  oscillator.start(from);
  oscillator.stop(from + duration + 0.01);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
}

function shower(context: BaseAudioContext, output: AudioNode, at: number) {
  const duration = 0.24;
  const buffer = context.createBuffer(
    1,
    Math.round(context.sampleRate * duration),
    context.sampleRate,
  );
  const data = buffer.getChannelData(0);
  let seed = 39;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed / 2147483648 - 1;
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const envelope = context.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = 1350;
  filter.Q.value = 0.75;
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(0.23, at + 0.027);
  envelope.gain.linearRampToValueAtTime(0, at + duration);
  source.connect(filter).connect(envelope).connect(output);
  source.start(at);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    envelope.disconnect();
  };
}

const phrases = {
  rain: [
    [740, 0.045],
    [554, 0.12],
  ],
  plant: [
    [220, 0],
    [330, 0.046],
  ],
  river: [
    [392, 0],
    [523, 0.078],
    [587, 0.16],
  ],
  meadow: [
    [523, 0],
    [659, 0.063],
    [784, 0.126],
  ],
  goal: [
    [587, 0],
    [784, 0.088],
  ],
  win: [
    [392, 0],
    [523, 0.1],
    [659, 0.19],
    [784, 0.28],
  ],
  ready: [
    [440, 0],
    [587, 0.092],
  ],
} as const satisfies Record<Cue, readonly (readonly [number, number])[]>;

export function playCue(
  context: BaseAudioContext,
  output: AudioNode,
  cue: Cue,
) {
  const at = context.currentTime + 0.025;
  if (cue === 'rain') shower(context, output, at);
  const longest = cue === 'win' || cue === 'goal';
  for (const [frequency, delay] of phrases[cue]) {
    pluck(
      context,
      output,
      at + delay,
      frequency,
      cue === 'rain' ? 0.15 : 0.25,
      longest ? 0.36 : 0.19,
      cue === 'plant' ? 'triangle' : 'sine',
    );
  }
}
