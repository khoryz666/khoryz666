<!--
How this repo works. Only people who open the source see this.
Every six hours .github/workflows/update.yml runs `nix run`, which updates:
  the latest posts     from the blog's RSS feed
  the stats card       from GitHub
  assets/water.json    commits per week for each project listed in content/projects.md of the blog repo, which copies the file
                       once a day and draws it as water. To add a project, add it there. Nothing changes here.
Secrets:
  STATS_TOKEN      classic token with repo and read:user
  PRIVATE_REPOS    where the private projects live, as JSON: {"kefos":"owner/repo","jelas":"owner/repo"}
                   The keys are the ones in content/projects.md. These paths never reach a file or a log.
-->
<p><a href="https://hongyeblog.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.webp">
    <img src="assets/banner-light.webp" alt="hongye. 活着最大的乐趣，就在于可以看到变数" width="846">
  </picture>
</a></p>

I am Khor Yu Zhuang, a software engineer and Computer Science student in Penang. I write down what I learn.

<p>
  <a href="https://hongyeblog.pages.dev"><b>Blog</b></a> &nbsp;&nbsp;&nbsp;
  <a href="https://hongyeblog.pages.dev/resumes/"><b>Resume</b></a> &nbsp;&nbsp;&nbsp;
  <a href="https://www.linkedin.com/in/khoryuzhuang/"><b>LinkedIn</b></a> &nbsp;&nbsp;&nbsp;
  <a href="https://discordapp.com/users/759381914548568094"><b>Discord</b></a> &nbsp;&nbsp;&nbsp;
  <a href="mailto:khoryz666@gmail.com"><b>Email</b></a>
</p>

## Latest posts

<!-- posts -->
- [NeetCode 150: Two Sum](https://hongyeblog.pages.dev/posts/leetcode-two-sum/)
- [Setup: Aurora OS without dx mode](https://hongyeblog.pages.dev/posts/setup-aurora/)
- [Thoughts on AI and my career future](https://hongyeblog.pages.dev/posts/thoughts-agentic-ai/)
<!-- /posts -->

## Experience

**Kyodo Engineering, Software Engineer (Freelance)**<br>
March 2026 to present

In-house pipe fabrication costing and cutting app ([kefos.kyodo-eng.com](https://kefos.kyodo-eng.com)) in React, TypeScript and Supabase. Cut project load time from 5s to 0.8s and save latency by 60%, and built the purchase requisition module.

## Projects

<table>
  <tr><td><b><a href="https://github.com/khoryz666/qorfinder">QorFinder</a></b></td><td>Finds contract clauses by meaning, fully offline. Rust.</td></tr>
  <tr><td><b><a href="https://github.com/khoryz666/waypoint">Waypoint</a></b></td><td>Shows your whole day as one strip. Android, Kotlin.</td></tr>
  <tr><td><b><a href="https://github.com/khoryz666/nixos-config">nixos-config</a></b></td><td>My entire desktop, rebuilt with two commands. Nix.</td></tr>
</table>

## Honours

- **AWS Cendekiawan Hackathon 2026**: 18th with [Noah's Ark](https://github.com/zishaan1911/Noah-Ark), AI relief drones. Built its SOS app and AWS deploy.
- **MUBA Blockchain Hackathon 2026**: Honourable Mention with [GasX](https://github.com/zishaan1911/GASX). Fixed frontend bugs and set up Docker.
- **Top Coders 2026**: represented UTAR in a competitive programming contest.

## Tech stack

<table>
  <tr><td><b>Languages</b></td><td>Python, Rust, TypeScript, JavaScript, Kotlin, SQL, Bash</td></tr>
  <tr><td><b>Web and data</b></td><td>React, Tailwind CSS, Vite, Node.js, PostgreSQL, Supabase</td></tr>
  <tr><td><b>Platform</b></td><td>Nix, Linux, Docker, GitHub Actions, Cloudflare, AWS</td></tr>
  <tr><td><b>AI</b></td><td>PyTorch, agentic AI</td></tr>
</table>

## GitHub stats

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/stats-dark.svg">
  <img src="assets/stats-light.svg" alt="GitHub stats for khoryz666" width="804">
</picture>
