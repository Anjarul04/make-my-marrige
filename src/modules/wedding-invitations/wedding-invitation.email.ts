import "server-only";

import nodemailer from "nodemailer";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

export async function sendWeddingManagerInvitationEmail(input: {
  email: string;
  inviterName: string;
  weddingTitle: string;
  inviteUrl: string;
  expiresAt: Date;
  idempotencyKey: string;
}): Promise<boolean> {
  const hasGmailUser = Boolean(serverEnv.GMAIL_SMTP_USER);
  const hasGmailPassword = Boolean(serverEnv.GMAIL_SMTP_APP_PASSWORD);
  if (hasGmailUser !== hasGmailPassword) {
    throw new AppError(
      "Gmail email setup is incomplete. Set both GMAIL_SMTP_USER and GMAIL_SMTP_APP_PASSWORD in the server environment.",
      "GMAIL_SMTP_NOT_CONFIGURED",
      503,
    );
  }

  if (hasGmailUser && hasGmailPassword) {
    const gmailAppPassword = (serverEnv.GMAIL_SMTP_APP_PASSWORD ?? "").replace(
      /\s/g,
      "",
    );
    if (!/^[A-Za-z0-9]{16}$/.test(gmailAppPassword)) {
      throw new AppError(
        "GMAIL_SMTP_APP_PASSWORD must be the 16-character Google App Password. Remove spaces and do not use your regular Gmail password.",
        "GMAIL_APP_PASSWORD_INVALID",
        503,
      );
    }
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: serverEnv.GMAIL_SMTP_USER,
          pass: gmailAppPassword,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      });
      const expires = input.expiresAt.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      });
      const inviterName = escapeHtml(input.inviterName);
      const weddingTitle = escapeHtml(input.weddingTitle);
      const inviteUrl = escapeHtml(input.inviteUrl);
      await transporter.sendMail({
        from: `Make My Marriage <${serverEnv.GMAIL_SMTP_USER}>`,
        to: input.email,
        subject: `${input.inviterName} invited you to manage a wedding`,
        text: `${input.inviterName} invited you to help manage ${input.weddingTitle} as a Wedding Manager. Create an account or sign in with ${input.email} to review and accept: ${input.inviteUrl}\n\nThis invitation expires on ${expires}.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#292a2c"><p style="color:#735a37;letter-spacing:.08em">MAKE MY MARRIAGE · WEDDING WORKSPACE</p><h1 style="font-family:Georgia,serif;color:#542638">You’re invited to manage a wedding</h1><p>${inviterName} invited you to help manage <strong>${weddingTitle}</strong> as a Wedding Manager.</p><p>Create an account or sign in with <strong>${escapeHtml(input.email)}</strong> to review and accept this invitation.</p><p style="margin:28px 0"><a href="${inviteUrl}" style="background:#542638;color:white;padding:13px 20px;border-radius:6px;text-decoration:none">Review Invitation</a></p><p>This invitation expires on ${expires}. If you weren’t expecting it, you can ignore this email.</p></div>`,
        headers: { "X-Entity-Ref-ID": input.idempotencyKey },
      });
      return true;
    } catch {
      throw new AppError(
        "Gmail could not send the invitation. Check the Gmail address and app password, then try again.",
        "GMAIL_SEND_FAILED",
        502,
      );
    }
  }

  if (!serverEnv.RESEND_API_KEY || !serverEnv.RESEND_FROM_EMAIL) {
    if (serverEnv.NODE_ENV === "development") return false;
    throw new AppError(
      "Email invitations are not configured. Set Gmail SMTP credentials or configure Resend with a verified sender domain.",
      "EMAIL_NOT_CONFIGURED",
      503,
    );
  }
  if (
    serverEnv.NODE_ENV === "development" &&
    serverEnv.RESEND_FROM_EMAIL.toLowerCase().includes("@resend.dev")
  ) {
    return false;
  }

  const inviterName = escapeHtml(input.inviterName);
  const weddingTitle = escapeHtml(input.weddingTitle);
  const inviteUrl = escapeHtml(input.inviteUrl);
  const expires = input.expiresAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serverEnv.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": input.idempotencyKey,
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: serverEnv.RESEND_FROM_EMAIL,
        to: [input.email],
        subject: `${input.inviterName} invited you to manage a wedding`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#292a2c"><p style="color:#735a37;letter-spacing:.08em">MAKE MY MARRIAGE · WEDDING WORKSPACE</p><h1 style="font-family:Georgia,serif;color:#542638">You’re invited to manage a wedding</h1><p>${inviterName} invited you to help manage <strong>${weddingTitle}</strong> as a Wedding Manager.</p><p>Create an account or sign in with <strong>${escapeHtml(input.email)}</strong> to review and accept this invitation.</p><p style="margin:28px 0"><a href="${inviteUrl}" style="background:#542638;color:white;padding:13px 20px;border-radius:6px;text-decoration:none">Review Invitation</a></p><p>This invitation expires on ${expires}. If you weren’t expecting it, you can ignore this email.</p></div>`,
        text: `${input.inviterName} invited you to help manage ${input.weddingTitle} as a Wedding Manager. Create an account or sign in with ${input.email} to review and accept: ${input.inviteUrl}\n\nThis invitation expires on ${expires}.`,
      }),
    });
  } catch {
    throw new AppError(
      "The app could not reach Resend. Check the server connection and try again.",
      "EMAIL_PROVIDER_UNAVAILABLE",
      502,
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new AppError(
        "Resend rejected the API key. Check RESEND_API_KEY in .env.local and restart the app.",
        "EMAIL_API_KEY_REJECTED",
        503,
      );
    }
    if (response.status === 403 || response.status === 422) {
      if (serverEnv.RESEND_FROM_EMAIL?.toLowerCase().includes("@resend.dev")) {
        throw new AppError(
          "The Resend test sender can only email the address on your Resend account. To invite someone else, verify a domain in Resend and use a sender address on that domain.",
          "EMAIL_TEST_SENDER_LIMITED",
          503,
        );
      }
      throw new AppError(
        "Resend rejected the sender address. Verify its domain in Resend and set RESEND_FROM_EMAIL to an address on that domain.",
        "EMAIL_SENDER_REJECTED",
        503,
      );
    }
    if (response.status === 429) {
      throw new AppError(
        "Resend is temporarily rate limiting email delivery. Please try again shortly.",
        "EMAIL_PROVIDER_RATE_LIMITED",
        503,
      );
    }
    throw new AppError(
      "We couldn’t send the invitation email. Check your Resend sender setup and try again.",
      "EMAIL_SEND_FAILED",
      502,
    );
  }

  return true;
}
