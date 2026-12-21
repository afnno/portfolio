// Default content document. The whole site is one JSON document stored in D1.
export const DEFAULT_DOC = {
  site: {
    title: "Afnan - Developer & Builder",
    description: "Personal portfolio of Afnan - developer, builder, and lifelong learner.",
    accent: "#6366f1",
    colors: {
      lightBg: "#f8fafc",
      lightText: "#0f172a",
      lightCard: "#ffffff",
      darkBg: "#0b1020",
      darkText: "#e5e7eb",
      darkCard: "#131a31"
    },
    fonts: {
      heading: "Space Grotesk",
      body: "Inter",
      url: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
    }
  },
  hero: {
    name: "Afnan",
    tagline: "Developer & builder",
    subtitle: "I build fast, useful things for the web.",
    avatar: ""
  },
  about: {
    text: "Hi, I'm Afnan. I'm a developer who loves building practical tools and delightful interfaces. I spend my days writing code, tinkering with self-hosted infrastructure, and learning something new every week."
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
    { id: "github", name: "GitHub", visible: true },
    { id: "contact", name: "Contact", visible: true }
  ],
  customHTML: [],
  customCSS: ""
};

export function mergeDefaults(doc) {
  // Shallow-merge top-level keys so older saved docs gain new fields.
  return { ...structuredClone(DEFAULT_DOC), ...doc, site: { ...DEFAULT_DOC.site, ...doc.site } };
}
