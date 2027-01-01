// All site copy lives here, so the team can edit text without touching components.
//
// PLACEHOLDERS: anything wrapped in [[double brackets]] is a fact TechTilde
// hasn't supplied yet (numbers, client names, prices, policies). It is left off
// the page until filled in. Search this file for "[[" to find every one.

import type { ShapeName } from "@/components/tilly/shapes";

export const brand = {
  name: "TechTilde",
  email: "contact@techtilde.com",
  github: "https://github.com/TechTilde",
  whatsapp: "[[WhatsApp number]]",
  location: "[[City, country]]",
};

export const nav = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Headline, one-line intro and search description for each page.
export const pages = {
  home: {
    title: "TechTilde | Websites, web apps and custom software",
    description: "TechTilde is a software studio building websites, web applications, custom software and UI/UX design for businesses, in English and Arabic.",
  },
  work: {
    crumb: "Work",
    title: "Work that speaks for itself.",
    intro: "Recent projects, built end to end. Try the demos.",
    description: "Recent TechTilde projects: business websites with an admin panel, and QR menus for cafés and restaurants.",
  },
  services: {
    crumb: "Services",
    title: "Digital solutions, built with intention.",
    intro: "We turn your ideas and business needs into carefully designed, reliable digital products.",
    description: "Website development, web applications, custom software, UI/UX design, and maintenance and support.",
  },
  about: {
    crumb: "About",
    title: "Small team. Serious about craft.",
    intro: "TechTilde started with a shared passion for technology and building things that matter. We believe great software comes from thoughtful engineering, clear communication and genuine collaboration.",
    description: "Meet the developers behind TechTilde, how we work and what we value.",
  },
  contact: {
    crumb: "Contact",
    title: "Let's make something happen.",
    intro: "Tell us what you're building. A developer, not a salesperson, will reply.",
    description: "Tell TechTilde about your project, or answer four quick questions to find the right service.",
  },
  notFound: {
    title: "Lost?",
    intro: "That page isn't here. Tilly looked everywhere.",
    button: "Go home",
  },
};

// The strip near the bottom of most pages.
export const talk = {
  title: "Have something in mind?",
  body: "Tell us what you're building. A developer will reply.",
  button: "Let's talk",
};

export const hero = {
  eyebrow: "Software studio",
  title: ["Good ideas deserve", "great engineering."],
  rotating: ["websites", "web apps", "custom software", "admin panels", "digital products"],
  lead:
    "We're TechTilde, a small team of developers building thoughtful websites, powerful applications and digital solutions that help businesses move forward.",
  primary: { label: "Start a project", href: "/contact#matcher" },
  secondary: { label: "See our work", href: "/work" },
  points: [
    "Work directly with the developers",
    "Websites you can update yourself",
    "English and Arabic, right-to-left ready",
  ],
};

// Technologies the team and its projects actually use (from the current site).
export const stack = [
  "Next.js", "React", "React Native", "TypeScript", "Tailwind CSS",
  "ASP.NET Core", "Laravel", "PostgreSQL", "MySQL", "Firebase",
];

export const problems = {
  title: "Sound familiar?",
  lead: "Most of our projects start with one of these.",
  items: [
    {
      pain: "Our website is outdated, and every small change needs a developer.",
      fix: "A modern site with an admin panel, so your team edits text, images and sections in minutes.",
      service: "web",
    },
    {
      pain: "Orders and requests arrive by phone, chat and paper.",
      fix: "A web app that collects them in one place, like a QR menu that sends orders straight to you.",
      service: "apps",
    },
    {
      pain: "Spreadsheets are doing a job that a system should do.",
      fix: "Custom software shaped around how your business already works.",
      service: "custom",
    },
    {
      pain: "Our product works, but people find it confusing.",
      fix: "UI/UX design that makes the next step obvious on every screen.",
      service: "design",
    },
    {
      pain: "Nobody looks after the software after launch.",
      fix: "Ongoing maintenance, fixes and improvements from the people who know the code.",
      service: "support",
    },
  ],
};

export type Service = {
  id: string;
  name: string;
  short: string;
  summary: string;
  includes: string[];
  idealFor: string;
  timeline: string;
  project?: string; // id of a related case study
  slug: string; // its address: /services/<slug>
  shape: ShapeName; // what Tilly turns into on its page
};

// "includes" lists are a first draft for the team to confirm.
export const services: Service[] = [
  {
    id: "web",
    slug: "website-development",
    shape: "website",
    name: "Website Development",
    short: "Websites",
    summary: "Modern, responsive websites designed for performance, usability and growth.",
    includes: [
      "Design that works on phone, tablet and desktop",
      "An admin panel to edit content and reorder sections",
      "Fast loading and search-friendly structure",
      "English, Arabic or both, with right-to-left layout",
    ],
    idealFor: "Businesses that need a site to present their services and win enquiries.",
    timeline: "[[typical website timeline]]",
    project: "portfolio-sites",
  },
  {
    id: "apps",
    slug: "web-applications",
    shape: "webapp",
    name: "Web Applications",
    short: "Web apps",
    summary: "Custom applications that simplify processes and solve real problems.",
    includes: [
      "Customer-facing or staff tools that run in the browser",
      "Accounts, carts, dashboards and workflows",
      "Integrations such as WhatsApp ordering",
      "A back office so your staff update data themselves",
    ],
    idealFor: "Teams replacing manual steps with a tool their customers or staff use daily.",
    timeline: "[[typical web app timeline]]",
    project: "qr-menus",
  },
  {
    id: "custom",
    slug: "custom-software",
    shape: "software",
    name: "Custom Software",
    short: "Custom software",
    summary: "Software solutions tailored to specific business requirements.",
    includes: [
      "Requirements worked out with you before any code",
      "Back ends, APIs and databases built to last",
      "Web and mobile front ends (React, React Native)",
      "Secure code review as part of the build",
    ],
    idealFor: "Businesses whose way of working doesn't fit off-the-shelf software.",
    timeline: "[[typical custom software timeline]]",
  },
  {
    id: "design",
    slug: "ui-ux-design",
    shape: "design",
    name: "UI/UX Design",
    short: "UI/UX design",
    summary: "Clear, intuitive digital experiences with thoughtful design.",
    includes: [
      "User flows and wireframes",
      "Visual design for every screen size",
      "Clickable prototypes to test before building",
      "Design handed over ready for development",
    ],
    idealFor: "New products, or existing ones that people find hard to use.",
    timeline: "[[typical design timeline]]",
  },
  {
    id: "support",
    slug: "maintenance",
    shape: "support",
    name: "Maintenance & Support",
    short: "Maintenance",
    summary: "Ongoing improvements, maintenance and technical assistance.",
    includes: [
      "Updates, bug fixes and security patches",
      "Small improvements and new features",
      "Monitoring that the product stays up",
      "A direct line to the developers",
    ],
    idealFor: "Products already live that need someone to keep them healthy.",
    timeline: "Ongoing, monthly",
  },
];

export type Project = {
  id: string;
  kind: "Website" | "Web app";
  label: string;
  name: string;
  summary: string;
  challenge: string;
  solution: string;
  features: string[];
  stack: string[];
  results: string;
  client: string;
  link?: string;
  slug: string; // its address: /work/<slug>
  shape: ShapeName;
};

export const projects: Project[] = [
  {
    id: "portfolio-sites",
    slug: "portfolio-websites",
    shape: "website",
    kind: "Website",
    label: "Website & admin panel",
    name: "Portfolio Websites",
    summary:
      "Business portfolio websites that clients update themselves: edit content, reorder sections and switch themes from a simple admin panel, with no developer needed.",
    challenge: "Business owners wanted to keep their site current without waiting on a developer for every change.",
    solution: "A Next.js site backed by an ASP.NET Core API and an admin panel where each section can be shown, hidden, edited and reordered.",
    features: ["Section visibility toggles", "Drag to reorder", "Theme switching", "Content editing"],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "ASP.NET Core", "MySQL"],
    results: "[[result, e.g. time saved or number of sites running]]",
    client: "[[client name or 'Several clients']]",
  },
  {
    id: "qr-menus",
    slug: "qr-menus",
    shape: "mobile",
    kind: "Web app",
    label: "Web app",
    name: "QR Menus for Cafés & Restaurants",
    summary:
      "Guests scan a QR code at the table, browse the menu in English or Arabic, build a cart and send the order on WhatsApp. Staff update items, prices and availability themselves.",
    challenge: "Cafés needed a menu that's easy to change and a simple way to take table orders.",
    solution: "A React and Firebase web app with a bilingual, right-to-left aware menu, a cart, and orders sent on WhatsApp.",
    features: ["English and Arabic (RTL)", "Categories and offers", "Cart with totals", "Order on WhatsApp"],
    stack: ["React", "Tailwind CSS", "Firebase", "JavaScript"],
    results: "[[result, e.g. venues using it or orders handled]]",
    client: "[[café or restaurant names]]",
  },
];

export const processSteps = [
  {
    name: "Discover",
    text: "Understand the idea, goals and requirements.",
    get: "A clear scope and a quote",
  },
  {
    name: "Plan & Design",
    text: "Define the solution and shape the experience.",
    get: "Designs you can click through",
  },
  {
    name: "Build",
    text: "Develop the product using thoughtful engineering practices.",
    get: "Regular demos of working software",
  },
  {
    name: "Launch & Improve",
    text: "Deliver, refine and support the solution.",
    get: "A live product, and support after launch",
  },
];

export const values = [
  {
    name: "Thoughtful Engineering",
    text: "We think before we build: clear requirements, clean code, and decisions we can explain.",
  },
  {
    name: "Direct Collaboration",
    text: "You work directly with the developers who build your product, with no account managers or middle layers.",
  },
  {
    name: "Built to Last",
    text: "Maintainable code and ongoing support, so your product keeps working well after launch.",
  },
];

export const team = [
  {
    name: "Sami Farhat",
    role: "Full-stack developer",
    text: "Builds web and mobile apps end to end.",
    skills: ["React", "React Native", "ASP.NET Core", "PostgreSQL"],
    link: "https://sami-farhat.vercel.app/",
  },
  {
    name: "Ali Alhasan",
    role: "Full-stack developer",
    text: "Builds web and mobile apps.",
    skills: ["Laravel", "React", "React Native", "PostgreSQL"],
    link: "https://ali-alhsn.vercel.app/",
  },
  {
    name: "Mohammad Steitieh",
    role: "Security & AI engineer",
    text: "Vulnerability research, secure code review and custom developer tools.",
    skills: ["Security", "Code review", "AI", "Dev tools"],
    link: "https://md-mx.netlify.app/",
  },
];

export const stats = [
  { value: "[[00]]", label: "Projects delivered" },
  { value: "[[00]]", label: "Years building software" },
  { value: "[[00]]", label: "Industries served" },
  { value: "[[00]]", label: "Countries" },
];

export const testimonials = [
  { quote: "[[A short quote from a real client]]", name: "[[Client name]]", role: "[[Role, company]]" },
  { quote: "[[A second real client quote]]", name: "[[Client name]]", role: "[[Role, company]]" },
  { quote: "[[A third real client quote]]", name: "[[Client name]]", role: "[[Role, company]]" },
];

export const engagement = [
  {
    name: "Fixed-scope project",
    text: "A website or app with an agreed scope, timeline and price.",
    price: "[[from $0]]",
    fit: "New websites and first versions of a product",
  },
  {
    name: "Ongoing development",
    text: "A set amount of development time each month for a growing product.",
    price: "[[$0 / month]]",
    fit: "Products that keep adding features",
  },
  {
    name: "Maintenance plan",
    text: "Updates, fixes and monitoring for software that's already live.",
    price: "[[$0 / month]]",
    fit: "Live sites and apps, ours or someone else's",
  },
];

// `topics` picks which pages show a question: a service id, "work", "services" or "about".
export const faq = [
  {
    q: "How much does a project cost?",
    topics: ["services", "web", "apps", "custom", "design"],
    a: "It depends on what you need. After a short call we send a quote for the scope we agreed. [[Add a starting price or typical range, and say whether quotes are fixed or hourly.]]",
  },
  {
    q: "How long does it take?",
    topics: ["services", "work", "web", "apps", "custom"],
    a: "[[Typical timelines, e.g. a business website in X weeks, a web app in Y weeks.]] We share the timeline with the quote, before any work starts.",
  },
  {
    q: "Can we update the website ourselves?",
    topics: ["work", "web", "apps"],
    a: "Yes. We can build an admin panel where your team edits text and images, shows or hides sections and reorders them, with no developer needed.",
  },
  {
    q: "Do you build in Arabic?",
    topics: ["work", "web", "design"],
    a: "Yes. We build in English, Arabic or both, including right-to-left layouts, like our bilingual QR menus.",
  },
  {
    q: "Who will we talk to during the project?",
    topics: ["about", "services", "custom", "design"],
    a: "The developers building your product. There are no account managers or middle layers.",
  },
  {
    q: "What happens after launch?",
    topics: ["about", "support", "apps"],
    a: "We stay on to fix, update and improve the product through our maintenance and support service. [[Add support terms, e.g. included months after launch.]]",
  },
  {
    q: "Is our product secure?",
    topics: ["support", "custom", "apps"],
    a: "Security is part of the build, not an afterthought. Our team includes a security engineer who reviews code for vulnerabilities.",
  },
  {
    q: "Who owns the code and designs?",
    topics: ["about", "custom"],
    a: "[[State your ownership policy, e.g. the client owns the code and designs once the project is paid.]]",
  },
];

// Start-time choices on the contact form.
export const startTimes = ["As soon as possible", "1 to 3 months", "Just exploring"];

export const projectTypes = [
  "Website",
  "Web application",
  "Mobile app",
  "Custom software",
  "UI/UX design",
  "Maintenance & support",
  "Not sure yet",
];

// Project matcher: each answer nudges the score of one or more services.
export const matcher = {
  steps: [
    {
      q: "What do you need?",
      options: [
        { label: "A site that presents my business", scores: { web: 3 } },
        { label: "A tool my customers or staff use", scores: { apps: 3 } },
        { label: "Software built around how we work", scores: { custom: 3 } },
        { label: "A better design for something existing", scores: { design: 3 } },
        { label: "Help with something already live", scores: { support: 3 } },
      ],
    },
    {
      q: "Who keeps the content up to date?",
      options: [
        { label: "Our team, without a developer", scores: { web: 1, apps: 1 }, line: "An admin panel, so your team updates it without a developer." },
        { label: "It's mostly data, not pages", scores: { apps: 1, custom: 1 }, line: "Screens for entering and finding your data, with a database behind them." },
        { label: "We'd like you to handle it", scores: { support: 1 }, line: "We keep it updated for you through maintenance." },
      ],
    },
    {
      q: "Which languages?",
      options: [
        { label: "English", scores: {}, line: "Built in English." },
        { label: "Arabic", scores: {}, line: "Built in Arabic, with a right-to-left layout." },
        { label: "Both, with right-to-left", scores: {}, line: "English and Arabic, with right-to-left layout." },
      ],
    },
    {
      q: "When would you like to start?",
      options: [
        { label: "As soon as possible", scores: {}, line: "Ready to start: tell us your deadline.", timeline: "As soon as possible" },
        { label: "In the next 1 to 3 months", scores: {}, line: "Planned for the next 1 to 3 months.", timeline: "1 to 3 months" },
        { label: "Just exploring", scores: {}, line: "No rush: ask us anything first.", timeline: "Just exploring" },
      ],
    },
  ],
  serviceToType: {
    web: "Website",
    apps: "Web application",
    custom: "Custom software",
    design: "UI/UX design",
    support: "Maintenance & support",
  } as Record<string, string>,
};

// Intro shown before the main page (src/components/intro/): three screens with
// Tilly, our mascot, who turns into whatever is being talked about.
export const onboarding = {
  label: "Introduction to TechTilde",
  mascot: "Tilly, a lime gecko shaped like a tilde",
  back: "Back",
  skip: "Skip",
  next: "Next",
  done: "Explore TechTilde",
  hello: {
    title: "Hi, I'm Tilly.",
    body: "TechTilde is a small team of developers. We build websites, web apps and custom software, and you talk to the people writing the code.",
  },
  build: { title: "What are you building?", hint: "Pick one to see it. The contact form will be ready for it." },
  bugs: {
    title: "We catch bugs, then stick around.",
    body: "We review the code for security before it ships, and keep improving it after launch.",
  },
  // What Tilly can turn into: the choice on screen two, the project type it selects
  // in the contact form, and the line shown under her.
  forms: [
    { shape: "website", choice: "A website", type: "Website", caption: "Websites you can update yourself" },
    { shape: "webapp", choice: "A web app", type: "Web application", caption: "Web apps for orders, accounts and dashboards" },
    { shape: "mobile", choice: "A mobile app", type: "Mobile app", caption: "Mobile apps built with React Native" },
    { shape: "software", choice: "Custom software", type: "Custom software", caption: "Software shaped around how you work" },
    { shape: "design", choice: "A better design", type: "UI/UX design", caption: "Designs you can click before we build" },
    { shape: "support", choice: "Help with a live product", type: "Maintenance & support", caption: "Security review, fixes and updates" },
  ] satisfies { shape: ShapeName; choice: string; type: string; caption: string }[],
  // shown once on the first screen
  tour: ["website", "mobile", "webapp"] satisfies ShapeName[],
};
