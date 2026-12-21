// GitHub data: contribution calendar (GraphQL) + public repos (REST), cached 1h in KV.
const CACHE_TTL = 60 * 60; // 1 hour

export async function getGithub(env) {
  const username = env.GITHUB_USERNAME || "afnno";
  const cacheKey = `gh:${username}`;
  try {
    const cached = await env.KV.get(cacheKey, "json");
    if (cached) return cached;
  } catch {}

  const data = { username, contributions: null, total: 0, repos: [], fetchedAt: Date.now() };

  if (env.GITHUB_TOKEN) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          "Content-Type": "application/json",
          "User-Agent": "portfolio-worker"
        },
        body: JSON.stringify({
          query: `query($login: String!) {
            user(login: $login) {
              contributionsCollection {
                contributionCalendar {
                  totalContributions
                  weeks { contributionDays { date contributionCount } }
                }
              }
            }
          }`,
          variables: { login: username }
        })
      });
      if (res.ok) {
        const json = await res.json();
        const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
        if (cal) {
          data.total = cal.totalContributions;
          data.contributions = cal.weeks.map((w) =>
            w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))
          );
        }
      }
    } catch {}

    try {
      const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`, {
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "portfolio-worker"
        }
      });
      if (res.ok) {
        const repos = await res.json();
        data.repos = repos
          .filter((r) => !r.fork)
          .map((r) => ({
            name: r.name,
            description: r.description,
            url: r.html_url,
            stars: r.stargazers_count,
            language: r.language
          }));
      }
    } catch {}
  }

  try {
    await env.KV.put(cacheKey, JSON.stringify(data), { expirationTtl: CACHE_TTL });
  } catch {}
  return data;
}

// Render a contribution heatmap as SVG.
export function contributionSvg(contributions) {
  if (!contributions || !contributions.length) {
    return `<p class="muted">Contribution graph will appear once the GitHub token is configured.</p>`;
  }
  const cell = 11, gap = 3, radius = 2;
  const colors = ["var(--gh-0)", "var(--gh-1)", "var(--gh-2)", "var(--gh-3)", "var(--gh-4)"];
  let rects = "";
  contributions.forEach((week, x) => {
    week.forEach((day, y) => {
      const level = day.count === 0 ? 0 : day.count < 2 ? 1 : day.count < 5 ? 2 : day.count < 9 ? 3 : 4;
      rects += `<rect x="${x * (cell + gap)}" y="${y * (cell + gap)}" width="${cell}" height="${cell}" rx="${radius}" fill="${colors[level]}"><title>${day.date}: ${day.count}</title></rect>`;
    });
  });
  const w = contributions.length * (cell + gap);
  const h = 7 * (cell + gap);
  return `<div class="heatmap-scroll"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="GitHub contribution graph">${rects}</svg></div>`;
}
