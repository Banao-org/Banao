import { NextResponse } from "next/server";
import {
  clearPortfolioSessionCookie,
  isPortfolioAdminAuthenticated,
  setPortfolioSessionCookie,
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

  const response = NextResponse.json({ authenticated: true }, { status: 200 });
  setPortfolioSessionCookie(response, request);
  return response;
}

export async function PATCH(request: Request) {
  const authenticated = await isPortfolioAdminAuthenticated();
  if (!authenticated) {
    const response = NextResponse.json(
      { authenticated: false, error: "Session expired due to inactivity." },
      { status: 401 }
    );
    clearPortfolioSessionCookie(response);
    return response;
  }

  const response = NextResponse.json({ authenticated: true }, { status: 200 });
  setPortfolioSessionCookie(response, request);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { authenticated: false },
    { status: 200 }
  );
  clearPortfolioSessionCookie(response);
  return response;
}
