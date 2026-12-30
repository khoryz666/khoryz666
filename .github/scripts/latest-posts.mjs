// Puts the newest blog posts in the README, between the two "posts" comments. Reads the blog's RSS feed.
// When the blog cannot be reached, the list stays as it is.
import { readFile, writeFile } from "node:fs/promises";

const FEED = process.env.FEED || "https://hongyeblog.pages.dev/rss.xml", COUNT = 5;
const START = "<!-- posts -->", END = "<!-- /posts -->";

const plain = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const text = (s) => plain(s).replace(/([\\`*_[\]<>])/g, "\\$1"); // a title is text, not Markdown
const safeUrl = (s) => {
  const u = new URL(plain(s).trim());
  if (u.protocol !== "https:") throw new Error(`unexpected link protocol: ${u.protocol}`);
  return u.href.replace(/[()]/g, (c) => encodeURIComponent(c));
};

try {
  const res = await fetch(FEED);
  if (!res.ok) throw new Error(`${FEED} answered ${res.status}`);
  const items = [...(await res.text()).matchAll(/<item>\s*<title>(.*?)<\/title>\s*<link>(.*?)<\/link>/gs)].slice(0, COUNT);
  if (!items.length) throw new Error("no posts in the feed");
  const readme = await readFile("README.md", "utf8"), a = readme.indexOf(START), b = readme.indexOf(END);
  if (a < 0 || b < a) throw new Error("README.md has lost its posts comments");
  const list = items.map(([, title, link]) => `- [${text(title)}](${safeUrl(link)})`).join("\n");
  await writeFile("README.md", `${readme.slice(0, a)}${START}\n${list}\n${readme.slice(b)}`);
  console.log(list);
} catch (e) {
  console.log(`::warning::Latest posts not updated: ${e.message}`);
}
