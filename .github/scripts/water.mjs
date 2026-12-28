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
//
// Public repos of mine join by themselves, see found(). Those also carry the "name" and "line" that GitHub already shows everyone.

const DAY = 864e5, WEEKS = 26;
const ENOUGH = 10; // commits in those weeks before a repo counts as a project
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

// commits: [{ repo, oid, t }] from every repo I worked in, as stats-card.mjs finds them. They are already mine alone, so no bots.
// A project's key is its repo's name, whoever owns the repo. So nothing has to say where a project lives, and repos that are not
// on the list are left out, unless they are public ones of mine.
export function makeWater(list, commits, repos = [], now = Date.now()) {
  const from = monday(localDay(now)) - 7 * (WEEKS - 1), projects = {};
  const count = (mine) => {
    const times = [...new Map(commits.filter((c) => c.t <= now && mine(c.repo)).map((c) => [c.oid, c.t])).values()]; // a fork or a moved repo holds the same commits
    if (!times.length) return;
    const weeks = Array(WEEKS).fill(0);
    for (const t of times) { const w = Math.floor((localDay(t) - from) / 7); if (w >= 0) weeks[w]++; }
    return { weeks, month: times.filter((t) => t > now - 30 * DAY).length, last: day(localDay(Math.max(...times))) };
  };
  for (const { key, start } of list) {
    const water = count((repo) => repo.split("/")[1].toLowerCase() === key);
    if (water) projects[key] = water;
    else if (!start) console.log(`::warning::no commits found for ${key}. Its key must be its repo's name.`);
  }
  const keys = list.map((p) => p.key);
  for (const { nameWithOwner, description } of found(repos)) {
    const name = nameWithOwner.split("/")[1], key = name.toLowerCase();
    if (keys.includes(key)) continue;
    const water = count((repo) => repo === nameWithOwner); // the full name: a private repo elsewhere may share the short one
    if (water && water.weeks.reduce((a, b) => a + b) >= ENOUGH) projects[key] = { ...water, name, line: description.trim() };
  }
  return check({ from: day(from), projects }, keys);
}

// Public, described, still in use, and not the profile itself. So GitHub is the switch: clear a repo's description or archive it, and it goes.
const found = (repos) => repos.filter((r) => r.isPrivate === false && !r.isArchived && r.description?.trim() && new Set(r.nameWithOwner.toLowerCase().split("/")).size > 1);

// Throws unless the water holds exactly the fields above. A listed project may be private, so it never has a name or a line here.
export function check(water, keys) {
  const bad = (why) => { throw new Error(`water.json: ${why}`); };
  const only = (o, names) => (o && typeof o === "object" && Object.keys(o).sort().join() === names) || bad("unexpected fields");
  const count = (n) => (Number.isInteger(n) && n >= 0) || bad("a count is not a number");
  const date = (s) => (/^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s))) || bad("a date is not a date");
  only(water, "from,projects"); date(water.from);
  for (const [key, p] of Object.entries(water.projects)) {
    only(p, keys.includes(key) ? "last,month,weeks" : "last,line,month,name,weeks"); count(p.month); date(p.last);
    if (!keys.includes(key) && (typeof p.line !== "string" || String(p.name).toLowerCase() !== key)) bad("a project that is not on the list");
    if (!Array.isArray(p.weeks) || p.weeks.length !== WEEKS) bad("not 26 weeks");
    p.weeks.forEach(count);
  }
  return water;
}
