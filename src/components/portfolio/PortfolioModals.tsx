"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Plus, Save, Trash2, X } from "lucide-react";
import {
  MAX_CATEGORY_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  normalizeAndValidateUrl,
  type PortfolioInput,
  type PortfolioProject,
} from "@/lib/portfolio-types";

/**
 * Fallback light-dismiss helper for browsers without native `closedby="any"` support.
 */
function useDialogLifecycle(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  open: boolean,
  onClose: () => void
) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [dialogRef, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onCloseRef.current();
    };

    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss for Safari / browsers lacking HTMLDialogElement.prototype.closedBy
    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [dialogRef]);
}

/* -------------------------------------------------------------------------- */
/* 1. Manage Mode Passcode Dialog                                             */
/* -------------------------------------------------------------------------- */

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

function AuthDialogContent({
  onClose,
  onAuthenticated,
}: {
  onClose: () => void;
  onAuthenticated: () => void;
}) {
  const titleId = useId();
  const errorId = useId();
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError("Please enter the manage passcode.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/portfolio/auth", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };

      if (!res.ok || !data.authenticated) {
        setError(data.error || "Incorrect passcode.");
        setSubmitting(false);
        return;
      }

      onAuthenticated();
      onClose();
    } catch {
      setError(
        "Cannot reach the server. Make sure the Next.js server is running, then try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#1A2C30] bg-[#D0E86E]">
            <Lock className="h-4 w-4 text-[#1A2C30]" />
          </div>
          <div>
            <h1 id={titleId} className="font-display text-xl font-extrabold">
              Unlock Manage Mode
            </h1>
            <p className="font-mono text-[11px] text-[#1A2C30]/70">
              Add, edit, or remove live portfolio projects
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close passcode dialog"
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1A2C30] bg-[#F5F0EA] text-[#1A2C30] hover:bg-[#D0E86E] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="portfolio-passcode"
            className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A2C30]"
          >
            Passcode
          </label>
          <div className="relative flex items-center">
            <input
              id="portfolio-passcode"
              name="passcode"
              type={showPasscode ? "text" : "password"}
              required
              autoFocus
              autoComplete="current-password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? "true" : "false"}
              aria-describedby={error ? errorId : undefined}
              placeholder="Enter admin passcode"
              className="min-h-[48px] w-full rounded-xl border-2 border-[#1A2C30] bg-[#FAF6F0] pl-3.5 pr-12 py-2.5 text-base text-[#1A2C30] placeholder:text-[#1A2C30]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B5185F]"
            />
            <button
              type="button"
              aria-pressed={showPasscode}
              aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
              onClick={() => setShowPasscode((prev) => !prev)}
              className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-lg text-[#1A2C30]/70 hover:bg-[#D0E86E]/60 hover:text-[#1A2C30] cursor-pointer"
            >
              {showPasscode ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {error && (
            <p
              id={errorId}
              role="status"
              className="font-mono text-xs font-bold text-[#B5185F]"
            >
              Error: {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-full border-2 border-[#1A2C30] bg-[#F5F0EA] px-5 py-2 font-display text-xs font-bold uppercase text-[#1A2C30] hover:bg-[#FAF6F0] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#1A2C30] bg-[#B5185F] px-5 py-2 font-display text-xs font-bold uppercase text-[#FEFFE0] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Unlock
          </button>
        </div>
      </form>
    </>
  );
}

export function PortfolioAuthDialog({
  open,
  onClose,
  onAuthenticated,
}: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  useDialogLifecycle(dialogRef, open, onClose);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-label="Unlock Manage Mode"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] p-6 sm:p-7 text-[#1A2C30] shadow-[8px_8px_0px_#35C1C2] backdrop:bg-[#1A2C30]/70 backdrop:backdrop-blur-[2px]"
    >
      {open && (
        <AuthDialogContent
          onClose={onClose}
          onAuthenticated={onAuthenticated}
        />
      )}
    </dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Add / Edit Project Dialog                                               */
/* -------------------------------------------------------------------------- */

interface ProjectFormDialogProps {
  open: boolean;
  editingProject: PortfolioProject | null;
  onClose: () => void;
  onSaved: (project: PortfolioProject, isEdit: boolean) => void;
  onSessionExpired?: () => void;
}

function ProjectFormBody({
  editingProject,
  onClose,
  onSaved,
  onSessionExpired,
}: {
  editingProject: PortfolioProject | null;
  onClose: () => void;
  onSaved: (project: PortfolioProject, isEdit: boolean) => void;
  onSessionExpired?: () => void;
}) {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();
  const nameErrorId = useId();
  const urlHintId = useId();
  const urlErrorId = useId();
  const formErrorId = useId();

  const [name, setName] = useState(editingProject?.name || "");
  const [url, setUrl] = useState(editingProject?.url || "");
  const [description, setDescription] = useState(
    editingProject?.description || ""
  );
  const [category, setCategory] = useState(editingProject?.category || "");
  const [tagsText, setTagsText] = useState(
    editingProject?.tags?.join(", ") || ""
  );

  const [nameError, setNameError] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateNameOnBlur = () => {
    if (!name.trim()) {
      setNameError("Project name is required.");
      return false;
    }
    if (name.trim().length > MAX_NAME_LENGTH) {
      setNameError(`Max ${MAX_NAME_LENGTH} characters.`);
      return false;
    }
    setNameError(null);
    return true;
  };

  const validateUrlOnBlur = () => {
    const res = normalizeAndValidateUrl(url);
    if (!res.valid) {
      setUrlError(res.error || "Please enter a valid URL.");
      return false;
    }
    setUrlError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameOk = validateNameOnBlur();
    const urlOk = validateUrlOnBlur();

    if (!nameOk) {
      nameInputRef.current?.focus();
      return;
    }
    if (!urlOk) {
      urlInputRef.current?.focus();
      return;
    }

    const urlCheck = normalizeAndValidateUrl(url);
    const payload: PortfolioInput = {
      name: name.trim(),
      url: urlCheck.normalized!,
      description: description.trim() || undefined,
      category: category.trim() || undefined,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    setSubmitting(true);
    try {
      const isEdit = Boolean(editingProject);
      const endpoint = isEdit
        ? `/api/portfolio/${editingProject!.id}`
        : "/api/portfolio";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        project?: PortfolioProject;
        error?: string;
        field?: string;
      };

      if (!res.ok || !data.project) {
        if (res.status === 401) {
          onSessionExpired?.();
          onClose();
          return;
        }
        if (data.field === "name") {
          setNameError(data.error || "Invalid project name.");
          nameInputRef.current?.focus();
        } else if (data.field === "url") {
          setUrlError(data.error || "Invalid URL.");
          urlInputRef.current?.focus();
        } else {
          setFormError(data.error || "Unable to save project.");
        }
        setSubmitting(false);
        return;
      }

      onSaved(data.project, isEdit);
      onClose();
    } catch {
      setFormError("Network error while saving project. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-[#1A2C30] bg-[#D0E86E] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider">
            {editingProject ? "Edit Project" : "New Live Preview"}
          </span>
          <h1 id={titleId} className="mt-2 font-display text-2xl font-extrabold">
            {editingProject ? "Update Portfolio Project" : "Add Live Website"}
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project form"
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1A2C30] bg-[#F5F0EA] text-[#1A2C30] hover:bg-[#D0E86E] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="project-name"
            className="font-mono text-xs font-bold uppercase tracking-wider"
          >
            Project Name <span aria-hidden="true">*</span>
          </label>
          <input
            ref={nameInputRef}
            id="project-name"
            name="name"
            type="text"
            required
            autoFocus
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError(null);
            }}
            onBlur={validateNameOnBlur}
            aria-invalid={nameError ? "true" : "false"}
            aria-describedby={nameError ? nameErrorId : undefined}
            placeholder="e.g. Acme Customer Portal"
            className="min-h-[48px] w-full rounded-xl border-2 border-[#1A2C30] bg-[#FAF6F0] px-3.5 py-2.5 text-base text-[#1A2C30] placeholder:text-[#1A2C30]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35C1C2]"
          />
          {nameError && (
            <p
              id={nameErrorId}
              className="font-mono text-xs font-bold text-[#B5185F]"
            >
              Error: {nameError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="project-url"
            className="font-mono text-xs font-bold uppercase tracking-wider"
          >
            Deployed Website URL <span aria-hidden="true">*</span>
          </label>
          <span
            id={urlHintId}
            className="font-mono text-[11px] text-[#1A2C30]/65"
          >
            Include https:// (for example, https://my-app.vercel.app)
          </span>
          <input
            ref={urlInputRef}
            id="project-url"
            name="url"
            type="url"
            inputMode="url"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (urlError) setUrlError(null);
            }}
            onBlur={validateUrlOnBlur}
            aria-invalid={urlError ? "true" : "false"}
            aria-describedby={
              urlError ? `${urlHintId} ${urlErrorId}` : urlHintId
            }
            placeholder="https://my-project.vercel.app"
            className="min-h-[48px] w-full rounded-xl border-2 border-[#1A2C30] bg-[#FAF6F0] px-3.5 py-2.5 font-mono text-sm text-[#1A2C30] placeholder:text-[#1A2C30]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35C1C2]"
          />
          {urlError && (
            <p
              id={urlErrorId}
              className="font-mono text-xs font-bold text-[#B5185F]"
            >
              Error: {urlError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="project-description"
            className="font-mono text-xs font-bold uppercase tracking-wider"
          >
            Short Description{" "}
            <span className="font-normal lowercase text-[#1A2C30]/60">
              (optional)
            </span>
          </label>
          <textarea
            id="project-description"
            name="description"
            rows={2}
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What problem does this project solve?"
            className="w-full rounded-xl border-2 border-[#1A2C30] bg-[#FAF6F0] px-3.5 py-2.5 text-base text-[#1A2C30] placeholder:text-[#1A2C30]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35C1C2]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="project-category"
              className="font-mono text-xs font-bold uppercase tracking-wider"
            >
              Category{" "}
              <span className="font-normal lowercase text-[#1A2C30]/60">
                (optional)
              </span>
            </label>
            <input
              id="project-category"
              name="category"
              type="text"
              maxLength={MAX_CATEGORY_LENGTH}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. SaaS, AI, Web App"
              className="min-h-[48px] w-full rounded-xl border-2 border-[#1A2C30] bg-[#FAF6F0] px-3.5 py-2 text-base text-[#1A2C30] placeholder:text-[#1A2C30]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35C1C2]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="project-tags"
              className="font-mono text-xs font-bold uppercase tracking-wider"
            >
              Tags{" "}
              <span className="font-normal lowercase text-[#1A2C30]/60">
                (comma-separated)
              </span>
            </label>
            <input
              id="project-tags"
              name="tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Next.js, Vercel, AI"
              className="min-h-[48px] w-full rounded-xl border-2 border-[#1A2C30] bg-[#FAF6F0] px-3.5 py-2 text-base text-[#1A2C30] placeholder:text-[#1A2C30]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35C1C2]"
            />
          </div>
        </div>

        {formError && (
          <p
            id={formErrorId}
            role="status"
            className="rounded-xl border-2 border-[#B5185F] bg-[#F5F0EA] px-3.5 py-2 font-mono text-xs font-bold text-[#B5185F]"
          >
            Error: {formError}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-full border-2 border-[#1A2C30] bg-[#F5F0EA] px-5 py-2 font-display text-xs font-bold uppercase text-[#1A2C30] hover:bg-[#FAF6F0] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#1A2C30] bg-[#B5185F] px-5 py-2 font-display text-xs font-bold uppercase text-[#FEFFE0] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : editingProject ? (
              <Save className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editingProject ? "Save Changes" : "Add Live Preview"}
          </button>
        </div>
      </form>
    </>
  );
}

export function PortfolioFormDialog({
  open,
  editingProject,
  onClose,
  onSaved,
  onSessionExpired,
}: ProjectFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  useDialogLifecycle(dialogRef, open, onClose);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-label={
        editingProject ? "Update Portfolio Project" : "Add Live Website"
      }
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] p-6 sm:p-7 text-[#1A2C30] shadow-[10px_10px_0px_#B5185F] backdrop:bg-[#1A2C30]/70 backdrop:backdrop-blur-[2px]"
    >
      {open && (
        <ProjectFormBody
          key={editingProject?.id ?? "new"}
          editingProject={editingProject}
          onClose={onClose}
          onSaved={onSaved}
          onSessionExpired={onSessionExpired}
        />
      )}
    </dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Delete Confirmation Dialog                                              */
/* -------------------------------------------------------------------------- */

interface DeleteDialogProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onDeleted: (projectId: string) => void;
  onSessionExpired?: () => void;
}

function DeleteDialogBody({
  project,
  onClose,
  onDeleted,
  onSessionExpired,
}: {
  project: PortfolioProject;
  onClose: () => void;
  onDeleted: (projectId: string) => void;
  onSessionExpired?: () => void;
}) {
  const titleId = useId();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/portfolio/${project.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        if (res.status === 401) {
          onSessionExpired?.();
          onClose();
          return;
        }
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(data.error || "Unable to delete project.");
        setDeleting(false);
        return;
      }
      onDeleted(project.id);
      onClose();
    } catch {
      setError("Network error while deleting project.");
      setDeleting(false);
    }
  };

  return (
    <>
      <h1 id={titleId} className="font-display text-xl font-extrabold">
        Remove &ldquo;{project.name}&rdquo;?
      </h1>
      <p className="mt-2 text-sm text-[#1A2C30]/80">
        This will permanently remove the project from the live portfolio
        gallery.
      </p>

      {error && (
        <p
          role="status"
          className="mt-3 font-mono text-xs font-bold text-[#B5185F]"
        >
          Error: {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="min-h-[44px] rounded-full border-2 border-[#1A2C30] bg-[#F5F0EA] px-5 py-2 font-display text-xs font-bold uppercase text-[#1A2C30] hover:bg-[#FAF6F0] cursor-pointer"
        >
          Keep Project
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleConfirmDelete}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#1A2C30] bg-[#B5185F] px-5 py-2 font-display text-xs font-bold uppercase text-[#FEFFE0] shadow-[3px_3px_0px_#1A2C30] disabled:opacity-60 cursor-pointer"
        >
          {deleting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
          Delete
        </button>
      </div>
    </>
  );
}

export function PortfolioDeleteDialog({
  project,
  onClose,
  onDeleted,
  onSessionExpired,
}: DeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const open = Boolean(project);
  useDialogLifecycle(dialogRef, open, onClose);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-label="Confirm project deletion"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] p-6 text-[#1A2C30] shadow-[8px_8px_0px_#B5185F] backdrop:bg-[#1A2C30]/70 backdrop:backdrop-blur-[2px]"
    >
      {project && (
        <DeleteDialogBody
          key={project.id}
          project={project}
          onClose={onClose}
          onDeleted={onDeleted}
          onSessionExpired={onSessionExpired}
        />
      )}
    </dialog>
  );
}
