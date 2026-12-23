// Public site rendering.

export function esc(s = "") {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function css(doc) {
  const f = doc.site.fonts;
  return `
:root {
  --accent: ${esc(doc.site.accent)};
  --bg: ${esc(doc.site.colors.darkBg)};
  --text: ${esc(doc.site.colors.darkText)};
  --card: ${esc(doc.site.colors.darkCard)};
  --border: color-mix(in srgb, var(--text) 14%, transparent);
  --muted: color-mix(in srgb, var(--text) 62%, transparent);
  --glow: color-mix(in srgb, var(--accent) 45%, transparent);
  --gh-0: color-mix(in srgb, var(--text) 10%, transparent);
  --gh-1: color-mix(in srgb, var(--accent) 25%, transparent);
  --gh-2: color-mix(in srgb, var(--accent) 45%, transparent);
  --gh-3: color-mix(in srgb, var(--accent) 70%, transparent);
  --gh-4: var(--accent);
  --heading: '${esc(f.heading)}', system-ui, sans-serif;
  --body: '${esc(f.body)}', system-ui, -apple-system, sans-serif;
}
[data-theme="light"] {
  --bg: ${esc(doc.site.colors.lightBg)};
  --text: ${esc(doc.site.colors.lightText)};
  --card: ${esc(doc.site.colors.lightCard)};
  --border: color-mix(in srgb, var(--text) 12%, transparent);
  --muted: color-mix(in srgb, var(--text) 60%, transparent);
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--body);
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  min-height: 100vh;
  overflow-x: hidden;
  transition: background .4s, color .4s;
}
:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; border-radius: 6px; }
/* ---------- aurora background ---------- */
.aurora { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
.aurora i {
  position: absolute; border-radius: 50%; filter: blur(90px); opacity: .35;
  animation: drift 22s ease-in-out infinite alternate;
}
[data-theme="light"] .aurora i { opacity: .18; }
.aurora i:nth-child(1) { width: 60vmax; height: 60vmax; left: -18%; top: -25%; background: #6366f1; }
.aurora i:nth-child(2) { width: 45vmax; height: 45vmax; right: -12%; top: 5%; background: #a855f7; animation-delay: -7s; }
.aurora i:nth-child(3) { width: 50vmax; height: 50vmax; left: 12%; bottom: -30%; background: #06b6d4; animation-delay: -14s; }
.aurora i:nth-child(4) { width: 30vmax; height: 30vmax; right: 8%; bottom: -10%; background: #ec4899; animation-delay: -4s; }
@keyframes drift {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(7vmax, 5vmax) scale(1.2); }
}
/* ---------- nav ---------- */
.topnav {
  position: fixed; top: .8rem; left: 50%; transform: translateX(-50%);
  z-index: 50; width: min(760px, calc(100vw - 1.5rem));
  display: flex; align-items: center; gap: .4rem;
  padding: .45rem .6rem;
  border-radius: 14px;
  background: color-mix(in srgb, var(--bg) 55%, transparent);
  border: 1px solid var(--border);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  box-shadow: 0 8px 30px rgba(0,0,0,.18);
}
.brand { font-family: var(--heading); font-weight: 700; font-size: .95rem; margin-right: auto; padding: 0 .4rem; white-space: nowrap; }
.brand em { color: var(--accent); font-style: normal; }
.nav-links { display: flex; gap: .1rem; overflow-x: auto; scrollbar-width: none; }
.nav-links::-webkit-scrollbar { display: none; }
.nav-links a {
  color: var(--muted); text-decoration: none; font-size: .82rem; font-weight: 600;
  padding: .35rem .6rem; border-radius: 8px; white-space: nowrap;
  transition: color .2s, background .2s;
}
.nav-links a:hover { color: var(--text); }
.nav-links a.active { color: var(--text); background: color-mix(in srgb, var(--accent) 18%, transparent); }
.theme-btn {
  flex: none; width: 34px; height: 34px; border-radius: 10px;
  border: 1px solid var(--border); background: transparent; color: var(--text);
  cursor: pointer; font-size: 1rem; display: grid; place-items: center;
  transition: transform .25s, background .2s;
}
.theme-btn:hover { transform: rotate(18deg) scale(1.08); background: color-mix(in srgb, var(--accent) 15%, transparent); }
/* ---------- layout ---------- */
main { max-width: 860px; margin: 0 auto; padding: 0 1.25rem 4rem; }
h1, h2, h3 { font-family: var(--heading); line-height: 1.2; }
h2 { font-size: 1.35rem; margin-bottom: 1rem; letter-spacing: -0.01em; display: inline-block; }
h2::after { content: ""; display: block; width: 2.2rem; height: 3px; margin-top: .45rem; border-radius: 2px; background: var(--accent); transition: width .3s; }
.section:hover h2::after { width: 100%; }
a { color: var(--accent); }
/* ---------- hero ---------- */
.hero { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; position: relative; padding: 5rem 0 3rem; }
.hero .avatar { width: 104px; height: 104px; border-radius: 50%; object-fit: cover; margin-bottom: 1.25rem; border: 3px solid var(--accent); box-shadow: 0 0 40px var(--glow); }
.hello { color: var(--muted); font-weight: 600; letter-spacing: .12em; text-transform: uppercase; font-size: .8rem; }
.hero h1 {
  font-size: clamp(2.6rem, 10vw, 4.6rem); letter-spacing: -0.04em; margin-top: .3rem;
  background: linear-gradient(120deg, var(--text) 30%, var(--accent) 70%, var(--text));
  background-size: 200% auto;
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shine 6s linear infinite;
}
@keyframes shine { to { background-position: 200% center; } }
.tagline { color: var(--accent); font-weight: 600; margin-top: .5rem; font-size: 1.05rem; }
.subtitle { color: var(--muted); margin-top: .4rem; max-width: 40ch; }
.stats-row { display: flex; gap: 1.6rem; justify-content: center; margin-top: 1.8rem; flex-wrap: wrap; }
.stat b { display: block; font-size: 1.6rem; font-family: var(--heading); color: var(--text); }
.stat span { font-size: .78rem; color: var(--muted); text-transform: uppercase; letter-spacing: .08em; }
.cta-row { display: flex; gap: .7rem; justify-content: center; margin-top: 1.8rem; flex-wrap: wrap; }
.cta {
  display: inline-block; padding: .7rem 1.4rem; border-radius: 999px;
  background: var(--accent); color: #fff; text-decoration: none; font-weight: 700; font-size: .92rem;
  box-shadow: 0 8px 24px var(--glow);
  transition: transform .2s, box-shadow .2s;
}
.cta:hover { transform: translateY(-3px); box-shadow: 0 12px 32px var(--glow); }
.cta.ghost { background: transparent; color: var(--text); border: 1px solid var(--border); box-shadow: none; }
.cta.ghost:hover { border-color: var(--accent); }
.scroll-hint {
  position: absolute; bottom: 1.6rem; left: 50%; transform: translateX(-50%);
  color: var(--muted); text-decoration: none; font-size: 1.6rem;
  animation: bob 1.8s ease-in-out infinite;
}
@keyframes bob { 0%,100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, 8px); } }
/* ---------- sections ---------- */
.section { padding: 3rem 0; border-top: 1px solid var(--border); }
.about-text { max-width: 65ch; }
.chips { list-style: none; display: flex; flex-wrap: wrap; gap: .5rem; }
.chips li {
  padding: .4rem .9rem; border-radius: 999px; font-size: .9rem; font-weight: 500;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  transition: transform .2s, background .2s;
}
.chips li:hover { transform: translateY(-3px); background: color-mix(in srgb, var(--accent) 24%, transparent); }
/* ---------- projects ---------- */
.projects { display: grid; gap: 1rem; grid-template-columns: 1fr; }
.card {
  background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden;
  transition: transform .25s, box-shadow .25s, border-color .25s;
}
.card:hover { border-color: color-mix(in srgb, var(--accent) 45%, transparent); box-shadow: 0 18px 40px color-mix(in srgb, var(--accent) 12%, transparent); }
.project-img { overflow: hidden; }
.project img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; transition: transform .5s; }
.project:hover img { transform: scale(1.05); }
.project-body { padding: 1.1rem; }
.project-body h3 { margin-bottom: .35rem; font-size: 1.1rem; }
.project-body p { color: var(--muted); font-size: .95rem; }
.tags { list-style: none; display: flex; flex-wrap: wrap; gap: .35rem; margin-top: .7rem; }
.tags li { font-size: .75rem; padding: .15rem .55rem; border-radius: 6px; background: color-mix(in srgb, var(--accent) 10%, transparent); color: var(--accent); font-weight: 600; }
.links { display: flex; gap: 1rem; margin-top: .8rem; font-weight: 600; font-size: .9rem; }
.links.big { font-size: 1rem; flex-wrap: wrap; gap: .6rem; margin-top: 1rem; }
.pill {
  display: inline-block; padding: .5rem 1rem; border-radius: 999px; text-decoration: none;
  border: 1px solid var(--border); color: var(--text); font-weight: 600; font-size: .9rem;
  transition: border-color .2s, transform .2s, color .2s;
}
.pill:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-2px); }
/* ---------- contact form ---------- */
.contact-form { display: grid; gap: .7rem; margin-top: 1.5rem; max-width: 560px; }
.contact-form input, .contact-form textarea {
  width: 100%; background: var(--card); border: 1px solid var(--border); border-radius: 12px;
  padding: .8rem 1rem; color: var(--text); font: inherit; font-size: .95rem;
  transition: border-color .2s, box-shadow .2s;
}
.contact-form input:focus, .contact-form textarea:focus {
  outline: none; border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent);
}
.contact-form textarea { resize: vertical; min-height: 110px; }
.field-row { display: grid; gap: .7rem; }
@media (min-width: 640px) { .field-row { grid-template-columns: 1fr 1fr; } }
.contact-form .hp { position: absolute; left: -9999px; opacity: 0; height: 0; width: 0; padding: 0; border: 0; }
.contact-form .cta { justify-self: start; border: none; cursor: pointer; font-family: inherit; }
.contact-form .cta:disabled { opacity: .6; cursor: wait; }
.form-status { font-size: .9rem; color: var(--muted); min-height: 1.2em; }
/* ---------- experience ---------- */
.timeline { list-style: none; position: relative; padding-left: 1.6rem; display: grid; gap: 1.4rem; }
.timeline::before { content: ""; position: absolute; left: 5px; top: 6px; bottom: 6px; width: 2px; background: linear-gradient(var(--accent), transparent); opacity: .4; }
.timeline li { position: relative; }
.timeline .dot { position: absolute; left: -1.6rem; top: .35rem; width: 12px; height: 12px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 12px var(--glow); }
.timeline .when { font-size: .78rem; font-weight: 700; color: var(--accent); text-transform: uppercase; letter-spacing: .06em; }
.timeline h3 { font-size: 1rem; margin: .15rem 0; }
.timeline .org { color: var(--muted); font-weight: 500; }
.timeline p { color: var(--muted); font-size: .92rem; }
/* ---------- blog ---------- */
.posts { display: grid; gap: .6rem; }
.post {
  display: flex; align-items: center; gap: .8rem; text-decoration: none; color: var(--text);
  padding: .8rem 1rem; border: 1px solid var(--border); border-radius: 12px; background: var(--card);
  transition: transform .2s, border-color .2s;
}
.post:hover { transform: translateX(5px); border-color: var(--accent); }
.post time { font-size: .75rem; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.post strong { flex: 1; font-size: .95rem; }
.post .arrow { color: var(--accent); transition: transform .2s; }
.post:hover .arrow { transform: translateX(4px); }
/* ---------- article ---------- */
.article { max-width: 720px; margin: 0 auto; padding: 7rem 1.25rem 3rem; }
.article h1 { font-size: clamp(1.9rem, 6vw, 3rem); letter-spacing: -0.02em; margin-bottom: .5rem; }
.article time { color: var(--muted); font-size: .85rem; }
.article .body { margin-top: 1.8rem; display: grid; gap: 1rem; }
.article .body p { line-height: 1.8; color: color-mix(in srgb, var(--text) 85%, transparent); }
.article .back { margin-top: 2.5rem; display: inline-block; text-decoration: none; font-weight: 600; }
/* ---------- github ---------- */
.muted { color: var(--muted); font-size: .9rem; }
.heatmap-scroll { overflow-x: auto; padding-bottom: .5rem; margin: .5rem 0 1rem; }
.heatmap-scroll rect { transition: opacity .15s; }
.heatmap-scroll rect:hover { opacity: .6; }
.repos { display: grid; gap: .6rem; }
.repo { display: flex; flex-direction: column; padding: .85rem 1rem; border: 1px solid var(--border); border-radius: 12px; text-decoration: none; color: var(--text); background: var(--card); transition: transform .2s, border-color .2s; }
.repo:hover { transform: translateY(-2px); border-color: var(--accent); }
.repo strong { color: var(--accent); }
.repo-meta { font-size: .8rem; color: var(--muted); }
.custom-html > * + * { margin-top: .8rem; }
footer { text-align: center; padding: 2rem 1rem; color: var(--muted); font-size: .85rem; border-top: 1px solid var(--border); }
/* ---------- back to top ---------- */
.to-top {
  position: fixed; right: 1rem; bottom: 1rem; z-index: 40;
  width: 42px; height: 42px; border-radius: 50%;
  border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 70%, transparent);
  color: var(--text); cursor: pointer; font-size: 1.1rem; backdrop-filter: blur(12px);
  opacity: 0; pointer-events: none; transform: translateY(10px);
  transition: opacity .25s, transform .25s;
}
.to-top.show { opacity: 1; pointer-events: auto; transform: none; }
/* ---------- reveal ---------- */
.reveal { opacity: 0; transform: translateY(26px); transition: opacity .7s ease, transform .7s cubic-bezier(.22,1,.36,1); }
.reveal.in { opacity: 1; transform: none; }
/* ---------- error page ---------- */
.error-page {
  min-height: 85vh; display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; gap: .7rem; padding: 6rem 1rem 3rem;
}
.error-emoji { font-size: 4rem; animation: wobble 2.2s ease-in-out infinite; filter: drop-shadow(0 10px 24px var(--glow)); }
@keyframes wobble {
  0%, 100% { transform: translateY(0) rotate(-6deg); }
  50% { transform: translateY(-16px) rotate(6deg); }
}
.error-code {
  font-family: var(--heading); font-size: clamp(5rem, 24vw, 10rem); line-height: 1; letter-spacing: -.05em;
  background: linear-gradient(120deg, var(--accent), var(--text), var(--accent));
  background-size: 200% auto;
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
  animation: shine 4s linear infinite;
}
.error-title { font-size: 1.3rem; }
.error-title::after { display: none; }
.error-joke { color: var(--muted); max-width: 46ch; animation: fadeIn .8s ease both .2s; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.error-actions { display: flex; gap: .7rem; margin-top: .8rem; flex-wrap: wrap; justify-content: center; }
.error-theme { position: fixed; top: 1rem; right: 1rem; z-index: 50; }
/* ---------- social page ---------- */
.error-theme { position: fixed; top: 1rem; right: 1rem; z-index: 50; }
.social-page { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 5rem 1.2rem 3rem; text-align: center; }
.social-avatar { width: 96px; height: 96px; border-radius: 50%; border: 3px solid var(--accent); box-shadow: 0 0 40px var(--glow); object-fit: cover; margin-bottom: 1rem; }
.social-initials { width: 96px; height: 96px; border-radius: 50%; border: 3px solid var(--accent); box-shadow: 0 0 40px var(--glow); display: grid; place-items: center; font-family: var(--heading); font-size: 2.2rem; font-weight: 700; color: var(--accent); margin-bottom: 1rem; background: var(--card); }
.social-page h1 { font-size: clamp(1.8rem, 7vw, 2.6rem); letter-spacing: -.03em; }
.social-page .tagline { margin-top: .3rem; }
.social-links { display: grid; gap: .6rem; width: min(420px, 100%); margin-top: 1.6rem; }
.social-link { display: flex; align-items: center; justify-content: space-between; gap: .6rem; padding: .8rem 1.1rem; border-radius: 14px; border: 1px solid var(--border); background: var(--card); color: var(--text); font-weight: 600; transition: transform .18s, border-color .18s, color .18s; }
.social-link:hover { transform: translateY(-2px); border-color: var(--accent); color: var(--accent); text-decoration: none; }
.social-link .label { display: flex; align-items: center; gap: .6rem; }
.social-link .arrow { color: var(--accent); }
/* ---------- tablet ---------- */
@media (min-width: 640px) {
  .projects { grid-template-columns: 1fr 1fr; }
  .repos { grid-template-columns: 1fr 1fr; }
  .section { padding: 3.5rem 0; }
}
@media (min-width: 768px) {
  main { padding: 0 2rem 5rem; }
  .nav-links a { font-size: .86rem; padding: .4rem .7rem; }
}
/* ---------- TV / very large screens ---------- */
@media (min-width: 1600px) {
  body { font-size: 19px; }
  main { max-width: 1200px; }
  .topnav { width: min(1000px, calc(100vw - 4rem)); }
  .hero h1 { font-size: clamp(4rem, 7vw, 6rem); }
  .projects { grid-template-columns: 1fr 1fr 1fr; }
  .repos { grid-template-columns: 1fr 1fr; }
  h2 { font-size: 1.7rem; }
  .stat b { font-size: 2.2rem; }
  .article { max-width: 900px; }
}
@media (min-width: 2200px) {
  body { font-size: 22px; }
  main { max-width: 1500px; }
}
/* ---------- touch devices ---------- */
@media (pointer: coarse) {
  .nav-links a, .theme-btn, .cta, .pill, .post { min-height: 44px; }
  .nav-links a { display: inline-flex; align-items: center; }
  .theme-btn { width: 44px; height: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .reveal { opacity: 1; transform: none; }
}
${doc.customCSS || ""}`;
}

function section(doc, id, github) {
  switch (id) {
    case "hero": return `
      <section class="hero" id="hero">
        <div class="hero-inner reveal">
          ${doc.hero.avatar ? `<img class="avatar" src="${esc(doc.hero.avatar)}" alt="${esc(doc.hero.name)}" loading="lazy">` : ""}
          <p class="hello">Hi, I'm</p>
          <h1>${esc(doc.hero.name)}</h1>
          <p class="tagline">${esc(doc.hero.tagline)}</p>
          <p class="subtitle">${esc(doc.hero.subtitle)}</p>
          <div class="stats-row">
            <div class="stat"><b data-count="${(doc.projects || []).length}">0</b><span>Projects</span></div>
            <div class="stat"><b data-count="${(doc.skills || []).length}">0</b><span>Skills</span></div>
            ${github ? `<div class="stat"><b data-count="${github.total || 0}">0</b><span>Contributions</span></div>` : ""}
          </div>
          <div class="cta-row">
            <a class="cta" href="#projects">View my work</a>
            <a class="cta ghost" href="#contact">Get in touch</a>
          </div>
        </div>
        <a class="scroll-hint" href="#about" aria-label="Scroll down">⌄</a>
      </section>`;
    case "about": return `
      <section class="section reveal" id="about">
        <h2>About</h2>
        <p class="about-text">${esc(doc.about.text)}</p>
      </section>`;
    case "skills": return `
      <section class="section reveal" id="skills">
        <h2>Skills</h2>
        <ul class="chips">${(doc.skills || []).map((s) => `<li>${esc(s.name)}</li>`).join("")}</ul>
      </section>`;
    case "projects": return `
      <section class="section reveal" id="projects">
        <h2>Projects</h2>
        <div class="projects">
          ${(doc.projects || []).map((p) => `
            <article class="card project tilt">
              ${p.image ? `<div class="project-img"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy"></div>` : ""}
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
    case "experience": return `
      <section class="section reveal" id="experience">
        <h2>Experience</h2>
        <ol class="timeline">
          ${(doc.experience || []).map((e) => `
            <li>
              <span class="dot"></span>
              <div class="when">${esc(e.year)}</div>
              <h3>${esc(e.role)}${e.org ? ` <span class="org">· ${esc(e.org)}</span>` : ""}</h3>
              <p>${esc(e.text)}</p>
            </li>`).join("")}
        </ol>
      </section>`;
    case "blog": return `
      <section class="section reveal" id="blog">
        <h2>Blog</h2>
        ${(doc.blog || []).length ? `<div class="posts">${doc.blog.map((b) => {
          const href = b.url ? b.url : `/blog/${encodeURIComponent(b.slug || b.id || "")}`;
          const external = !!b.url;
          return `
          <a class="post" href="${esc(href)}" ${external ? 'target="_blank" rel="noopener"' : ""}>
            <time>${esc(b.date)}</time>
            <strong>${esc(b.title)}</strong>
            <span class="arrow">→</span>
          </a>`;
        }).join("")}</div>` : `<p class="muted">No posts yet.</p>`}
      </section>`;
    case "github": return doc.github?.show === false ? "" : `
      <section class="section reveal" id="github">
        <h2>GitHub</h2>
        <p class="muted" id="ghTotal"></p>
        <div id="ghHeatmap"></div>
        <div class="repos" id="ghRepos"></div>
      </section>`;
    case "contact": return `
      <section class="section reveal" id="contact">
        <h2>Contact</h2>
        <p>${esc(doc.contact.text)}</p>
        ${doc.contact.location ? `<p class="muted">${esc(doc.contact.location)}</p>` : ""}
        <div class="links big">
          ${(doc.contact.links || []).map((l) => `<a class="pill" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}
        </div>
        <form class="contact-form" id="contactForm" novalidate>
          <div class="field-row">
            <input type="text" name="name" placeholder="Your name" required maxlength="100" aria-label="Your name">
            <input type="email" name="email" placeholder="Your email" required maxlength="200" aria-label="Your email">
          </div>
          <input type="text" name="subject" placeholder="Subject (optional)" maxlength="200" aria-label="Subject">
          <textarea name="message" rows="5" placeholder="Your message" required maxlength="5000" aria-label="Message"></textarea>
          <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="cta" type="submit">Send message</button>
          <p class="form-status" id="formStatus" role="status" aria-live="polite"></p>
        </form>
      </section>`;
    default: return "";
  }
}

function navHtml(doc) {
  const nav = (doc.sections || []).filter((s) => s.visible)
    .map((s) => `<a href="#${esc(s.id)}" data-spy="${esc(s.id)}">${esc(s.name)}</a>`).join("");
  return `<nav class="topnav">
  <span class="brand">${esc(doc.hero.name.split(" ")[0])}<em>.</em></span>
  <div class="nav-links">${nav}</div>
  <button class="theme-btn" id="themeToggle" aria-label="Toggle light/dark mode">◐</button>
</nav>`;
}

function head(doc, { preview = false, title = "", canonical = "", noindex = false } = {}) {
  const f = doc.site.fonts;
  const canon = canonical || "https://afnano.com/";
  const sameAs = (doc.contact?.links || []).map((l) => l.url).filter((u) => /^https?:\/\//.test(u));
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: doc.hero.name,
    alternateName: ["afnano", "Afnan"],
    url: "https://afnano.com",
    image: "https://afnano.com/",
    jobTitle: doc.hero.tagline,
    description: doc.site.description,
    knowsAbout: (doc.skills || []).map((s) => s.name),
    sameAs
  }).replace(/</g, "\\u003c");
  return `<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title || doc.site.title)}</title>
<meta name="description" content="${esc(doc.site.description)}">
<meta name="theme-color" content="${esc(doc.site.colors.darkBg)}">
${preview || noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">'}
<link rel="canonical" href="${esc(canon)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(canon)}">
<meta property="og:site_name" content="${esc(doc.hero.name)}">
<meta property="og:title" content="${esc(title || doc.site.title)}">
<meta property="og:description" content="${esc(doc.site.description)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title || doc.site.title)}">
<meta name="twitter:description" content="${esc(doc.site.description)}">
<script type="application/ld+json">${ld}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${f.url ? `<link href="${esc(f.url)}" rel="stylesheet">` : ""}
<script>(function(){var t=localStorage.getItem("theme")||"dark";document.documentElement.dataset.theme=t;})();</script>
<style>${css(doc)}</style>
</head>`;
}

function mainScript() {
  return `<script>
(function(){
  var root = document.documentElement;
  var btn = document.getElementById("themeToggle");
  function paint() { btn.textContent = root.dataset.theme === "dark" ? "☀" : "☾"; }
  paint();
  btn.addEventListener("click", function(){
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    paint();
  });

  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: .12 });
    document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function(el){ el.classList.add("in"); });
  }

  function animate(el){
    var target = parseInt(el.dataset.count || "0", 10), start = null;
    function frame(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / 900, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (!reduced && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { animate(e.target); cio.unobserve(e.target); } });
    }, { threshold: .5 });
    document.querySelectorAll("[data-count]").forEach(function(el){ cio.observe(el); });
  } else {
    document.querySelectorAll("[data-count]").forEach(function(el){ el.textContent = el.dataset.count; });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[data-spy]"));
  var toTop = document.getElementById("toTop");
  var sections = links.map(function(a){ return document.getElementById(a.dataset.spy); }).filter(Boolean);
  function onScroll(){
    var y = window.scrollY + innerHeight / 3;
    var current = sections[0];
    sections.forEach(function(s){ if (s.offsetTop <= y) current = s; });
    links.forEach(function(a){ a.classList.toggle("active", current && a.dataset.spy === current.id); });
    if (toTop) toTop.classList.toggle("show", window.scrollY > innerHeight * .6);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function(){ scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });

  if (!reduced && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt").forEach(function(card){
      card.addEventListener("mousemove", function(e){
        var r = card.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - .5) * -4;
        var ry = ((e.clientX - r.left) / r.width - .5) * 4;
        card.style.transform = "perspective(700px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-2px)";
      });
      card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
    });
  }

  // GitHub data: loaded in the browser after the page renders.
  var ghHeat = document.getElementById("ghHeatmap");
  if (ghHeat) {
    var ghEsc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    var heatmap = function (contributions) {
      if (!contributions || !contributions.length) return "";
      var cell = 11, gap = 3, rects = "";
      var colors = ["var(--gh-0)", "var(--gh-1)", "var(--gh-2)", "var(--gh-3)", "var(--gh-4)"];
      contributions.forEach(function (week, x) {
        week.forEach(function (day, y) {
          var lvl = day.count === 0 ? 0 : day.count < 2 ? 1 : day.count < 5 ? 2 : day.count < 9 ? 3 : 4;
          rects += '<rect x="' + (x * (cell + gap)) + '" y="' + (y * (cell + gap)) + '" width="' + cell + '" height="' + cell + '" rx="2" fill="' + colors[lvl] + '"><title>' + ghEsc(day.date) + ": " + day.count + "</title></rect>";
        });
      });
      var w = contributions.length * (cell + gap), h = 7 * (cell + gap);
      return '<div class="heatmap-scroll"><svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="GitHub contribution graph">' + rects + "</svg></div>";
    };
    fetch("/api/github").then(function (r) { return r.json(); }).then(function (d) {
      var totalEl = document.getElementById("ghTotal");
      if (totalEl && d.total) totalEl.textContent = d.total + " contributions in the last year";
      ghHeat.innerHTML = heatmap(d.contributions);
      var repos = document.getElementById("ghRepos");
      if (repos) {
        repos.innerHTML = (d.repos || []).map(function (r) {
          return '<a class="repo" href="' + ghEsc(r.url) + '" target="_blank" rel="noopener"><strong>' + ghEsc(r.name) + '</strong><span class="muted">' + ghEsc(r.description || "") + '</span><span class="repo-meta">' + (r.language ? ghEsc(r.language) + " · " : "") + "★ " + r.stars + "</span></a>";
        }).join("");
      }
    }).catch(function () {});
  }

  var form = document.getElementById("contactForm");if (form) {
    form.addEventListener("submit", async function(e){
      e.preventDefault();
      var status = document.getElementById("formStatus");
      var btn = form.querySelector("button[type=submit]");
      var data = {};
      new FormData(form).forEach(function(v, k){ data[k] = v; });
      btn.disabled = true; status.textContent = "Sending...";
      try {
        var res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        var j = await res.json().catch(function(){ return {}; });
        if (res.ok) { status.textContent = "Thanks! Your message was sent."; form.reset(); }
        else { status.textContent = j.error || "Something went wrong - try again."; }
      } catch (err) { status.textContent = "Network error - try again."; }
      btn.disabled = false;
    });
  }
})();
</script>`;
}

export function renderPublic(doc, { preview = false } = {}) {
  const visible = (doc.sections || []).filter((s) => s.visible);
  const ordered = visible.map((s) => section(doc, s.id)).join("");
  const custom = (doc.customHTML || []).map((b) => `
    <section class="section custom reveal" id="custom-${esc(b.id)}">
      ${b.title ? `<h2>${esc(b.title)}</h2>` : ""}
      <div class="custom-html">${b.html || ""}</div>
    </section>`).join("");

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
${head(doc, { preview })}
<body>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
${navHtml(doc)}
<main>
${ordered}
${custom}
</main>
<footer>© ${new Date().getFullYear()} ${esc(doc.hero.name)}</footer>
<button class="to-top" id="toTop" aria-label="Back to top">↑</button>
${mainScript()}
</body>
</html>`;
}

// Single blog post page.
export function renderPost(doc, post, { preview = false } = {}) {  const paragraphs = String(post.content || "").split(/\n\s*\n/).filter(Boolean);
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
${head(doc, { preview, title: `${post.title} - ${doc.hero.name}`, canonical: `https://afnano.com/blog/${encodeURIComponent(post.slug || post.id || "")}` })}
<body>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
${navHtml(doc)}
<article class="article reveal in">
  <h1>${esc(post.title)}</h1>
  <time>${esc(post.date)}</time>
  <div class="body">
    ${paragraphs.length ? paragraphs.map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("") : `<p class="muted">This post is empty.</p>`}
  </div>
  <a class="back" href="/">← Back home</a>
</article>
<footer>© ${new Date().getFullYear()} ${esc(doc.hero.name)}</footer>
${mainScript()}
</body>
</html>`;
}

// Social links page (social.afnano.com) - links are edited in the admin panel.
const SOCIAL_ICONS = { github: "🐙", linkedin: "💼", x: "✖️", twitter: "✖️", instagram: "📸", email: "✉️", youtube: "▶️", tiktok: "🎵", facebook: "📘", discord: "💬" };

export function renderSocial(doc) {
  const links = doc.contact?.links || [];
  const icon = (label) => SOCIAL_ICONS[String(label).toLowerCase()] || "🔗";
  const initials = (doc.hero.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
${head(doc, { title: `Links - ${doc.hero.name}` })}
<body>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<button class="theme-btn error-theme" id="themeToggle" aria-label="Toggle light/dark mode">◐</button>
<main class="social-page">
  ${doc.hero.avatar ? `<img class="social-avatar" src="${esc(doc.hero.avatar)}" alt="${esc(doc.hero.name)}">` : `<div class="social-initials">${esc(initials)}</div>`}
  <h1>${esc(doc.hero.name)}</h1>
  <p class="tagline">${esc(doc.hero.tagline)}</p>
  <div class="social-links">
    ${links.map((l) => `
      <a class="social-link" href="${esc(l.url)}" target="_blank" rel="noopener">
        <span class="label"><span>${icon(l.label)}</span>${esc(l.label)}</span>
        <span class="arrow">→</span>
      </a>`).join("")}
  </div>
</main>
<footer>© ${new Date().getFullYear()} ${esc(doc.hero.name)} · <a href="https://afnano.com">afnano.com</a></footer>
${mainScript()}
</body>
</html>`;
}
const ERROR_INFO = {
  400: { title: "Bad Request", emoji: "🤨", jokes: ["The page didn't understand a word you said.", "That request was grammatically illegal."] },
  401: { title: "Unauthorized", emoji: "🕵️", jokes: ["Who goes there? (Hint: not you, yet.)", "This page requires a secret handshake."] },
  403: { title: "Forbidden", emoji: "🚫", jokes: ["Nice try. This page is in witness protection.", "You shall not pass. (It's in the FAQ.)"] },
  404: { title: "Page Not Found", emoji: "🛸", jokes: ["This page went out for coffee. It said it'll be back. It lied.", "You took a wrong turn at Albuquerque.", "This link is a ghost - it goes through walls, not to pages.", "Page not found. Have you tried turning the internet off and on again?"] },
  405: { title: "Method Not Allowed", emoji: "🙃", jokes: ["That method isn't allowed here. This page only speaks GET.", "POST, PUT, DELETE... this page is strictly a 'look, don't touch' museum."] },
  413: { title: "Payload Too Large", emoji: "🐘", jokes: ["That's way too big. Even the page feels intimidated.", "The request was thicc. Try sending less."] },
  429: { title: "Too Many Requests", emoji: "🐢", jokes: ["Whoa, slow down! Even the page needs a breather.", "You're faster than the speed limit of this server."] },
  500: { title: "Server Error", emoji: "🤖", jokes: ["It's not you, it's us. The server tripped over a semicolon.", "A wild bug appeared. We're throwing Poké Balls at it."] },
  503: { title: "Service Unavailable", emoji: "😴", jokes: ["The page is napping. Please try again after its coffee.", "Server is taking a personal day."] }
};

export function renderError(doc, status = 404, { preview = false } = {}) {
  const info = ERROR_INFO[status] || ERROR_INFO[404];
  const joke = info.jokes[Math.floor(Math.random() * info.jokes.length)];
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
${head(doc, { preview, title: `${status} - ${info.title}`, noindex: true })}
<body>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<button class="theme-btn error-theme" id="themeToggle" aria-label="Toggle light/dark mode">◐</button>
<main>
  <section class="error-page">
    <div class="error-emoji" aria-hidden="true">${info.emoji}</div>
    <h1 class="error-code">${status}</h1>
    <h2 class="error-title">${info.title}</h2>
    <p class="error-joke">${joke}</p>
    <div class="error-actions">
      <a class="cta" href="/">Take me home</a>
      <a class="cta ghost" href="javascript:history.back()">Go back</a>
    </div>
  </section>
</main>
<footer>© ${new Date().getFullYear()} ${esc(doc.hero.name)}</footer>
${mainScript()}
</body>
</html>`;
}
