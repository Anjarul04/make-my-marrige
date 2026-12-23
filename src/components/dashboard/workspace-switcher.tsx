"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type WorkspaceOption = { id: string; title: string; role: "owner" | "manager" };

export function WorkspaceSwitcher({
  activeWorkspaceId,
  workspaces,
}: {
  activeWorkspaceId: string;
  workspaces: WorkspaceOption[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (workspaces.length < 2) return null;

  async function switchWorkspace(weddingId: string) {
    if (weddingId === activeWorkspaceId) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/workspaces/active", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ weddingId }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "Could not switch wedding workspace.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className="dashboard-workspace-switcher">
      <span>Wedding workspace</span>
      <select
        aria-label="Switch wedding workspace"
        value={activeWorkspaceId}
        disabled={busy}
        onChange={(event) => switchWorkspace(event.currentTarget.value)}
      >
        {workspaces.map((workspace) => (
          <option key={workspace.id} value={workspace.id}>
            {workspace.title} ·{" "}
            {workspace.role === "owner" ? "Owner" : "Manager"}
          </option>
        ))}
      </select>
      {error ? <small role="alert">{error}</small> : null}
    </label>
  );
}
