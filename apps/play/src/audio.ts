export type Sound = 'rain' | 'ocean' | 'breeze' | 'musicbox' | 'cloudpiano' | 'moonbells';
export const sounds: { id: Sound; name: string; icon: string; description: string }[] = [
  { id: 'rain', name: 'Rainy Day', icon: '🌧️', description: 'Soft, steady rain' },
  { id: 'ocean', name: 'Ocean Waves', icon: '🌊', description: 'Slow rolling waves' },
  { id: 'breeze', name: 'Gentle Breeze', icon: '🍃', description: 'A quiet, airy sound' },
  { id: 'musicbox', name: 'Dreamy Music Box', icon: '🎵', description: 'A soft winding melody' },
  { id: 'cloudpiano', name: 'Cloud Piano', icon: '☁️', description: 'Gentle floating notes' },
  { id: 'moonbells', name: 'Moonlight Bells', icon: '🌙', description: 'A peaceful bell song' }
];

let context: AudioContext | null = null;
let melodyInterval: ReturnType<typeof setInterval> | null = null;
let currentSession = 0;

function note(ctx: AudioContext, frequency: number) {
  if (ctx.state === 'closed') return;
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  oscillator.connect(volume);
  volume.connect(ctx.destination);
  const now = ctx.currentTime;
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.065, now + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
  oscillator.start(now);
  oscillator.stop(now + 1.26);
}

export function stopSound() {
  ++currentSession;
  if (melodyInterval !== null) clearInterval(melodyInterval);
  melodyInterval = null;
  const old = context;
  context = null;
  if (old && old.state !== 'closed') void old.close().catch(() => {});
}

export async function playSound(sound: Sound) {
  stopSound();
  const session = currentSession;
  const ctx = new AudioContext();
  context = ctx;
  try {
    await ctx.resume();
    if (session !== currentSession) return;
    if (sound === 'musicbox' || sound === 'cloudpiano' || sound === 'moonbells') {
      // Three short original melodies, generated on-device. No streamed music.
      const melodies: Record<'musicbox'|'cloudpiano'|'moonbells', number[]> = {
        musicbox: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440, 392],
        cloudpiano: [392, 523.25, 587.33, 440, 523.25, 659.25, 587.33, 392],
        moonbells: [659.25, 587.33, 440, 493.88, 523.25, 392, 440, 349.23]
      };
      const melody = melodies[sound];
      let index = 0;
      note(ctx, melody[0]);
      melodyInterval = setInterval(() => {
        index = (index + 1) % melody.length;
        note(ctx, melody[index]);
      }, sound === 'cloudpiano' ? 850 : sound === 'moonbells' ? 980 : 660);
      return;
    }
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) channel[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = sound === 'rain' ? 1300 : sound === 'ocean' ? 380 : 190;
    const volume = ctx.createGain();
    volume.gain.value = sound === 'rain' ? 0.09 : 0.14;
    noise.connect(filter);
    filter.connect(volume);
    volume.connect(ctx.destination);
    noise.start();
    if (sound === 'ocean' || sound === 'breeze') {
      const wave = ctx.createOscillator();
      const depth = ctx.createGain();
      wave.frequency.value = sound === 'ocean' ? 0.13 : 0.28;
      depth.gain.value = sound === 'ocean' ? 0.065 : 0.02;
      wave.connect(depth);
      depth.connect(volume.gain);
      wave.start();
    }
  } catch {
    if (context === ctx) stopSound();
  }
}
