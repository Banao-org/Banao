import { NextResponse } from "next/server";
import {
  clearPortfolioSessionCookie,
  isPortfolioAdminAuthenticated,
  setPortfolioSessionCookie,
} from "@/lib/portfolio-auth";
import {
  createPortfolioProject,
  listPortfolioProjects,
  PortfolioStorageError,
} from "@/lib/portfolio-store";
import { validatePortfolioInput } from "@/lib/portfolio-types";

export async function GET() {
  try {
    const projects = await listPortfolioProjects();
    return NextResponse.json({ projects }, { status: 200 });
  } catch (err) {
    console.error("Failed to list portfolio projects:", err);
    return NextResponse.json(
      { error: "Unable to load portfolio projects." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const isAdmin = await isPortfolioAdminAuthenticated();
  if (!isAdmin) {
    const response = NextResponse.json(
      { error: "Session expired or authentication required." },
      { status: 401 }
    );
    clearPortfolioSessionCookie(response);
    return response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validated = validatePortfolioInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, field: validated.field },
      { status: 400 }
    );
  }

  try {
    const project = await createPortfolioProject(validated.data);
    const response = NextResponse.json({ project }, { status: 201 });
    setPortfolioSessionCookie(response, request);
    return response;
  } catch (err) {
    console.error("Failed to create portfolio project:", err);
    if (err instanceof PortfolioStorageError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const code = (err as NodeJS.ErrnoException)?.code;
    return NextResponse.json(
      {
        error: code
          ? `Unable to save project (${code}).`
          : "Unable to save project.",
      },
      { status: 500 }
    );
  }
}
