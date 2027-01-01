import { test } from "node:test";
import assert from "node:assert/strict";
import { servicePath, projectPath, allPaths, LEGACY, relatedFaq } from "../src/lib/routes.ts";

test("services and projects have readable addresses", () => {
  assert.equal(servicePath("web"), "/services/website-development");
  assert.equal(projectPath("portfolio-sites"), "/work/portfolio-websites");
});

test("the site has twelve different pages", () => {
  assert.equal(allPaths().length, 12);
  assert.equal(new Set(allPaths()).size, 12);
});

test("every old section link goes to a page that exists", () => {
  for (const [hash, to] of Object.entries(LEGACY)) assert.ok(allPaths().includes(to.split("#")[0]), `${hash} -> ${to}`);
  assert.equal(LEGACY["#work-qr-menus"], "/work/qr-menus");
  assert.equal(LEGACY["#nonsense"], undefined);
  assert.equal(LEGACY["#top"], undefined);
});

test("a page gets the questions about its subject, never an unfilled one", () => {
  const out = relatedFaq(["support"]);
  assert.ok(out.length > 0);
  assert.ok(out.every((f) => !f.a.includes("[[") && f.q));
  assert.deepEqual(relatedFaq(["nothing"]), []);
});
