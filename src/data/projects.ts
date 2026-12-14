// Edit your projects here. Set `image` to an image URL to replace a placeholder.
export type Project = {
  slug: string;
  title: string;
  meta: string;
  year: string;
  desc: string;
  image?: string;
  overview: string;
  body: string[];
  gallery: { label: string; image?: string; wide?: boolean }[];
};

export const projects: Project[] = [
  {
    slug: "cellwise",
    title: "Cellwise",
    meta: "2026",
    year: "2026",
    desc: "Concept design for a spreadsheet CRM that turns simple tables into product overviews, customer lists or an embeddable CMS.",
    overview:
      "Cellwise is a concept design for a spreadsheet CRM. Simple tables become product overviews, customer lists or a CMS you can plug into your site, without leaving the grid everyone already knows.",
    body: [
      "Most small teams already run their business in a spreadsheet: leads in one tab, products in another, a customer list nobody wants to clean up. Cellwise keeps that grid and adds what a CRM would give you.",
      "The landing page sells that idea in one line: your spreadsheet just became your sales rep. Warm paintings and hand-drawn doodles make a dry tool feel approachable.",
    ],
    gallery: [
      { label: "Landing page", wide: true },
      { label: "Logo", wide: true },
      { label: "Dark logo" },
      { label: "Light logo" },
    ],
  },
  {
    slug: "lots",
    title: "Lots",
    meta: "2026",
    year: "2026",
    desc: "Interactive mascots inspired by Grok's bot, plus an editor to build your own.",
    overview:
      "Lots is a set of interactive mascots with an editor to build and export your own.",
    body: [
      "Each mascot reacts to the cursor, blinks and changes mood. The editor lets you tweak shape, color and expression in real time.",
    ],
    gallery: [
      { label: "Editor", wide: true },
      { label: "Mascot set", wide: true },
    ],
  },
  {
    slug: "mba",
    title: "Mitteldeutsche Basketball Academy",
    meta: "Soon",
    year: "2026",
    desc: "A complete redesign of the club website, launched for the start of the season.",
    overview:
      "A complete redesign of the club website, launched for the start of the season.",
    body: [
      "Schedules, teams and news in one clean place, built to be updated by the club itself.",
    ],
    gallery: [
      { label: "Homepage", wide: true },
      { label: "Team pages", wide: true },
    ],
  },
  {
    slug: "taler",
    title: "Taler",
    meta: "Coming soon",
    year: "2026",
    desc: "A banking app with fast transactions and bags, sub-accounts without their own IBAN.",
    overview:
      "A banking app with fast transactions and bags, sub-accounts without their own IBAN.",
    body: [
      "Bags let you split money for goals and bills without opening new accounts.",
    ],
    gallery: [
      { label: "Card", wide: true },
      { label: "App screens", wide: true },
    ],
  },
  {
    slug: "noma",
    title: "Noma Studio",
    meta: "2025",
    year: "2025",
    desc: "Minimal portfolio and booking site for an independent architecture practice.",
    overview:
      "A quiet editorial website showcasing residential architecture with private project inquiries.",
    body: [
      "Built around large photography grids, tactile typography and a lightweight inquiry flow.",
    ],
    gallery: [
      { label: "Homepage", wide: true },
      { label: "Project index" },
      { label: "Inquiry flow" },
    ],
  },
  {
    slug: "krono",
    title: "Krono",
    meta: "2025",
    year: "2025",
    desc: "Time-tracking desktop widget built for freelance designers and small studios.",
    overview:
      "A calm menu-bar timer that turns daily sessions into clean client invoices.",
    body: [
      "One shortcut starts a timer, tags the client and exports a monthly breakdown without leaving your canvas.",
    ],
    gallery: [
      { label: "Menu bar widget", wide: true },
      { label: "Weekly view" },
      { label: "Invoice export" },
    ],
  },
  {
    slug: "velour",
    title: "Velour Audio",
    meta: "2025",
    year: "2025",
    desc: "Brand identity and launch site for a spatial sound plugin suite.",
    overview:
      "Visual identity, packaging and interactive product page for audio tools.",
    body: [
      "Inspired by hardware synthesizers, combining sharp technical scales with warm studio lighting.",
    ],
    gallery: [
      { label: "Product hero", wide: true },
      { label: "Plugin UI" },
      { label: "Brand mark" },
    ],
  },
  {
    slug: "plinth",
    title: "Plinth",
    meta: "2024",
    year: "2024",
    desc: "Design system and documentation hub for an enterprise analytics platform.",
    overview:
      "A modular component library uniting six dashboards under one cohesive token system.",
    body: [
      "Reduced interface inconsistencies across teams with accessible primitives and live playground docs.",
    ],
    gallery: [
      { label: "Token system", wide: true },
      { label: "Components" },
      { label: "Dark mode" },
    ],
  },
];
