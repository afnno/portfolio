// Default content document. The whole site is one JSON document stored in D1.
export const DEFAULT_DOC = {
  site: {
    title: "Afnan Omer - Developer & Builder",
    description: "Personal portfolio of Afnan Omer - student developer from Riga, Latvia. Projects, skills and more.",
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
    tagline: "Student • Developer • Designer",
    subtitle: "Learning to Develop and Create with Imagination",
    avatar: ""
  },
  about: {
    text: "I'm a passionate student developer studying Information Systems at RNU in Riga, Latvia. I also completed auxiliary courses in India on ASP.NET and Python programming. I love turning ideas into clean, useful web experiences - and I learn something new every week."
  },
  skills: [
    { name: "HTML5" },
    { name: "CSS3" },
    { name: "JavaScript" },
    { name: "TypeScript" },
    { name: "Python" },
    { name: "MySQL" },
    { name: "ASP.NET" },
    { name: "Shopify" },
    { name: "Next.js" },
    { name: "Git" }
  ],
  projects: [
    {
      id: "afnotop",
      title: "afno.top - Browser Tools",
      description: "Free PDF tools and an AI background remover that run entirely in the browser - files never leave your device.",
      url: "https://afno.top",
      repo: "https://github.com/afnno/afnotop",
      image: "",
      tags: ["JavaScript", "Cloudflare Workers", "WebAssembly"]
    },
    {
      id: "zarine",
      title: "E-Commerce Zarine",
      description: "Full-stack e-commerce solution with cart, payments and admin dashboard.",
      url: "https://zarine.in/",
      repo: "",
      image: "",
      tags: ["Shopify", "MySQL"]
    },
    {
      id: "studypro",
      title: "Abroad Study Program",
      description: "Business solution for managing international student exchanges, built with basic web technologies.",
      url: "https://studypro.co.in/",
      repo: "",
      image: "",
      tags: ["HTML", "CSS", "JS"]
    },
    {
      id: "launchpad",
      title: "Launchpad AI",
      description: "Mini-project exploring AI tooling.",
      url: "",
      repo: "https://github.com/afnno/launchpad-ai",
      image: "",
      tags: ["JavaScript"]
    },
    {
      id: "moonlight",
      title: "Moonlight",
      description: "A TypeScript project.",
      url: "",
      repo: "https://github.com/afnno/moonlight",
      image: "",
      tags: ["TypeScript"]
    },
    {
      id: "homeserver",
      title: "Homeserver",
      description: "Self-hosted home lab running Nextcloud, Gitea, AdGuard and more on Debian.",
      url: "",
      repo: "https://github.com/afnno",
      image: "",
      tags: ["Docker", "Linux", "Self-hosting"]
    },
    {
      id: "portfolio",
      title: "Portfolio",
      description: "This site: Cloudflare Workers + D1 + KV with an admin panel.",
      url: "https://afnano.com",
      repo: "https://github.com/afnno/portfolio",
      image: "",
      tags: ["Cloudflare Workers", "D1", "KV"]
    }
  ],
  experience: [
    {
      year: "present",
      role: "Information Systems student",
      org: "RNU · Riga, Latvia",
      text: "Studying Information Systems."
    },
    {
      year: "",
      role: "Auxiliary courses",
      org: "India",
      text: "ASP.NET and Python programming."
    },
    {
      year: "",
      role: "Developer & designer",
      org: "Freelance",
      text: "Building web apps and tools for clients."
    }
  ],
  blog: [
    {
      id: "hello",
      title: "Hello world",
      date: "2026-01-01",
      slug: "hello-world",
      url: "",
      content: "Welcome to my blog!\n\nThis is my first post. I'll write here about the things I build, the tools I use and what I learn along the way."
    }
  ],
  github: { show: true },
  contact: {
    email: "contact@afnano.com",
    location: "Riga, Latvia",
    text: "Connect with me for enquiries or anything else.",
    links: [
      { label: "GitHub", url: "https://github.com/afnno/" },
      { label: "LinkedIn", url: "https://lv.linkedin.com/in/afnan-omer-b57ab522a" },
      { label: "X", url: "https://x.com/afnomr/" },
      { label: "Instagram", url: "https://www.instagram.com/affnno/" },
      { label: "Email", url: "mailto:contact@afnano.com" }
    ]
  },
  sections: [
    { id: "hero", name: "Home", visible: true },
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
