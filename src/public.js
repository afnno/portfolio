// Public site rendering.
import { contributionSvg } from "./github.js";

export function esc(s = "") {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function section(doc, id, github) {
  switch (id) {
    case "hero": return `
      <section class="hero" id="hero">
        ${doc.hero.avatar ? `<img class="avatar" src="${esc(doc.hero.avatar)}" alt="${esc(doc.hero.name)}" loading="lazy">` : ""}
        <h1>${esc(doc.hero.name)}</h1>
        <p class="tagline">${esc(doc.hero.tagline)}</p>
        <p class="subtitle">${esc(doc.hero.subtitle)}</p>
      </section>`;
    case "about": return `
      <section class="section" id="about">
        <h2>About</h2>
        <p class="about-text">${esc(doc.about.text)}</p>
      </section>`;
    case "skills": return `
      <section class="section" id="skills">
        <h2>Skills</h2>
        <ul class="chips">${(doc.skills || []).map((s) => `<li>${esc(s.name)}</li>`).join("")}</ul>
      </section>`;
    case "projects": return `
      <section class="section" id="projects">
        <h2>Projects</h2>
        <div class="projects">
          ${(doc.projects || []).map((p) => `
            <article class="card project">
              ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy">` : ""}
              <div class="project-body">
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.description)}</p>
                ${(p.tags || []).length ? `<ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
                <div class="links">
                  ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Live &rarr;</a>` : ""}
                  ${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener">Code &rarr;</a>` : ""}
                </div>
              </div>
            </article>`).join("")}
        </div>
      </section>`;
    case "github": return doc.github?.show === false ? "" : `
      <section class="section" id="github">
        <h2>GitHub</h2>
        <p class="muted">${github?.total ? `${github.total} contributions in the last year` : ""}</p>
        ${contributionSvg(github?.contributions)}
        ${(github?.repos || []).length ? `<div class="repos">${github.repos.map((r) => `
          <a class="repo" href="${esc(r.url)}" target="_blank" rel="noopener">
            <strong>${esc(r.name)}</strong>
            <span class="muted">${esc(r.description || "")}</span>
            <span class="repo-meta">${r.language ? esc(r.language) + " · " : ""}★ ${r.stars}</span>
          </a>`).join("")}</div>` : ""}
      </section>`;
    case "contact": return `
      <section class="section" id="contact">
        <h2>Contact</h2>
        <p>${esc(doc.contact.text)}</p>
        ${doc.contact.location ? `<p class="muted">${esc(doc.contact.location)}</p>` : ""}
        <div class="links big">
          ${(doc.contact.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}
        </div>
      </section>`;
    default: return "";
  }
}

export function renderPublic(doc, github, { preview = false } = {}) {
  const c = doc.site.colors;
  const f = doc.site.fonts;
  const ordered = (doc.sections || []).filter((s) => s.visible).map((s) => section(doc, s.id, github)).join("");
  const custom = (doc.customHTML || []).map((b) => `
    <section class="section custom" id="custom-${esc(b.id)}">
      ${b.title ? `<h2>${esc(b.title)}</h2>` : ""}
      <div class="custom-html">${b.html || ""}</div>
    </section>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(doc.site.title)}</title>
<meta name="description" content="${esc(doc.site.description)}">
<meta property="og:title" content="${esc(doc.site.title)}">
<meta property="og:description" content="${esc(doc.site.description)}">
${preview ? '<meta name="robots" content="noindex">' : ""}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${f.url ? `<link href="${esc(f.url)}" rel="stylesheet">` : ""}
<style>
:root {
  --accent: ${esc(doc.site.accent)};
  --bg: ${esc(c.lightBg)};
  --text: ${esc(c.lightText)};
  --card: ${esc(c.lightCard)};
  --border: color-mix(in srgb, var(--text) 12%, transparent);
  --muted: color-mix(in srgb, var(--text) 60%, transparent);
  --gh-0: color-mix(in srgb, var(--text) 8%, transparent);
  --gh-1: color-mix(in srgb, var(--accent) 25%, transparent);
  --gh-2: color-mix(in srgb, var(--accent) 45%, transparent);
  --gh-3: color-mix(in srgb, var(--accent) 70%, transparent);
  --gh-4: var(--accent);
  --heading: '${esc(f.heading)}', system-ui, sans-serif;
  --body: '${esc(f.body)}', system-ui, -apple-system, sans-serif;
}
[data-theme="dark"] {
  --bg: ${esc(c.darkBg)};
  --text: ${esc(c.darkText)};
  --card: ${esc(c.darkCard)};
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--body);
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  min-height: 100vh;
  transition: background .3s, color .3s;
}
main { max-width: 860px; margin: 0 auto; padding: 0 1.25rem 4rem; }
h1, h2, h3 { font-family: var(--heading); line-height: 1.2; }
h2 { font-size: 1.35rem; margin-bottom: 1rem; letter-spacing: -0.01em; }
h2::after { content: ""; display: block; width: 2.2rem; height: 3px; margin-top: .45rem; border-radius: 2px; background: var(--accent); }
a { color: var(--accent); }
.hero { padding: 5rem 0 3rem; text-align: center; }
.hero .avatar { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; margin-bottom: 1.25rem; border: 3px solid var(--accent); }
.hero h1 { font-size: clamp(2.2rem, 8vw, 3.4rem); letter-spacing: -0.03em; }
.hero .tagline { color: var(--accent); font-weight: 600; margin-top: .5rem; font-size: 1.05rem; }
.hero .subtitle { color: var(--muted); margin-top: .4rem; }
.section { padding: 2.25rem 0; border-top: 1px solid var(--border); }
.about-text { max-width: 65ch; }
.chips { list-style: none; display: flex; flex-wrap: wrap; gap: .5rem; }
.chips li { padding: .4rem .9rem; border-radius: 999px; background: color-mix(in srgb, var(--accent) 12%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent); font-size: .9rem; font-weight: 500; }
.projects { display: grid; gap: 1rem; grid-template-columns: 1fr; }
.card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; transition: transform .2s, box-shadow .2s; }
.card:hover { transform: translateY(-3px); box-shadow: 0 12px 30px color-mix(in srgb, var(--text) 10%, transparent); }
.project img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; }
.project-body { padding: 1.1rem; }
.project-body h3 { margin-bottom: .35rem; font-size: 1.1rem; }
.project-body p { color: var(--muted); font-size: .95rem; }
.tags { list-style: none; display: flex; flex-wrap: wrap; gap: .35rem; margin-top: .7rem; }
.tags li { font-size: .75rem; padding: .15rem .55rem; border-radius: 6px; background: color-mix(in srgb, var(--accent) 10%, transparent); color: var(--accent); font-weight: 600; }
.links { display: flex; gap: 1rem; margin-top: .8rem; font-weight: 600; font-size: .9rem; }
.links.big { font-size: 1.05rem; flex-wrap: wrap; }
.muted { color: var(--muted); font-size: .9rem; }
.heatmap-scroll { overflow-x: auto; padding-bottom: .5rem; margin: .5rem 0 1rem; }
.repos { display: grid; gap: .6rem; }
.repo { display: flex; flex-direction: column; padding: .85rem 1rem; border: 1px solid var(--border); border-radius: 12px; text-decoration: none; color: var(--text); background: var(--card); }
.repo strong { color: var(--accent); }
.repo-meta { font-size: .8rem; color: var(--muted); }
.custom-html > * + * { margin-top: .8rem; }
footer { text-align: center; padding: 2rem 1rem; color: var(--muted); font-size: .85rem; border-top: 1px solid var(--border); }
.theme-toggle {
  position: fixed; top: 1rem; right: 1rem; z-index: 10;
  width: 42px; height: 42px; border-radius: 50%;
  border: 1px solid var(--border); background: var(--card); color: var(--text);
  cursor: pointer; font-size: 1.1rem; display: grid; place-items: center;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--text) 10%, transparent);
}
@media (min-width: 640px) {
  .projects { grid-template-columns: 1fr 1fr; }
  .repos { grid-template-columns: 1fr 1fr; }
  .hero { padding-top: 6.5rem; }
  .section { padding: 2.75rem 0; }
}
${doc.customCSS || ""}
</style>
</head>
<body>
<button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">◐</button>
<main>
${ordered}
${custom}
</main>
<footer>© ${new Date().getFullYear()} ${esc(doc.hero.name)} · Built with Cloudflare Workers</footer>
<script>
(function(){
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "dark" : "light";
  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  });
})();
</script>
</body>
</html>`;
}
