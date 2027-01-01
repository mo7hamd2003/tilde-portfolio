import { test } from "node:test";
import assert from "node:assert/strict";
import { turnToward, latchTurn, bolt, tilde } from "../src/components/tilly/chase-math.ts";
import { canPlay } from "../src/components/tilly/sound.ts";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test("turns toward the target, no faster than allowed", () => {
  close(turnToward(0, 1, 0.2), 0.2);
  close(turnToward(0, -1, 0.2), -0.2);
  close(turnToward(0, 0.1, 0.2), 0.1);
});

test("turns the short way round", () => {
  close(turnToward(3, -3, 0.1), 3.1);
  close(turnToward(-3, 3, 0.1), -3.1);
});

test("stays silent when muted or before the visitor has clicked", () => {
  assert.equal(canPlay({ muted: false, unlocked: true }), true);
  assert.equal(canPlay({ muted: true, unlocked: true }), false);
  assert.equal(canPlay({ muted: false, unlocked: false }), false);
});

test("about-turns go the preferred way, small turns still take the short way", () => {
  close(turnToward(0, 3, 0.1, -1), -0.1);
  close(turnToward(0, -3, 0.1, 1), 0.1);
  close(turnToward(0, 1, 0.1, -1), 0.1);
});

test("keeps to one side for the whole of an about-turn", () => {
  assert.equal(latchTurn(0, 3, -1), -1); // starts
  assert.equal(latchTurn(-1, 2.9, 1), -1); // the inward side flipping changes nothing
  assert.equal(latchTurn(-1, 1.5, 1), -1); // still turning
  assert.equal(latchTurn(-1, 0.5, 1), 0); // nearly there: let go
  assert.equal(latchTurn(0, 1.5, 1), 0); // an ordinary turn needs no side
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
