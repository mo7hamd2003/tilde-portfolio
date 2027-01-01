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

// Bend the tail of a spine (points run snout to tip) into a curl. The bend starts
// `from` of the way down and reaches `turn` radians at the tip. Segment lengths are kept.
export function curlTail(spine: Point[], from: number, turn: number): Point[] {
  const last = spine.length - 1, start = Math.round(from * last);
  const out = spine.slice(0, start + 1);
  for (let i = start + 1; i <= last; i++) {
    const dx = spine[i][0] - spine[i - 1][0], dy = spine[i][1] - spine[i - 1][1];
    const angle = Math.atan2(dy, dx) + (turn * (i - start)) / (last - start);
    const length = Math.hypot(dx, dy), prev = out[i - 1];
    out.push([prev[0] + Math.cos(angle) * length, prev[1] + Math.sin(angle) * length]);
  }
  return out;
}
