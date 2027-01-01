// The geometry of the footer chase, kept apart from drawing so it can be tested.
export type Point = [number, number];

const TAU = Math.PI * 2;

// The signed angle from `heading` to `desired`, the short way round.
export const angleBetween = (heading: number, desired: number) =>
  ((((desired - heading + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

// Turn `heading` towards `desired` by at most `max` radians. For a near about-turn,
// `prefer` (1 or -1) chooses which way round to go.
export function turnToward(heading: number, desired: number, max: number, prefer = 0): number {
  const diff = angleBetween(heading, desired);
  if (prefer && Math.abs(diff) > 2.2) return heading + prefer * max;
  return heading + Math.max(-max, Math.min(max, diff));
}

// Which side an about-turn goes round: chosen once when it starts and kept until she is
// nearly facing the target, so it can't flip halfway.
export function latchTurn(latched: number, diff: number, inward: number): number {
  if (Math.abs(diff) < 1) return 0;
  return latched || (Math.abs(diff) > 2.2 ? inward : 0);
}

// How far off her line of travel the body sits, `u` of the way from snout to tail tip
// (-1 to 1): the same tilde she rests in.
export const tilde = (u: number) => Math.sin(TAU * (1 - u));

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
