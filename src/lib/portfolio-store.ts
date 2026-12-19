import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { PortfolioInput, PortfolioProject } from "./portfolio-types";

const DEFAULT_REDIS_KEY = "banao:portfolio:projects";

export class PortfolioStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PortfolioStorageError";
  }
}

function getDataFilePath(): string {
  return (
    process.env.PORTFOLIO_DATA_FILE ||
    path.join(process.cwd(), "data", "portfolio-projects.json")
  );
}

function getRedisConfig(): {
  url: string;
  token: string;
  key: string;
} | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  return {
    url: url.replace(/\/+$/, ""),
    token,
    key: process.env.PORTFOLIO_REDIS_KEY || DEFAULT_REDIS_KEY,
  };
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

async function readBundledProjectsOrSeed(): Promise<PortfolioProject[]> {
  try {
    const raw = await fs.readFile(
      /*turbopackIgnore: true*/ getDataFilePath(),
      "utf8"
    );
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as PortfolioProject[];
    }
  } catch {
    // Fall back to default seed list if no local JSON exists
  }
  return SEED_PROJECTS;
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

  await atomicWriteJson(filePath, SEED_PROJECTS);
  return SEED_PROJECTS;
}

async function atomicWriteJson(
  filePath: string,
  data: PortfolioProject[]
): Promise<void> {
  try {
    await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(filePath), {
      recursive: true,
    });
    const tempPath = `${filePath}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2) + "\n", "utf8");
    await fs.rename(tempPath, filePath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      throw new PortfolioStorageError(
        "Read-only filesystem: connect Upstash Redis (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) in Vercel Storage to save changes in production."
      );
    }
    throw err;
  }
}

async function runRedisCommand<T = unknown>(
  config: { url: string; token: string },
  command: (string | number)[]
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(config.url, {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "network error";
    throw new PortfolioStorageError(
      `Unable to reach Upstash Redis (${detail}). Check UPSTASH_REDIS_REST_URL.`
    );
  }

  const payload = (await res.json().catch(() => null)) as {
    result?: T;
    error?: string;
  } | null;

  if (!res.ok || payload?.error) {
    throw new PortfolioStorageError(
      payload?.error || `Upstash Redis request failed (${res.status}).`
    );
  }

  return payload?.result as T;
}

async function readRedisProjects(config: {
  url: string;
  token: string;
  key: string;
}): Promise<PortfolioProject[]> {
  const raw = await runRedisCommand<string | null>(config, ["GET", config.key]);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as PortfolioProject[];
      }
    } catch {
      // Re-seed if stored JSON was malformed
    }
  }

  const initial = await readBundledProjectsOrSeed();
  const setResult = await runRedisCommand<string | null>(config, [
    "SET",
    config.key,
    JSON.stringify(initial),
    "NX",
  ]);
  if (setResult === "OK") {
    return initial;
  }

  // Another concurrent request seeded first; read its value
  const retryRaw = await runRedisCommand<string | null>(config, [
    "GET",
    config.key,
  ]);
  if (typeof retryRaw === "string") {
    const parsed = JSON.parse(retryRaw);
    if (Array.isArray(parsed)) {
      return parsed as PortfolioProject[];
    }
  }
  return initial;
}

async function writeRedisProjects(
  config: { url: string; token: string; key: string },
  projects: PortfolioProject[]
): Promise<void> {
  await runRedisCommand(config, ["SET", config.key, JSON.stringify(projects)]);
}

async function readStore(): Promise<PortfolioProject[]> {
  const redis = getRedisConfig();
  if (redis) {
    return readRedisProjects(redis);
  }
  if (process.env.REDIS_URL && !process.env.UPSTASH_REDIS_REST_URL) {
    throw new PortfolioStorageError(
      "REDIS_URL is set, but REST credentials (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) are required. Add them in Vercel Environment Variables."
    );
  }
  return ensureStoreFile();
}

async function writeStore(projects: PortfolioProject[]): Promise<void> {
  const redis = getRedisConfig();
  if (redis) {
    await writeRedisProjects(redis, projects);
    return;
  }
  if (process.env.REDIS_URL && !process.env.UPSTASH_REDIS_REST_URL) {
    throw new PortfolioStorageError(
      "REDIS_URL is set, but REST credentials (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) are required. Add them in Vercel Environment Variables."
    );
  }
  await atomicWriteJson(getDataFilePath(), projects);
}

export async function listPortfolioProjects(): Promise<PortfolioProject[]> {
  const projects = await readStore();
  return [...projects];
}

export async function createPortfolioProject(
  input: PortfolioInput
): Promise<PortfolioProject> {
  return enqueueWrite(async () => {
    const projects = await readStore();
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
    await writeStore(next);
    return created;
  });
}

export async function updatePortfolioProject(
  id: string,
  input: PortfolioInput
): Promise<PortfolioProject | null> {
  return enqueueWrite(async () => {
    const projects = await readStore();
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
    await writeStore(next);
    return updated;
  });
}

export async function deletePortfolioProject(id: string): Promise<boolean> {
  return enqueueWrite(async () => {
    const projects = await readStore();
    const next = projects.filter((p) => p.id !== id);
    if (next.length === projects.length) {
      return false;
    }
    await writeStore(next);
    return true;
  });
}
