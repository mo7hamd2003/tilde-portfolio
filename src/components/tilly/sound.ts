// Tilly's noises, made on the spot with Web Audio, so there are no files to load.
// Nothing sounds until the visitor has clicked or pressed a key.
export type Sound = "chirp" | "snap" | "blip" | "zap";

const KEY = "tt-muted";
let ctx: AudioContext | null = null;
let muted = false;
const listeners = new Set<(muted: boolean) => void>();

export const canPlay = (s: { muted: boolean; unlocked: boolean }) => !s.muted && s.unlocked;

export const isMuted = () => muted;

export function setMuted(value: boolean) {
  muted = value;
  try { localStorage.setItem(KEY, value ? "1" : ""); } catch {}
  listeners.forEach((fn) => fn(value));
}

export function onMuteChange(fn: (muted: boolean) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

// Call once in the browser: reads the saved choice and waits for the first gesture.
export function initSound() {
  try { setMuted(localStorage.getItem(KEY) === "1"); } catch {}
  const unlock = () => {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  };
  addEventListener("pointerdown", unlock, true);
  addEventListener("keydown", unlock, true);
  return () => {
    removeEventListener("pointerdown", unlock, true);
    removeEventListener("keydown", unlock, true);
  };
}

// One short tone sliding between two pitches.
function tone(at: number, from: number, to: number, length: number, volume: number, type: OscillatorType) {
  const c = ctx!, osc = c.createOscillator(), gain = c.createGain(), t = c.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

// A burst of hiss that drops in pitch, like a spark.
function crackle(length: number, from: number, to: number, volume: number) {
  const c = ctx!, t = c.currentTime;
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * length), c.sampleRate);
  const data = buffer.getChannelData(0);
  // sparse pops rather than smooth noise
  for (let i = 0; i < data.length; i++) data[i] = Math.random() < 0.35 ? Math.random() * 2 - 1 : 0;
  const source = c.createBufferSource(), filter = c.createBiquadFilter(), gain = c.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  source.connect(filter).connect(gain).connect(c.destination);
  source.start(t);
}

const SOUNDS: Record<Sound, () => void> = {
  // she takes off
  zap: () => {
    crackle(0.22, 5200, 900, 0.22);
    tone(0, 1700, 90, 0.12, 0.06, "sawtooth");
  },
  // house geckos call "chk, chk, chk"
  chirp: () => [0, 0.11, 0.22].forEach((at, i) => tone(at, 2300 - i * 140, 1300 - i * 80, 0.055, 0.09, "triangle")),
  // tongue out, then a pleased little rise
  snap: () => {
    tone(0, 900, 110, 0.09, 0.16, "square");
    tone(0.12, 620, 620, 0.09, 0.08, "sine");
    tone(0.21, 930, 930, 0.14, 0.08, "sine");
  },
  blip: () => tone(0, 360, 760, 0.12, 0.05, "sine"),
};

export function play(name: Sound) {
  if (!canPlay({ muted, unlocked: ctx?.state === "running" })) return;
  SOUNDS[name]();
}
