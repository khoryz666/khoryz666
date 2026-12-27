// Makes assets/water.json: how much I worked on each project of the blog, week by week. The blog draws it as water.
//
// This file is public and some projects are private. So it holds a project's key and numbers, and nothing else:
// no repo path, no commit message, no branch, no file name. check() refuses anything more, and nothing here prints a repo's name.
//
//   { "from": "2026-07-06",                      Monday of the first of 26 weeks, the last one is this week
//     "projects": { "qorfinder": {
//       "weeks": [0, 3, …],                      26 commit counts
//       "month": 12,                             commits in the last 30 days
//       "last": "2026-12-26" } } }               day of the last commit

const DAY = 864e5, WEEKS = 26;
const LOCAL = 8 * 36e5; // Asia/Kuala_Lumpur, which has no summer time
const day = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const localDay = (t) => Math.floor((t + LOCAL) / DAY);
const monday = (n) => n - ((n + 3) % 7); // day 0 of the clock was a Thursday

// The project list, from the front matter of the blog's content/projects.md. That file promises to stay this flat.
export function readProjects(markdown) {
  const projects = [];
  for (const line of markdown.split("---")[1]?.split(/\r?\n/) ?? []) {
    const [, dash, name, value] = line.match(/^ {2}(- | {2})(\w+): *(.*?) *$/) ?? [];
    if (dash === "- ") projects.push({});
    if (name && projects.length) projects.at(-1)[name] = value.replace(/^(["'])(.*)\1$/, "$2");
  }
  if (!projects.length || projects.some((p) => !p.key)) throw new Error("the blog's project list could not be read");
  return projects;
}

// { key: "owner/repo" }. Private projects come from the PRIVATE_REPOS secret, never from the public list.
export function findRepos(projects, secret) {
  let hidden = {};
  try { hidden = JSON.parse(secret || "{}"); } catch { throw new Error("PRIVATE_REPOS is not valid JSON"); } // the original message would quote the secret
  const repos = {};
  for (const p of projects) {
    const repo = p.private === "true" ? hidden[p.key] : p.repo;
    if (repo) repos[p.key] = repo;
    else if (!p.start) console.log(`::warning::${p.key} has no repo, so it stays dry. Add it to PRIVATE_REPOS if it is private.`);
  }
  return repos;
}

// commits: [{ repo, t }], as stats-card.mjs collects them. They are already mine alone, so no bots.
export function makeWater(repos, commits, now = Date.now()) {
  const from = monday(localDay(now)) - 7 * (WEEKS - 1), projects = {};
  for (const [key, repo] of Object.entries(repos)) {
    const times = commits.filter((c) => c.repo.toLowerCase() === repo.toLowerCase() && c.t <= now).map((c) => c.t);
    if (!times.length) { console.log(`::warning::no commits found for ${key}. Can STATS_TOKEN read its repo?`); continue; }
    const weeks = Array(WEEKS).fill(0);
    for (const t of times) { const w = Math.floor((localDay(t) - from) / 7); if (w >= 0) weeks[w]++; }
    projects[key] = { weeks, month: times.filter((t) => t > now - 30 * DAY).length, last: day(localDay(Math.max(...times))) };
  }
  return check({ from: day(from), projects }, Object.keys(repos));
}

// Throws unless the water holds exactly the fields above, for known projects only.
export function check(water, keys) {
  const bad = (why) => { throw new Error(`water.json: ${why}`); };
  const only = (o, names) => (o && typeof o === "object" && Object.keys(o).sort().join() === names) || bad("unexpected fields");
  const count = (n) => (Number.isInteger(n) && n >= 0) || bad("a count is not a number");
  const date = (s) => (/^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s))) || bad("a date is not a date");
  only(water, "from,projects"); date(water.from);
  for (const [key, p] of Object.entries(water.projects)) {
    if (!keys.includes(key)) bad("a project that is not on the list");
    only(p, "last,month,weeks"); count(p.month); date(p.last);
    if (!Array.isArray(p.weeks) || p.weeks.length !== WEEKS) bad("not 26 weeks");
    p.weeks.forEach(count);
  }
  return water;
}
