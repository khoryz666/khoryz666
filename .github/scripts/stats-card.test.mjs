// The stats card against a fake GitHub: an answer that is missing must never become a number that is too low.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Runs inside the script's own process, in place of the network. BREAK says what goes wrong.
function fakeGitHub() {
  const { BREAK } = process.env, wait = setTimeout, now = new Date().toISOString();
  globalThis.setTimeout = (f) => wait(f, 0);
  const answer = (body, status = 200) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  const user = (fields) => answer({ data: { user: fields } });
  globalThis.fetch = async (url, { body } = {}) => {
    if (url.includes("committers.top") && BREAK === "rank 502") return answer("<style>body { color: #333 }</style>", 502);
    if (url.includes("committers.top") && BREAK === "no rank") return answer("<svg></svg>");
    if (url.includes("committers.top")) return answer("<svg><text>#26</text></svg>");
    if (url.endsWith("projects.md")) return answer("---\nprojects:\n  - key: one\n  - key: two\n---\n");
    if (url.includes("/commits/")) {
      if (BREAK === "files") return answer({}, 502);
      if (BREAK === "rate 429") return answer({}, 429);
      return answer({ files: [{ filename: "a.ts" }] });
    }
    const { query, variables: { name, after } } = JSON.parse(body);
    if (query.includes("history(")) {
      if (name === "two" && BREAK === "502") return answer("<html>", 502);
      if (name === "two" && after && BREAK === "page 2") return answer({ errors: [{ message: "Something went wrong" }] });
      if (name === "two" && ["NOT_FOUND", "FORBIDDEN"].includes(BREAK)) return answer({ data: { repository: null }, errors: [{ type: BREAK }] });
      if (name === "two" && BREAK === "empty") return answer({ data: { repository: { defaultBranchRef: null } } });
      const history = { pageInfo: { hasNextPage: !after, endCursor: "2" }, nodes: [{ oid: name + after, authoredDate: now }] };
      return answer({ data: { repository: { defaultBranchRef: { target: { history } } } } });
    }
    if (query.includes("contributionCalendar")) {
      return user({ contributionsCollection: { contributionCalendar: { totalContributions: 4, weeks: [{ contributionDays: [{ date: now.slice(0, 10), contributionCount: 4 }] }] } } });
    }
    if (query.includes("repositoriesContributedTo")) return user({ repositoriesContributedTo: { pageInfo: {}, nodes: [] } });
    if (query.includes("repositories(")) {
      return user({ repositories: { pageInfo: {}, nodes: ["me/one", "me/two"].map((nameWithOwner) => ({ nameWithOwner, isPrivate: true })) } });
    }
    const totalCount = 1;
    return user({ id: "1", createdAt: now, followers: { totalCount }, pullRequests: { totalCount }, issues: { totalCount }, contributionsCollection: {} });
  };
}

const FILES = ["stats-cache.json", "stats-dark.svg", "stats-light.svg", "water.json"];
function run(BREAK) {
  const dir = mkdtempSync(join(tmpdir(), "stats-"));
  try {
    for (const f of FILES) writeFileSync(join(dir, f), "{}");
    const { status, stderr } = spawnSync(process.execPath,
      ["--import", `data:text/javascript,${encodeURIComponent(`(${fakeGitHub})()`)}`, fileURLToPath(new URL("./stats-card.mjs", import.meta.url))],
      { encoding: "utf8", env: { PATH: process.env.PATH, GH_TOKEN: "fake", GH_USER: "me", OUT_DIR: dir, BREAK } });
    assert.deepEqual(readdirSync(dir).sort(), FILES);
    return { status, stderr, files: FILES.map((f) => readFileSync(join(dir, f), "utf8")) };
  } finally { rmSync(dir, { recursive: true }); }
}
const months = ({ files }) => Object.fromEntries(Object.entries(JSON.parse(files[3]).projects).map(([k, p]) => [k, p.month]));

test("a failed request fails the run and leaves the last files as they were", () => {
  for (const BREAK of ["502", "page 2", "files", "rate 429", "rank 502", "no rank"]) {
    const r = run(BREAK);
    assert.notEqual(r.status, 0, BREAK);
    assert.deepEqual(r.files, FILES.map(() => "{}"), BREAK);
  }
});
test("a repo that is gone, forbidden or empty is skipped, and the rest still counts", () => {
  for (const BREAK of ["NOT_FOUND", "FORBIDDEN", "empty"]) {
    const r = run(BREAK);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(months(r), { one: 2 }, BREAK);
  }
  const whole = run("");
  assert.deepEqual(months(whole), { one: 2, two: 2 });
  assert.match(whole.files[1], />#26</);
});
