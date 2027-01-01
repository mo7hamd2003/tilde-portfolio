import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hasPlaceholder, stripPlaceholders, visibleFaq, visibleStats, visibleTestimonials,
  whatsappLink, matchResult, rotatorOffset,
} from "../src/lib/content.ts";

test("spots an unfilled fact", () => {
  assert.equal(hasPlaceholder("[[City, country]]"), true);
  assert.equal(hasPlaceholder("Ongoing, monthly"), false);
});

test("removes bracketed sentences and the space they leave", () => {
  assert.equal(stripPlaceholders("We send a quote. [[Add a price range.]]"), "We send a quote.");
  assert.equal(stripPlaceholders("[[Typical timelines.]] We share them first."), "We share them first.");
  assert.equal(stripPlaceholders("[[State your policy.]]"), "");
});

test("hides a question with no answer left", () => {
  const out = visibleFaq([{ q: "Cost?", a: "It depends. [[price]]" }, { q: "Who owns it?", a: "[[policy]]" }]);
  assert.deepEqual(out, [{ q: "Cost?", a: "It depends." }]);
});

test("shows only the stats that are filled in", () => {
  const out = visibleStats([{ value: "[[00]]", label: "Countries" }, { value: "12", label: "Projects" }]);
  assert.deepEqual(out, [{ value: "12", label: "Projects" }]);
});

test("drops a testimonial without a real quote or name, blanks a missing role", () => {
  const out = visibleTestimonials([
    { quote: "[[quote]]", name: "Lina", role: "Owner" },
    { quote: "Great work", name: "[[Client name]]", role: "Owner" },
    { quote: "Great work", name: "Lina", role: "[[Role]]" },
  ]);
  assert.deepEqual(out, [{ quote: "Great work", name: "Lina", role: "" }]);
});

test("links a filled WhatsApp number and nothing else", () => {
  assert.equal(whatsappLink("+963 11 22-33"), "https://wa.me/963112233");
  assert.equal(whatsappLink("[[WhatsApp number]]"), null);
});

const steps = [
  { q: "Need?", options: [{ label: "A site", scores: { web: 3 } }, { label: "A tool", scores: { apps: 3 } }] },
  { q: "Who updates?", options: [{ label: "Us", scores: { web: 1, apps: 1 }, line: "You get an admin panel." }, { label: "You", scores: { support: 9 }, line: "We update it." }] },
  { q: "Languages?", options: [{ label: "Both", scores: {}, line: "Right-to-left included." }] },
  { q: "Start?", options: [{ label: "Soon", scores: {}, line: "We can talk now.", timeline: "1 to 3 months" }] },
];

test("the first answer picks the service, even when a later score is higher", () => {
  assert.equal(matchResult(steps, [1, 1, 0, 0]).serviceId, "apps");
});

test("every later answer adds its own line", () => {
  assert.deepEqual(matchResult(steps, [0, 1, 0, 0]).lines, ["We update it.", "Right-to-left included.", "We can talk now."]);
});

test("passes the start time and a summary on to the form", () => {
  const r = matchResult(steps, [0, 0, 0, 0]);
  assert.equal(r.timeline, "1 to 3 months");
  assert.equal(r.message, "Need? A site\nWho updates? Us\nLanguages? Both\nStart? Soon\n\nA bit more about the project: ");
});

test("the rotating word always leaves upwards, including last to first", () => {
  assert.deepEqual([0, 1, 2, 3].map((n) => rotatorOffset(n, 1, 4)), [-110, 0, 110, 110]);
  assert.deepEqual([0, 1, 2, 3].map((n) => rotatorOffset(n, 0, 4)), [0, 110, 110, -110]);
});
