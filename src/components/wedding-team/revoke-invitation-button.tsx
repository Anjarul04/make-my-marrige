"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RevokeInvitationButton({
  invitationId,
}: {
  invitationId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function revoke() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/v1/wedding-invitations/${invitationId}`,
        {
          method: "DELETE",
          credentials: "same-origin",
        },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "Could not revoke this invitation.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="wedding-team-revoke-wrap">
      <button
        className="wedding-team-text-button"
        type="button"
        disabled={busy}
        onClick={revoke}
      >
        {busy ? "Revoking…" : "Revoke"}
      </button>
      {error ? <small role="alert">{error}</small> : null}
    </span>
  );
}
