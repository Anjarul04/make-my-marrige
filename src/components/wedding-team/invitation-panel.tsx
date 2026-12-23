"use client";

import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  LogOut,
  MailCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { InvitationPreview } from "@/modules/wedding-invitations/wedding-invitation.service";
import type { ReactNode } from "react";

export function InvitationPanel({
  token,
  invitation,
  user,
}: {
  token: string;
  invitation: InvitationPreview | null;
  user: { email: string; activeWeddingId: string | null } | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(decision: "accept" | "decline") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/v1/wedding-invitations/${token}/${decision}`,
        { method: "POST", credentials: "same-origin" },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "We couldn’t update this invitation.");
        return;
      }
      if (decision === "accept") {
        router.replace("/dashboard");
      } else {
        router.refresh();
      }
    } catch {
      setError("We couldn’t reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function switchAccount() {
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError("We couldn’t sign you out. Please try again.");
        return;
      }
      router.replace(`/login?invite=${token}`);
      router.refresh();
    } catch {
      setError("We couldn’t reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!invitation) {
    return (
      <InvitationResult
        icon={<CircleAlert />}
        title="Invitation link not found"
        text="This invitation link may be incorrect. Ask the wedding owner to send a new invitation."
      />
    );
  }

  if (invitation.status !== "pending") {
    const messages = {
      accepted: [
        "You’ve Joined the Workspace",
        "This invitation has already been accepted.",
      ],
      declined: [
        "Invitation Declined",
        "The wedding owner can send a new invitation if plans change.",
      ],
      expired: [
        "This Invitation Has Expired",
        "Ask the wedding owner to send a fresh invitation.",
      ],
      revoked: [
        "Invitation No Longer Active",
        "The wedding owner cancelled this invitation.",
      ],
      pending: ["Invitation", "Review your wedding invitation."],
    } as const;
    const [title, text] = messages[invitation.status];
    return (
      <InvitationResult
        icon={invitation.status === "accepted" ? <CheckCircle2 /> : <Clock3 />}
        title={title}
        text={text}
        action={
          <Link
            className="wedding-editorial-submit"
            href={user?.activeWeddingId ? "/dashboard" : "/"}
          >
            Continue <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
    );
  }

  const isSignedIn = Boolean(user);
  const emailMatches = user?.email === invitation.email;

  return (
    <section className="wedding-invitation-card">
      <span className="wedding-invitation-icon">
        <MailCheck size={23} aria-hidden="true" />
      </span>
      <span className="wedding-editorial-eyebrow">
        WEDDING WORKSPACE INVITATION
      </span>
      <h1>
        {isSignedIn
          ? "Accept Wedding Invitation"
          : "You’re Invited to Manage a Wedding"}
      </h1>
      <p className="wedding-invitation-lead">
        {invitation.inviterName} invited you to help manage their wedding
        workspace as a Wedding Manager.
      </p>

      <dl className="wedding-invitation-details">
        <div>
          <dt>Wedding Workspace</dt>
          <dd>{invitation.weddingTitle}</dd>
        </div>
        <div>
          <dt>Invited By</dt>
          <dd>{invitation.inviterName}</dd>
        </div>
        <div>
          <dt>Invitation Sent To</dt>
          <dd>{invitation.email}</dd>
        </div>
        {invitation.weddingDate ? (
          <div>
            <dt>Wedding Date</dt>
            <dd>
              {invitation.weddingDate}
              {invitation.weddingLocation
                ? ` · ${invitation.weddingLocation}`
                : ""}
            </dd>
          </div>
        ) : null}
        <div>
          <dt>Assigned Role</dt>
          <dd>Wedding Manager</dd>
        </div>
      </dl>

      {!isSignedIn ? (
        <div className="wedding-invitation-actions">
          <p>
            Create an account or sign in with{" "}
            <strong>{invitation.email}</strong> to accept this invitation.
          </p>
          <Link
            className="wedding-editorial-submit"
            href={`/signup?invite=${token}`}
          >
            Create Account <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            className="wedding-invitation-secondary"
            href={`/login?invite=${token}`}
          >
            Already have an account? Sign In
          </Link>
        </div>
      ) : !emailMatches ? (
        <div className="wedding-invitation-notice" role="alert">
          <strong>Signed in with a different email</strong>
          <span>
            This invitation was sent to {invitation.email}; you’re signed in as{" "}
            {user?.email}.
          </span>
          <button
            className="wedding-editorial-submit"
            type="button"
            disabled={busy}
            onClick={switchAccount}
          >
            <LogOut size={16} aria-hidden="true" /> Switch Account
          </button>
        </div>
      ) : (
        <div className="wedding-invitation-actions">
          <p>
            <UsersRound size={16} aria-hidden="true" /> You’ll join this
            existing wedding workspace directly. No new wedding setup is needed.
          </p>
          {error ? (
            <p className="wedding-editorial-notice" role="alert">
              {error}
            </p>
          ) : null}
          <div className="wedding-invitation-decision-row">
            <button
              className="wedding-invitation-decline"
              type="button"
              disabled={busy}
              onClick={() => decide("decline")}
            >
              Decline
            </button>
            <button
              className="wedding-editorial-submit"
              type="button"
              disabled={busy}
              onClick={() => decide("accept")}
            >
              {busy ? "Please wait…" : "Accept Invitation"}{" "}
              <CheckCircle2 size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function InvitationResult({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <section className="wedding-invitation-card" role="status">
      <span className="wedding-invitation-icon">{icon}</span>
      <h1>{title}</h1>
      <p className="wedding-invitation-lead">{text}</p>
      {action}
    </section>
  );
}
