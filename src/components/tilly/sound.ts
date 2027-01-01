// Tilly's noises, made on the spot with Web Audio, so there are no files to load.
// Nothing sounds until the visitor has clicked or pressed a key.
export type Sound = "chirp" | "snap" | "blip";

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

const SOUNDS: Record<Sound, () => void> = {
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
