import { test } from "node:test";
import assert from "node:assert/strict";
import { turnToward, curlTail, latchTurn } from "../src/components/tilly/chase-math.ts";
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

// a straight gecko facing right: head at x=100, tail tip at x=0
const straight = Array.from({ length: 101 }, (_, i): [number, number] => [100 - i, 0]);

test("curls only the tail, keeping its length", () => {
  const out = curlTail(straight, 0.55, Math.PI);
  assert.deepEqual(out.slice(0, 56), straight.slice(0, 56));
  let length = 0;
  for (let i = 56; i <= 100; i++) length += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
  close(length, 45);
});

test("a half turn upward leaves the tip above the body, pointing forward", () => {
  const out = curlTail(straight, 0.55, Math.PI);
  assert.ok(out[100][1] < -20, "tip is not above");
  assert.ok(out[100][0] > out[99][0], "tip does not point forward");
});

test("the other way round curls downward, and no turn changes nothing", () => {
  assert.ok(curlTail(straight, 0.55, -Math.PI)[100][1] > 20);
  curlTail(straight, 0.55, 0).forEach((p, i) => { close(p[0], straight[i][0]); close(p[1], straight[i][1]); });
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
