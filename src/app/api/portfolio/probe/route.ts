import { NextResponse } from "next/server";
import dns from "node:dns/promises";
import net from "node:net";
import {
  normalizeAndValidateUrl,
  type ProbeMetadata,
  type ProbeResult,
} from "@/lib/portfolio-types";

const MAX_HTML_HEAD_BYTES = 65536; // 64 KB cap for fast <head> metadata scan

function isPrivateIpAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (normalized === "::1" || normalized === "::") return true;
    if (
      normalized.startsWith("fe80:") ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd")
    ) {
      return true;
    }
    if (normalized.startsWith("::ffff:")) {
      return isPrivateIpAddress(normalized.slice(7));
    }
    return false;
  }

  return true;
}

async function isPublicTarget(parsedUrl: URL): Promise<boolean> {
  const host = parsedUrl.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return false;
  }

  if (net.isIP(host)) {
    return !isPrivateIpAddress(host);
  }

  try {
    const records = await dns.lookup(host, { all: true });
    if (records.length === 0) return false;
    return records.every((rec) => !isPrivateIpAddress(rec.address));
  } catch {
    return false;
  }
}

function evaluateFramingHeaders(
  headers: Headers,
  targetOrigin: string,
  viewerOrigin: string | null
): { embeddable: boolean; reason?: string } {
  const sameOrigin = Boolean(viewerOrigin && viewerOrigin === targetOrigin);

  const cspRaw = headers.get("content-security-policy");
  if (cspRaw) {
    const policies = cspRaw.split(",");
    for (const policy of policies) {
      const directives = policy.split(";").map((d) => d.trim());
      for (const directive of directives) {
        if (!directive) continue;
        const parts = directive.split(/\s+/);
        const name = parts[0]?.toLowerCase();
        if (name !== "frame-ancestors") continue;

        const sources = parts.slice(1).map((s) => s.toLowerCase());
        if (sources.includes("'none'")) {
          return {
            embeddable: false,
            reason:
              "This website sets Content-Security-Policy: frame-ancestors 'none', which prohibits iframe embedding.",
          };
        }

        const allowsAll = sources.includes("*");
        const allowsScheme =
          sources.includes("https:") &&
          Boolean(viewerOrigin?.startsWith("https://"));
        const allowsSelf = sources.includes("'self'") && sameOrigin;
        const allowsViewer =
          Boolean(viewerOrigin) &&
          sources.some((src) => src === viewerOrigin?.toLowerCase());

        if (!allowsAll && !allowsScheme && !allowsSelf && !allowsViewer) {
          return {
            embeddable: false,
            reason:
              "This website restricts iframe embedding via Content-Security-Policy (frame-ancestors).",
          };
        }
      }
    }
  }

  const xfoRaw = headers.get("x-frame-options");
  if (xfoRaw) {
    const xfo = xfoRaw.trim().toUpperCase();
    if (xfo.includes("DENY")) {
      return {
        embeddable: false,
        reason:
          "This website sends X-Frame-Options: DENY and cannot be embedded inside an iframe.",
      };
    }
    if (xfo.includes("SAMEORIGIN") && !sameOrigin) {
      return {
        embeddable: false,
        reason:
          "This website sends X-Frame-Options: SAMEORIGIN and prohibits cross-origin embedding.",
      };
    }
    if (xfo.startsWith("ALLOW-FROM")) {
      const allowedTarget = xfo
        .replace(/^ALLOW-FROM\s+/i, "")
        .trim()
        .toLowerCase();
      if (!viewerOrigin || allowedTarget !== viewerOrigin.toLowerCase()) {
        return {
          embeddable: false,
          reason: "This website restricts framing via X-Frame-Options.",
        };
      }
    }
  }

  return { embeddable: true };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex =
    /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(tag)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = decodeHtmlEntities(val);
  }
  return attrs;
}

function resolveHttpAssetUrl(
  rawAsset: string | undefined,
  baseUrl: string
): string | undefined {
  if (!rawAsset) return undefined;
  try {
    const resolved = new URL(rawAsset, baseUrl);
    if (resolved.protocol !== "https:" && resolved.protocol !== "http:") {
      return undefined;
    }
    return resolved.toString();
  } catch {
    return undefined;
  }
}

function extractHeadMetadata(html: string, finalUrl: string): ProbeMetadata {
  const headEndIdx = html.search(/<\/head>/i);
  const head = headEndIdx !== -1 ? html.slice(0, headEndIdx) : html;

  let ogTitle: string | undefined;
  let twitterTitle: string | undefined;
  let docTitle: string | undefined;
  let ogImage: string | undefined;
  let twitterImage: string | undefined;
  let iconHref: string | undefined;

  const titleMatch = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch?.[1]) {
    docTitle = decodeHtmlEntities(titleMatch[1]).slice(0, 140);
  }

  const metaTags = head.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const attrs = parseAttributes(tag);
    const key = (attrs.property || attrs.name || "").toLowerCase();
    const content = attrs.content;
    if (!key || !content) continue;

    if (key === "og:title" && !ogTitle) ogTitle = content.slice(0, 140);
    if (key === "twitter:title" && !twitterTitle) {
      twitterTitle = content.slice(0, 140);
    }
    if ((key === "og:image" || key === "og:image:secure_url") && !ogImage) {
      ogImage = resolveHttpAssetUrl(content, finalUrl);
    }
    if (
      (key === "twitter:image" || key === "twitter:image:src") &&
      !twitterImage
    ) {
      twitterImage = resolveHttpAssetUrl(content, finalUrl);
    }
  }

  const linkTags = head.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of linkTags) {
    const attrs = parseAttributes(tag);
    const rel = (attrs.rel || "").toLowerCase().split(/\s+/);
    if (
      (rel.includes("icon") || rel.includes("apple-touch-icon")) &&
      attrs.href
    ) {
      const candidate = resolveHttpAssetUrl(attrs.href, finalUrl);
      if (candidate) {
        iconHref = candidate;
        if (rel.includes("icon")) break;
      }
    }
  }

  const origin = new URL(finalUrl).origin;
  return {
    title: ogTitle || twitterTitle || docTitle,
    ogImage: ogImage || twitterImage,
    favicon: iconHref || `${origin}/favicon.ico`,
  };
}

async function readHeadSnippet(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("text/html") || !response.body) {
    await response.body?.cancel().catch(() => undefined);
    return "";
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = "";
  let totalBytes = 0;

  try {
    while (totalBytes < MAX_HTML_HEAD_BYTES) {
      const { value, done } = await reader.read();
      if (done || !value) break;
      totalBytes += value.byteLength;
      html += decoder.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) break;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  return html;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") || "";
  const urlCheck = normalizeAndValidateUrl(rawUrl);

  if (!urlCheck.valid || !urlCheck.normalized) {
    return NextResponse.json(
      { error: urlCheck.error || "Invalid URL." },
      { status: 400 }
    );
  }

  const targetUrl = new URL(urlCheck.normalized);
  const allowed = await isPublicTarget(targetUrl);
  if (!allowed) {
    const result: ProbeResult = {
      embeddable: false,
      reachable: false,
      reason: "Private or local network addresses cannot be probed.",
      checkedAt: new Date().toISOString(),
    };
    return NextResponse.json(result, { status: 200 });
  }

  const hostHeader = request.headers.get("host");
  const protoHeader = request.headers.get("x-forwarded-proto") || "http";
  const viewerOrigin =
    request.headers.get("origin") ||
    (hostHeader ? `${protoHeader}://${hostHeader}` : null);

  try {
    const response = await fetch(targetUrl.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(6500),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; BanaoPortfolioProbe/1.0; +https://banao.co)",
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
    });

    const finalUrl = response.url || targetUrl.toString();
    const finalOrigin = new URL(finalUrl).origin;
    const framing = evaluateFramingHeaders(
      response.headers,
      finalOrigin,
      viewerOrigin
    );

    const reachable = response.status < 500;
    const htmlHead = reachable ? await readHeadSnippet(response) : "";
    const meta = htmlHead
      ? extractHeadMetadata(htmlHead, finalUrl)
      : { favicon: `${finalOrigin}/favicon.ico` };

    const result: ProbeResult = {
      embeddable: framing.embeddable && reachable,
      reachable,
      statusCode: response.status,
      reason: !reachable
        ? `Target returned HTTP ${response.status}.`
        : framing.reason,
      finalUrl,
      meta,
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    const result: ProbeResult = {
      embeddable: false,
      reachable: false,
      reason: isTimeout
        ? "The website took too long to respond to the preview check."
        : "Unable to reach this website from the preview checker.",
      checkedAt: new Date().toISOString(),
    };
    return NextResponse.json(result, { status: 200 });
  }
}
