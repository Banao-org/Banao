import { NextResponse } from "next/server";
import { isPortfolioAdminAuthenticated } from "@/lib/portfolio-auth";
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
    return NextResponse.json(
      { error: "Authentication required to add projects." },
      { status: 401 }
    );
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
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("Failed to create portfolio project:", err);
    if (err instanceof PortfolioStorageError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Unable to save project." },
      { status: 500 }
    );
  }
}
