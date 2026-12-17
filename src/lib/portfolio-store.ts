import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { PortfolioInput, PortfolioProject } from "./portfolio-types";

function getDataFilePath(): string {
  return (
    process.env.PORTFOLIO_DATA_FILE ||
    path.join(process.cwd(), "data", "portfolio-projects.json")
  );
}

const SEED_PROJECTS: PortfolioProject[] = [
  {
    id: "proj-shadcn-ui",
    name: "shadcn/ui Design System",
    url: "https://ui.shadcn.com/",
    description:
      "Component library & interactive theme customizer built with Next.js on Vercel.",
    category: "Design System",
    tags: ["Next.js", "Tailwind", "Vercel"],
    createdAt: "2026-01-10T10:00:00.000Z",
    updatedAt: "2026-01-10T10:00:00.000Z",
  },
  {
    id: "proj-react-bits",
    name: "React Bits Motion Lab",
    url: "https://reactbits.dev/",
    description:
      "Interactive animated UI primitives, fluid backgrounds, and live component playground.",
    category: "Interactive Web",
    tags: ["React", "Motion", "Vercel"],
    createdAt: "2026-01-11T10:00:00.000Z",
    updatedAt: "2026-01-11T10:00:00.000Z",
  },
  {
    id: "proj-magic-ui",
    name: "Magic UI Showcase",
    url: "https://magicui.design/",
    description:
      "Animated landing page blocks, bento grids, and micro-interaction showcase deployed on Vercel.",
    category: "Web App",
    tags: ["Next.js", "TypeScript", "Vercel"],
    createdAt: "2026-01-12T10:00:00.000Z",
    updatedAt: "2026-01-12T10:00:00.000Z",
  },
];

// Simple in-process queue to serialize file writes safely
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function ensureStoreFile(): Promise<PortfolioProject[]> {
  const filePath = getDataFilePath();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as PortfolioProject[];
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      throw err;
    }
  }

  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(filePath), {
    recursive: true,
  });
  await atomicWriteJson(filePath, SEED_PROJECTS);
  return SEED_PROJECTS;
}

async function atomicWriteJson(
  filePath: string,
  data: PortfolioProject[]
): Promise<void> {
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(filePath), {
    recursive: true,
  });
  const tempPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  await fs.rename(tempPath, filePath);
}

export async function listPortfolioProjects(): Promise<PortfolioProject[]> {
  const projects = await ensureStoreFile();
  return [...projects];
}

export async function createPortfolioProject(
  input: PortfolioInput
): Promise<PortfolioProject> {
  return enqueueWrite(async () => {
    const projects = await ensureStoreFile();
    const now = new Date().toISOString();
    const created: PortfolioProject = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name,
      url: input.url,
      description: input.description,
      category: input.category,
      tags: input.tags,
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...projects];
    await atomicWriteJson(getDataFilePath(), next);
    return created;
  });
}

export async function updatePortfolioProject(
  id: string,
  input: PortfolioInput
): Promise<PortfolioProject | null> {
  return enqueueWrite(async () => {
    const projects = await ensureStoreFile();
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const existing = projects[index];
    const updated: PortfolioProject = {
      ...existing,
      name: input.name,
      url: input.url,
      description: input.description,
      category: input.category,
      tags: input.tags,
      updatedAt: new Date().toISOString(),
    };
    const next = [...projects];
    next[index] = updated;
    await atomicWriteJson(getDataFilePath(), next);
    return updated;
  });
}

export async function deletePortfolioProject(id: string): Promise<boolean> {
  return enqueueWrite(async () => {
    const projects = await ensureStoreFile();
    const next = projects.filter((p) => p.id !== id);
    if (next.length === projects.length) {
      return false;
    }
    await atomicWriteJson(getDataFilePath(), next);
    return true;
  });
}
