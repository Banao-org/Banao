import { NextResponse } from "next/server";
import {
  createSessionToken,
  isPortfolioAdminAuthenticated,
  PORTFOLIO_SESSION_COOKIE,
  verifyPasscode,
} from "@/lib/portfolio-auth";

export async function GET() {
  const authenticated = await isPortfolioAdminAuthenticated();
  return NextResponse.json({ authenticated }, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const passcode =
    body &&
    typeof body === "object" &&
    typeof (body as { passcode?: unknown }).passcode === "string"
      ? (body as { passcode: string }).passcode.trim()
      : "";

  if (!passcode) {
    return NextResponse.json(
      { error: "Please enter the manage passcode." },
      { status: 400 }
    );
  }

  if (!verifyPasscode(passcode)) {
    return NextResponse.json(
      { error: "Incorrect passcode. Please try again." },
      { status: 401 }
    );
  }

  const token = createSessionToken();
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  const response = NextResponse.json({ authenticated: true }, { status: 200 });
  response.cookies.set(PORTFOLIO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { authenticated: false },
    { status: 200 }
  );
  response.cookies.delete(PORTFOLIO_SESSION_COOKIE);
  return response;
}
