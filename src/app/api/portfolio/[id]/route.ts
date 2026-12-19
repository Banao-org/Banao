import { NextResponse } from "next/server";
import {
  clearPortfolioSessionCookie,
  isPortfolioAdminAuthenticated,
  setPortfolioSessionCookie,
} from "@/lib/portfolio-auth";
import {
  deletePortfolioProject,
  PortfolioStorageError,
  updatePortfolioProject,
} from "@/lib/portfolio-store";
import { validatePortfolioInput } from "@/lib/portfolio-types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isPortfolioAdminAuthenticated();
  if (!isAdmin) {
    const response = NextResponse.json(
      { error: "Session expired or authentication required." },
      { status: 401 }
    );
    clearPortfolioSessionCookie(response);
    return response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing project id." }, { status: 400 });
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
    const updated = await updatePortfolioProject(id, validated.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }
    const response = NextResponse.json({ project: updated }, { status: 200 });
    setPortfolioSessionCookie(response, request);
    return response;
  } catch (err) {
    console.error("Failed to update portfolio project:", err);
    if (err instanceof PortfolioStorageError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const code = (err as NodeJS.ErrnoException)?.code;
    return NextResponse.json(
      {
        error: code
          ? `Unable to update project (${code}).`
          : "Unable to update project.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isPortfolioAdminAuthenticated();
  if (!isAdmin) {
    const response = NextResponse.json(
      { error: "Session expired or authentication required." },
      { status: 401 }
    );
    clearPortfolioSessionCookie(response);
    return response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing project id." }, { status: 400 });
  }

  try {
    const deleted = await deletePortfolioProject(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }
    const response = NextResponse.json({ deleted: true }, { status: 200 });
    setPortfolioSessionCookie(response, request);
    return response;
  } catch (err) {
    console.error("Failed to delete portfolio project:", err);
    if (err instanceof PortfolioStorageError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const code = (err as NodeJS.ErrnoException)?.code;
    return NextResponse.json(
      {
        error: code
          ? `Unable to delete project (${code}).`
          : "Unable to delete project.",
      },
      { status: 500 }
    );
  }
}
