import { NextResponse } from "next/server";
import { isPortfolioAdminAuthenticated } from "@/lib/portfolio-auth";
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
    return NextResponse.json(
      { error: "Authentication required to edit projects." },
      { status: 401 }
    );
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
    return NextResponse.json({ project: updated }, { status: 200 });
  } catch (err) {
    console.error("Failed to update portfolio project:", err);
    if (err instanceof PortfolioStorageError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Unable to update project." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isPortfolioAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json(
      { error: "Authentication required to delete projects." },
      { status: 401 }
    );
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
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (err) {
    console.error("Failed to delete portfolio project:", err);
    if (err instanceof PortfolioStorageError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Unable to delete project." },
      { status: 500 }
    );
  }
}
