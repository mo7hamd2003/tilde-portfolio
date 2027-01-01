// The geometry of the footer chase, kept apart from drawing so it can be tested.
export type Point = [number, number];

const TAU = Math.PI * 2;

// Seconds until her next visit.
export const nextRunIn = (random: () => number = Math.random) => 15 + 10 * random();

// How far off her line of travel the body sits, `u` of the way from snout to tail tip
// (-1 to 1): the same tilde she rests in.
export const tilde = (u: number) => Math.sin(TAU * (1 - u));

// The tilde in motion: a ripple running head to tail, `phase` radians into a stride.
// The front third moves progressively less, so her snout leads steadily.
export function crawl(u: number, phase: number): number {
  const v = Math.max(0, Math.min(1, u * 3)), give = v * v * (3 - 2 * v);
  return tilde(u) + give * (Math.sin(TAU * (1 - u) + phase) - tilde(u));
}
