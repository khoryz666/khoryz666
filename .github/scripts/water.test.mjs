// What the public may see of private work: numbers, and nothing else.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { check, findRepos, makeWater, readProjects } from "./water.mjs";

const LIST = `---
title: Projects
groups: [Deep work, Side quests]
projects:
  - key: open
    name: "Open: source"
    repo: me/open
  - key: secret
    private: true
  - key: later
    private: true
    start: 2027
---
`;
const KEYS = ["open", "secret"];
const now = Date.parse("2026-12-28T00:30:00+08:00"); // a Monday, half an hour old in Penang, still Sunday in UTC
const at = (s) => Date.parse(`${s}+08:00`);
const commits = [
  { repo: "me/open", t: at("2026-12-28T00:10:00") }, { repo: "me/open", t: at("2026-12-27T23:50:00") },
  { repo: "me/open", t: at("2026-07-06T00:00:00") }, { repo: "me/open", t: at("2026-07-05T23:59:00") },
  { repo: "work/hush", t: at("2026-12-01T12:00:00") }, { repo: "me/unlisted", t: at("2026-12-01T12:00:00") },
];

test("the list is read from the front matter", () => {
  const p = readProjects(LIST);
  assert.deepEqual(p.map((x) => x.key), ["open", "secret", "later"]);
  assert.equal(p[0].name, "Open: source");
  assert.throws(() => readProjects("<html>404</html>"));
});
test("weeks start on Monday in Kuala Lumpur, and only listed projects count", () => {
  const water = makeWater(findRepos(readProjects(LIST), '{"secret":"Work/Hush"}'), commits, now);
  assert.equal(water.from, "2026-07-06");
  assert.deepEqual(Object.keys(water.projects), KEYS);
  const { weeks, month, last } = water.projects.open;
  assert.deepEqual([weeks[0], weeks[24], weeks[25], month, last], [1, 1, 1, 2, "2026-12-28"]);
  assert.doesNotMatch(JSON.stringify(water), /hush|unlisted|me\//i);
});
test("a broken secret is never quoted", () => {
  assert.throws(() => findRepos(readProjects(LIST), "{secret:work/hush}"), (e) => !/hush/.test(e.message));
});
test("any other field is refused", () => {
  const good = () => ({ from: "2026-07-06", projects: { open: { weeks: Array(26).fill(0), month: 0, last: "2026-12-26" } } });
  check(good(), KEYS);
  for (const spoil of [
    (w) => { w.repo = "x"; }, (w) => { w.projects.open.repo = "me/open"; }, (w) => { w.projects.other = w.projects.open; },
    (w) => { w.projects.open.last = "fix login"; }, (w) => { w.projects.open.weeks[3] = "main"; }, (w) => { w.projects.open.weeks.pop(); },
  ]) { const w = good(); spoil(w); assert.throws(() => check(w, KEYS)); }
});
test("the file in this repo holds nothing else either", () => {
  const water = JSON.parse(readFileSync(new URL("../../assets/water.json", import.meta.url), "utf8"));
  check(water, Object.keys(water.projects));
  assert.ok(Object.keys(water.projects).every((k) => /^[a-z0-9-]+$/.test(k)));
});
