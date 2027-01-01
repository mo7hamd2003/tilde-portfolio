import { test } from "node:test";
import assert from "node:assert/strict";
import { bolt, tilde, crawl, nextRunIn } from "../src/components/tilly/chase-math.ts";
import { canPlay } from "../src/components/tilly/sound.ts";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test("stays silent when muted or before the visitor has clicked", () => {
  assert.equal(canPlay({ muted: false, unlocked: true }), true);
  assert.equal(canPlay({ muted: true, unlocked: true }), false);
  assert.equal(canPlay({ muted: false, unlocked: false }), false);
});

const distanceFromAxis = (pts: [number, number][]) => pts.map((p) => Math.abs(p[1]));

test("a bolt starts and ends where the path does", () => {
  const out = bolt([[0, 0], [100, 0]], 20, 8, () => 1);
  assert.deepEqual(out[0], [0, 0]);
  assert.deepEqual(out[out.length - 1], [100, 0]);
});

test("a bolt zig-zags from side to side, no wider than asked", () => {
  const out = bolt([[0, 0], [100, 0]], 20, 8, () => 1);
  assert.equal(out.length, 6); // a kink every 20 units
  assert.ok(Math.max(...distanceFromAxis(out)) <= 8 + 1e-9);
  assert.ok(out[1][1] * out[2][1] < 0, "neighbouring kinks are on the same side");
});

test("a path too short to kink is left alone", () => {
  assert.deepEqual(bolt([[0, 0], [5, 0]], 20, 8, () => 1), [[0, 0], [5, 0]]);
  assert.deepEqual(bolt([[3, 3]], 20, 8, () => 1), [[3, 3]]);
});

test("her crawling body is a tilde: snout and tail tip on the line, one hump each side", () => {
  close(tilde(0), 0); // snout
  close(tilde(1), 0); // tail tip
  assert.ok(tilde(0.75) > 0.9 && tilde(0.25) < -0.9, "tail and front do not bend opposite ways");
});

test("she comes by now and then: every 15 to 25 seconds", () => {
  assert.equal(nextRunIn(() => 0), 15);
  assert.equal(nextRunIn(() => 1), 25);
});

const along = [0.15, 0.3, 0.5, 0.75, 0.9];

test("at rest, and after each full stride, she is exactly the tilde", () => {
  for (const u of along) { close(crawl(u, 0), tilde(u)); close(crawl(u, 2 * Math.PI), tilde(u)); }
});

test("over a stride every part of her body and tail moves, her snout stays on line", () => {
  const phases = Array.from({ length: 16 }, (_, i) => (i / 16) * 2 * Math.PI);
  for (const u of along.slice(1)) {
    const most = Math.max(...phases.map((p) => Math.abs(crawl(u, p) - tilde(u))));
    assert.ok(most > 0.8, `${u} barely moves (${most})`);
  }
  for (const phase of phases) close(crawl(0, phase), 0);
});

test("the ripple travels from head to tail", () => {
  close(crawl(0.6, 1), crawl(0.6 - 1 / (2 * Math.PI), 0));
});
