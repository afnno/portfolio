// Default content document. The whole site is one JSON document stored in D1.
export const DEFAULT_DOC = {
  site: {
    title: "Afnan Omer - Developer & Builder",
    description: "Personal portfolio of Afnan Omer - developer, builder, and lifelong learner.",
    accent: "#818cf8",
    colors: {
      lightBg: "#f8fafc",
      lightText: "#0f172a",
      lightCard: "#ffffff",
      darkBg: "#070b18",
      darkText: "#e5e7eb",
      darkCard: "#0f1526"
    },
    fonts: {
      heading: "Space Grotesk",
      body: "Inter",
      url: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
    }
  },
  hero: {
    name: "Afnan Omer",
    tagline: "Developer & builder",
    subtitle: "I build fast, useful things for the web.",
    avatar: ""
  },
  about: {
    text: "Hi, I'm Afnan Omer. I'm a developer who loves building practical tools and delightful interfaces. I spend my days writing code, tinkering with self-hosted infrastructure, and learning something new every week."
  },
  skills: [
    { name: "JavaScript" },
    { name: "Cloudflare Workers" },
    { name: "Node.js" },
    { name: "Linux" },
    { name: "Docker" },
    { name: "SQL" }
  ],
  projects: [
    {
      id: "p1",
      title: "Homeserver",
      description: "A self-hosted home lab running Nextcloud, Gitea and more on Debian.",
      url: "",
      repo: "https://github.com/afnno",
      image: "",
      tags: ["Docker", "Linux", "Self-hosting"]
    }
  ],
  experience: [
    {
      year: "2024 - now",
      role: "Freelance developer",
      org: "Self-employed",
      text: "Building web apps and tools for clients."
    }
  ],
  blog: [
    {
      title: "Hello world",
      date: "2026-01-01",
      url: "https://afnano.com"
    }
  ],
  github: { show: true },
  contact: {
    email: "hello@afnano.com",
    location: "",
    text: "Want to collaborate or just say hi? My inbox is open.",
    links: [
      { label: "GitHub", url: "https://github.com/afnno" },
      { label: "Email", url: "mailto:hello@afnano.com" }
    ]
  },
  sections: [
    { id: "hero", name: "Hero", visible: true },
    { id: "about", name: "About", visible: true },
    { id: "skills", name: "Skills", visible: true },
    { id: "projects", name: "Projects", visible: true },
    { id: "experience", name: "Experience", visible: true },
    { id: "blog", name: "Blog", visible: true },
    { id: "github", name: "GitHub", visible: true },
    { id: "contact", name: "Contact", visible: true }
  ],
  customHTML: [],
  customCSS: ""
};

export function mergeDefaults(doc) {
  // Merge top-level keys so older saved docs gain new fields.
  const merged = { ...structuredClone(DEFAULT_DOC), ...doc, site: { ...DEFAULT_DOC.site, ...doc.site } };
  // Keep user order/visibility, but make sure newly added sections appear.
  const sections = Array.isArray(merged.sections) ? merged.sections : [];
  const known = new Set(sections.map((s) => s.id));
  for (const def of DEFAULT_DOC.sections) {
    if (!known.has(def.id)) sections.push({ ...def });
  }
  merged.sections = sections;
  return merged;
}
