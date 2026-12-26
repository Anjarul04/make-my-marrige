"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";

export function TaskDetailActions({
  id,
  status,
}: {
  id: string;
  status: "todo" | "in_progress" | "completed" | "cancelled";
}) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function completeTask() {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/v1/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status: "completed" }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success)
        throw new Error(result?.message ?? "Could not update this task.");
      router.refresh();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Could not update this task.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteTask() {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/v1/tasks/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success)
        throw new Error(result?.message ?? "Could not delete this task.");
      router.push("/tasks");
      router.refresh();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Could not delete this task.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wedding-task-detail-actions">
      {notice ? (
        <p className="wedding-task-notice error" role="alert">
          {notice}
        </p>
      ) : null}
      {status !== "completed" && status !== "cancelled" ? (
        <button
          className="wedding-events-add"
          type="button"
          onClick={() => void completeTask()}
          disabled={busy}
        >
          <Check size={16} aria-hidden="true" /> Mark as Completed
        </button>
      ) : null}
      <Link className="wedding-event-cancel" href={`/tasks?edit=${id}`}>
        <Pencil size={15} aria-hidden="true" /> Edit Task
      </Link>
      <button
        className="wedding-task-detail-delete"
        type="button"
        onClick={() => setDeleteOpen(true)}
      >
        <Trash2 size={15} aria-hidden="true" /> Delete Task
      </button>
      {deleteOpen ? (
        <div className="wedding-event-dialog-backdrop" role="presentation">
          <section
            className="wedding-event-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="task-detail-delete-title"
          >
            <span className="wedding-event-delete-icon">
              <Trash2 size={20} />
            </span>
            <h2 id="task-detail-delete-title">Delete Task</h2>
            <p>Are you sure you want to delete this task?</p>
            <footer>
              <button
                type="button"
                className="wedding-event-cancel"
                onClick={() => setDeleteOpen(false)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="wedding-event-delete-confirm"
                onClick={() => void deleteTask()}
                disabled={busy}
              >
                {busy ? "Deleting…" : "Delete"}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </div>
  );
}
