export interface PortfolioProject {
  id: string;
  name: string;
  url: string;
  description?: string;
  category?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioInput {
  name: string;
  url: string;
  description?: string;
  category?: string;
  tags?: string[];
}

export interface ProbeMetadata {
  title?: string;
  ogImage?: string;
  favicon?: string;
}

export interface ProbeResult {
  embeddable: boolean;
  reachable: boolean;
  statusCode?: number;
  reason?: string;
  finalUrl?: string;
  meta?: ProbeMetadata;
  checkedAt: string;
}

export const MAX_NAME_LENGTH = 80;
export const MAX_DESCRIPTION_LENGTH = 260;
export const MAX_CATEGORY_LENGTH = 40;
export const MAX_TAGS_COUNT = 6;
export const MAX_TAG_LENGTH = 28;

export function normalizeAndValidateUrl(rawUrl: string): {
  valid: boolean;
  normalized?: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a website URL." };
  }

  // Allow users to omit scheme and default to https://
  const withScheme =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return {
      valid: false,
      error: "Enter a valid URL (for example, https://my-site.vercel.app).",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      valid: false,
      error: "Only http:// and https:// website URLs are supported.",
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes(".") && parsed.hostname !== "localhost") {
    return {
      valid: false,
      error: "Enter a complete domain name (for example, https://example.vercel.app).",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: "URLs containing embedded credentials are not allowed.",
    };
  }

  return { valid: true, normalized: parsed.toString() };
}

export function validatePortfolioInput(input: unknown): {
  ok: true;
  data: PortfolioInput;
} | {
  ok: false;
  error: string;
  field?: "name" | "url" | "description" | "category" | "tags";
} {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const record = input as Record<string, unknown>;
  const rawName = typeof record.name === "string" ? record.name.trim() : "";
  if (!rawName) {
    return { ok: false, error: "Project name is required.", field: "name" };
  }
  if (rawName.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Project name must be ${MAX_NAME_LENGTH} characters or fewer.`,
      field: "name",
    };
  }

  const rawUrl = typeof record.url === "string" ? record.url : "";
  const urlCheck = normalizeAndValidateUrl(rawUrl);
  if (!urlCheck.valid || !urlCheck.normalized) {
    return {
      ok: false,
      error: urlCheck.error ?? "Invalid URL.",
      field: "url",
    };
  }

  const rawDesc =
    typeof record.description === "string" ? record.description.trim() : "";
  if (rawDesc.length > MAX_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
      field: "description",
    };
  }

  const rawCategory =
    typeof record.category === "string" ? record.category.trim() : "";
  if (rawCategory.length > MAX_CATEGORY_LENGTH) {
    return {
      ok: false,
      error: `Category must be ${MAX_CATEGORY_LENGTH} characters or fewer.`,
      field: "category",
    };
  }

  let tags: string[] = [];
  if (Array.isArray(record.tags)) {
    tags = record.tags
      .filter((t): t is string => typeof t === "string")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, MAX_TAGS_COUNT)
      .map((t) => t.slice(0, MAX_TAG_LENGTH));
  } else if (typeof record.tags === "string") {
    tags = record.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, MAX_TAGS_COUNT)
      .map((t) => t.slice(0, MAX_TAG_LENGTH));
  }

  return {
    ok: true,
    data: {
      name: rawName,
      url: urlCheck.normalized,
      description: rawDesc || undefined,
      category: rawCategory || undefined,
      tags: tags.length > 0 ? Array.from(new Set(tags)) : undefined,
    },
  };
}

export function formatDisplayHost(urlString: string): string {
  try {
    const u = new URL(urlString);
    const path = u.pathname === "/" ? "" : u.pathname.replace(/\/$/, "");
    return `${u.hostname}${path}`;
  } catch {
    return urlString;
  }
}
