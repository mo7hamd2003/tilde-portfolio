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

// A lightning bolt along a path: a kink about every `spacing` units, alternating sides,
// each up to `width` off the path. Both ends stay put.
export function bolt(path: Point[], spacing: number, width: number, random: () => number = Math.random): Point[] {
  if (path.length < 2) return path;
  const out: Point[] = [path[0]];
  let along = 0, side = 1, next = spacing;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], dx = path[i][0] - ax, dy = path[i][1] - ay, length = Math.hypot(dx, dy);
    while (length && next <= along + length - spacing / 2) {
      const u = (next - along) / length, off = side * width * (0.4 + 0.6 * random());
      out.push([ax + dx * u - (dy / length) * off, ay + dy * u + (dx / length) * off]);
      side = -side;
      next += spacing;
    }
    along += length;
  }
  out.push(path[path.length - 1]);
  return out;
}
