import { NextResponse } from "next/server";
import dns from "node:dns/promises";
import net from "node:net";
import {
  normalizeAndValidateUrl,
  type ProbeResult,
} from "@/lib/portfolio-types";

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
    if (normalized.startsWith("fe80:") || normalized.startsWith("fc") || normalized.startsWith("fd")) {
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

  // Check Content-Security-Policy frame-ancestors first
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

  // Check X-Frame-Options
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
      const allowedTarget = xfo.replace(/^ALLOW-FROM\s+/i, "").trim().toLowerCase();
      if (!viewerOrigin || allowedTarget !== viewerOrigin.toLowerCase()) {
        return {
          embeddable: false,
          reason:
            "This website restricts framing via X-Frame-Options.",
        };
      }
    }
  }

  return { embeddable: true };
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

  const doFetch = async (method: "HEAD" | "GET") => {
    const res = await fetch(targetUrl.toString(), {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(6500),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; BanaoPortfolioProbe/1.0; +https://banao.co)",
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
    });
    if (method === "GET" && res.body) {
      await res.body.cancel().catch(() => undefined);
    }
    return res;
  };

  try {
    let response = await doFetch("HEAD");
    if (response.status === 405 || response.status === 501) {
      response = await doFetch("GET");
    }

    const finalUrl = response.url || targetUrl.toString();
    const finalOrigin = new URL(finalUrl).origin;
    const framing = evaluateFramingHeaders(
      response.headers,
      finalOrigin,
      viewerOrigin
    );

    const reachable = response.status < 500;
    const result: ProbeResult = {
      embeddable: framing.embeddable && reachable,
      reachable,
      statusCode: response.status,
      reason: !reachable
        ? `Target returned HTTP ${response.status}.`
        : framing.reason,
      finalUrl,
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json(result, { status: 200 });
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
