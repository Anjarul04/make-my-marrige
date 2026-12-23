"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CircleAlert, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  createWeddingInvitationSchema,
  type CreateWeddingInvitationInput,
} from "@/modules/wedding-invitations/wedding-invitation.schemas";

export function InviteManagerForm() {
  const [notice, setNotice] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const form = useForm<CreateWeddingInvitationInput>({
    resolver: zodResolver(createWeddingInvitationSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  async function onSubmit(values: CreateWeddingInvitationInput) {
    setNotice("");
    try {
      const response = await fetch("/api/v1/wedding-invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: {
          invitation?: { inviteUrl?: string };
        };
      } | null;
      if (!response.ok || !result?.success) {
        setNotice(
          result?.message ??
            "We couldn’t send the invitation. Please try again.",
        );
        return;
      }
      setSentTo(values.email);
      setInviteUrl(result.data?.invitation?.inviteUrl ?? "");
    } catch {
      setNotice(
        "We couldn’t reach the server. Check your connection and try again.",
      );
    }
  }

  if (sentTo) {
    return (
      <section
        className="wedding-team-success"
        role="status"
        aria-live="polite"
      >
        <span className="wedding-team-success-icon">✓</span>
        <span className="wedding-editorial-eyebrow">
          {inviteUrl ? "INVITATION LINK READY" : "INVITATION SENT"}
        </span>
        <h2>{inviteUrl ? "Share the invite link" : "Invite sent"}</h2>
        <p>
          {inviteUrl
            ? `Email delivery is not configured locally. Share this link with ${sentTo}; they must use that email to accept.`
            : `We sent a Wedding Manager invitation to ${sentTo}.`}
        </p>
        {inviteUrl ? (
          <div className="wedding-team-link-share">
            <label htmlFor="wedding-invite-url">Private invitation link</label>
            <input id="wedding-invite-url" readOnly value={inviteUrl} />
            <button
              className="wedding-editorial-submit"
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(inviteUrl);
                  setCopied(true);
                } catch {
                  setNotice("Copy failed. Select and copy the link above.");
                }
              }}
            >
              {copied ? "Copied" : "Copy invitation link"}
            </button>
            {notice ? <small role="status">{notice}</small> : null}
          </div>
        ) : null}
        <Link className="wedding-editorial-submit" href="/wedding/team">
          Return to Wedding Team <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <form
      className="wedding-editorial-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="wedding-editorial-field">
        <label htmlFor="invite-email">
          Invitee&apos;s email <b aria-hidden="true">*</b>
        </label>
        <input
          id="invite-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="family.member@example.com"
          aria-invalid={Boolean(form.formState.errors.email)}
          aria-describedby={
            form.formState.errors.email
              ? "invite-email-error"
              : "invite-email-help"
          }
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p
            className="wedding-editorial-error"
            id="invite-email-error"
            role="alert"
          >
            <CircleAlert size={15} aria-hidden="true" />
            {form.formState.errors.email.message}
          </p>
        ) : (
          <small className="wedding-team-field-help" id="invite-email-help">
            They must sign in or create an account using this email address.
          </small>
        )}
      </div>
      <div className="wedding-team-role-card">
        <strong>Wedding Manager</strong>
        <span>
          Help manage this wedding workspace with the same planning access as
          the owner.
        </span>
      </div>
      {notice ? (
        <p className="wedding-editorial-notice" role="alert">
          {notice}
        </p>
      ) : null}
      <div className="wedding-team-form-actions">
        <Link className="wedding-edit-cancel" href="/wedding/team">
          <ArrowLeft size={16} aria-hidden="true" /> Cancel
        </Link>
        <button
          className="wedding-editorial-submit"
          type="submit"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <>
              <LoaderCircle
                className="auth-spinner"
                size={17}
                aria-hidden="true"
              />{" "}
              Sending…
            </>
          ) : (
            <>
              Send Invitation <ArrowRight size={17} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
