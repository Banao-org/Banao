import crypto from "node:crypto";
import { cookies } from "next/headers";

export const PORTFOLIO_SESSION_COOKIE = "banao_portfolio_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getPasscode(): string {
  return process.env.PORTFOLIO_ADMIN_PASSCODE || "banao2026";
}

function getSigningSecret(): string {
  return (
    process.env.PORTFOLIO_SESSION_SECRET ||
    crypto
      .createHash("sha256")
      .update(`banao-portfolio-secret:${getPasscode()}`)
      .digest("hex")
  );
}

export function verifyPasscode(candidate: string): boolean {
  const expected = Buffer.from(getPasscode(), "utf8");
  const actual = Buffer.from(candidate, "utf8");
  if (expected.length !== actual.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, actual);
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payloadB64 = Buffer.from(JSON.stringify({ exp, nonce }), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;

  const expectedSig = signPayload(payloadB64);
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const actualBuf = Buffer.from(sig, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  if (!crypto.timingSafeEqual(expectedBuf, actualBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { exp?: number };
    return (
      typeof parsed.exp === "number" &&
      parsed.exp > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export async function isPortfolioAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PORTFOLIO_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}
