import { test } from "node:test";
import assert from "node:assert/strict";
import { savePrefill, readPrefill, clearPrefill } from "../src/lib/prefill.ts";

const memory = (start: string | null = null) => {
  let value = start;
  return { getItem: () => value, setItem: (_: string, v: string) => { value = v; }, removeItem: () => { value = null; } };
};
const blocked = {
  getItem: (): string => { throw new Error("blocked"); },
  setItem: () => { throw new Error("blocked"); },
  removeItem: () => { throw new Error("blocked"); },
};

test("later choices add to earlier ones", () => {
  const s = memory();
  savePrefill(s, { type: "Website" });
  savePrefill(s, { message: "Hello", timeline: "Just exploring" });
  assert.deepEqual(readPrefill(s), { type: "Website", message: "Hello", timeline: "Just exploring" });
  clearPrefill(s);
  assert.deepEqual(readPrefill(s), {});
});

test("junk in storage is ignored", () => {
  assert.deepEqual(readPrefill(memory("not json")), {});
  assert.deepEqual(readPrefill(memory("null")), {});
  assert.deepEqual(readPrefill(memory('{"type":5,"message":"ok","extra":"x"}')), { message: "ok" });
});

test("blocked storage does not break anything", () => {
  assert.doesNotThrow(() => savePrefill(blocked, { type: "Website" }));
  assert.doesNotThrow(() => clearPrefill(blocked));
  assert.deepEqual(readPrefill(blocked), {});
});
