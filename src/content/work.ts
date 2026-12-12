export interface WorkProject {
  id: string;
  name: string;
  tag: "Concept" | "Practice" | "Client";
  problem: string;
  built: string;
  // TODO: Drop 8-12s 720p MP4/WebM recordings into /public/work/
  videoSrc?: string;
  stack: string[];
  demoUrl?: string;
  githubUrl?: string;
}

export const WORK_PROJECTS: WorkProject[] = [
  {
    id: "work-1",
    name: "Distributor Order Portal",
    tag: "Concept",
    problem: "Distributors were taking 200+ daily orders over phone calls and WhatsApp.",
    built: "Self-serve B2B ordering portal with live stock and instant invoice PDFs.",
    stack: ["Next.js", "PostgreSQL", "Node.js"],
    demoUrl: "#contact",
  },
  {
    id: "work-2",
    name: "AI Support & Order Bot",
    tag: "Practice",
    problem: "Support teams spent 4 hours a day answering repetitive order-status queries.",
    built: "WhatsApp AI agent connected to order DB for instant tracking & updates.",
    stack: ["Python", "LangChain", "n8n"],
    demoUrl: "#contact",
  },
  {
    id: "work-3",
    name: "Operations & Sales Dashboard",
    tag: "Concept",
    problem: "Leadership had to merge 6 spreadsheets every Monday to see branch revenue.",
    built: "Live operational dashboard with automated daily sync and alerts.",
    stack: ["PostgreSQL", "Python", "Metabase"],
    demoUrl: "#contact",
  },
];
