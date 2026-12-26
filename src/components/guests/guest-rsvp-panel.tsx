"use client";

import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  MapPin,
  Send,
} from "lucide-react";
import { useState } from "react";

type RsvpEvent = {
  id: string;
  name: string;
  date: string;
  startTime: string;
  venue: string;
  rsvpStatus: string;
  plusOnesAllowed: number;
  plusOnesAttending: number;
};

type Invitation = {
  status: "pending" | "responded" | "expired" | "revoked";
  guestName: string;
  weddingTitle: string;
  weddingDate: string;
  weddingLocation: string;
  events: RsvpEvent[];
};

export function GuestRsvpPanel({
  token,
  invitation,
}: {
  token: string;
  invitation: Invitation | null;
}) {
  const [responses, setResponses] = useState<
    Record<string, { rsvpStatus: string; plusOnesAttending: number }>
  >(
    Object.fromEntries(
      (invitation?.events ?? []).map((event) => [
        event.id,
        {
          rsvpStatus: event.rsvpStatus,
          plusOnesAttending: event.plusOnesAttending,
        },
      ]),
    ),
  );
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(invitation?.status === "responded");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/v1/guest-invitations/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          responses: Object.entries(responses)
            .filter(([, value]) => value.rsvpStatus !== "pending")
            .map(([eventId, value]) => ({ eventId, ...value })),
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setNotice(
          result?.message ?? "Could not save your RSVP. Please try again.",
        );
        return;
      }
      setDone(true);
    } catch {
      setNotice("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!invitation)
    return (
      <GuestRsvpResult
        title="Invitation link not found"
        text="Ask the wedding host to share a new invitation link."
      />
    );
  if (invitation.status === "expired" || invitation.status === "revoked")
    return (
      <GuestRsvpResult
        title="This invitation is no longer active"
        text="Please contact the wedding host for an updated invitation."
      />
    );
  if (done)
    return (
      <GuestRsvpResult
        title="Thank you for replying"
        text={`Your RSVP for ${invitation.weddingTitle} has been saved.`}
        success
      />
    );

  return (
    <section className="guest-rsvp-card">
      <span className="guest-rsvp-icon">
        <CalendarDays size={22} aria-hidden="true" />
      </span>
      <span className="wedding-events-eyebrow">A celebration awaits</span>
      <h1>You&apos;re invited, {invitation.guestName}</h1>
      <p className="guest-rsvp-lead">
        Please let {invitation.weddingTitle} know if you can join.
      </p>
      <div className="guest-rsvp-wedding-meta">
        <span>
          <CalendarDays size={15} />
          {new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date(`${invitation.weddingDate}T12:00:00`))}
        </span>
        {invitation.weddingLocation ? (
          <span>
            <MapPin size={15} />
            {invitation.weddingLocation}
          </span>
        ) : null}
      </div>
      {notice ? (
        <p className="wedding-events-notice" role="alert">
          <CircleAlert size={16} /> {notice}
        </p>
      ) : null}
      <div className="guest-rsvp-events">
        {invitation.events.map((event) => {
          const value = responses[event.id] ?? {
            rsvpStatus: "pending",
            plusOnesAttending: 0,
          };
          return (
            <article key={event.id}>
              <div>
                <h2>{event.name}</h2>
                <p>
                  {new Intl.DateTimeFormat("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(`${event.date}T12:00:00`))}
                  {event.startTime ? ` · ${event.startTime}` : ""}
                </p>
                {event.venue ? <small>{event.venue}</small> : null}
              </div>
              <label>
                Will you attend?
                <select
                  value={value.rsvpStatus}
                  disabled={busy}
                  onChange={(change) =>
                    setResponses((current) => ({
                      ...current,
                      [event.id]: {
                        ...value,
                        rsvpStatus: change.currentTarget.value,
                      },
                    }))
                  }
                >
                  <option value="pending">Choose a response</option>
                  <option value="attending">Joyfully accepts</option>
                  <option value="maybe">Maybe</option>
                  <option value="not_attending">Regretfully declines</option>
                </select>
              </label>
              {value.rsvpStatus === "attending" && event.plusOnesAllowed > 0 ? (
                <label>
                  Additional guests
                  <select
                    value={value.plusOnesAttending}
                    onChange={(change) =>
                      setResponses((current) => ({
                        ...current,
                        [event.id]: {
                          ...value,
                          plusOnesAttending: Number(change.currentTarget.value),
                        },
                      }))
                    }
                  >
                    {Array.from(
                      { length: event.plusOnesAllowed + 1 },
                      (_, count) => (
                        <option key={count} value={count}>
                          {count}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              ) : null}
            </article>
          );
        })}
      </div>
      <button
        className="wedding-events-add guest-rsvp-submit"
        type="button"
        disabled={
          busy ||
          !Object.values(responses).some(
            (value) => value.rsvpStatus !== "pending",
          )
        }
        onClick={() => void submit()}
      >
        <Send size={16} />
        {busy ? "Saving…" : "Send RSVP"}
      </button>
      <small className="guest-rsvp-private-note">
        Your response is shared with the wedding hosts.
      </small>
    </section>
  );
}

function GuestRsvpResult({
  title,
  text,
  success = false,
}: {
  title: string;
  text: string;
  success?: boolean;
}) {
  return (
    <section className="guest-rsvp-card guest-rsvp-result">
      <span className="guest-rsvp-icon">
        {success ? <CheckCircle2 size={22} /> : <CircleAlert size={22} />}
      </span>
      <h1>{title}</h1>
      <p className="guest-rsvp-lead">{text}</p>
    </section>
  );
}
