"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Edit3,
  MapPin,
  Send,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { GuestSummary } from "@/modules/guests/guest.service";

const categoryLabels = {
  family: "Family",
  friends: "Friends",
  relatives: "Relatives",
  vip: "VIP",
  other: "Others",
} as const;

export function GuestDetailsPanel({
  initialGuest,
}: {
  initialGuest: GuestSummary;
}) {
  const [guest, setGuest] = useState(initialGuest);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function updateRsvp(
    assignmentId: string,
    rsvpStatus: "pending" | "attending" | "not_attending" | "maybe",
  ) {
    const assignment = guest.events.find(
      (event) => event.assignmentId === assignmentId,
    );
    if (!assignment) return;
    setBusyId(assignmentId);
    setNotice("");
    try {
      const response = await fetch(`/api/v1/guest-events/${assignmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          rsvpStatus,
          plusOnesAttending:
            rsvpStatus === "attending"
              ? Math.min(
                  assignment.plusOnesAttending,
                  assignment.plusOnesAllowed,
                )
              : 0,
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setNotice(result?.message ?? "Could not update this RSVP.");
        return;
      }
      setGuest((current) => ({
        ...current,
        events: current.events.map((event) =>
          event.assignmentId === assignmentId
            ? { ...event, rsvpStatus }
            : event,
        ),
      }));
    } catch {
      setNotice("Could not reach the server. Try again.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <div className="guest-detail-toolbar">
        <Link href="/guests">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Guest List
        </Link>
        <div>
          <Link
            className="guest-detail-send"
            href={`/guests/invitations?guests=${guest.id}`}
          >
            <Send size={15} aria-hidden="true" /> Send Invitation
          </Link>
          <Link className="guest-detail-edit" href={`/guests?edit=${guest.id}`}>
            <Edit3 size={15} aria-hidden="true" /> Edit Guest
          </Link>
        </div>
      </div>
      <section className="guest-detail-hero">
        <span className="guest-detail-avatar">
          {guest.name.trim().charAt(0).toUpperCase()}
        </span>
        <div>
          <span className="wedding-events-eyebrow">Guest profile</span>
          <h2>{guest.name}</h2>
          <p>
            {guest.relationship || categoryLabels[guest.category]}
            {guest.householdName ? ` · ${guest.householdName}` : ""}
          </p>
        </div>
        <span className={`guest-category-pill ${guest.category}`}>
          {categoryLabels[guest.category]}
        </span>
      </section>
      {notice ? (
        <p className="wedding-events-notice" role="alert">
          {notice}
        </p>
      ) : null}
      <div className="guest-detail-grid">
        <section className="guest-detail-card">
          <header>
            <h3>Guest Information</h3>
            <UsersRound size={18} aria-hidden="true" />
          </header>
          <dl className="guest-detail-fields">
            <div>
              <dt>Phone Number</dt>
              <dd>{guest.phone || "Not provided"}</dd>
            </div>
            <div>
              <dt>Email Address</dt>
              <dd>{guest.email || "Not provided"}</dd>
            </div>
            <div>
              <dt>Guest Category</dt>
              <dd>{categoryLabels[guest.category]}</dd>
            </div>
            <div>
              <dt>Wedding Side</dt>
              <dd>{guest.side.replaceAll("_", " ")}</dd>
            </div>
            <div>
              <dt>Household</dt>
              <dd>{guest.householdName || "Not grouped"}</dd>
            </div>
            <div>
              <dt>Number of Guests</dt>
              <dd>{guest.guestCount}</dd>
            </div>
            <div>
              <dt>Food Preference</dt>
              <dd>{guest.foodPreference.replaceAll("_", " ")}</dd>
            </div>
          </dl>
          {guest.notes ? (
            <div className="guest-detail-notes">
              <strong>Notes</strong>
              <p>{guest.notes}</p>
            </div>
          ) : null}
        </section>
        <section className="guest-detail-card guest-detail-events">
          <header>
            <div>
              <h3>Invited Events</h3>
              <p>
                Manage this guest&apos;s invitation and RSVP for each
                celebration.
              </p>
            </div>
            <CalendarDays size={18} aria-hidden="true" />
          </header>
          {guest.events.length ? (
            <div className="guest-detail-event-list">
              {guest.events.map((event) => (
                <article key={event.assignmentId}>
                  <span className="guest-detail-event-icon">
                    <CalendarDays size={16} />
                  </span>
                  <div>
                    <strong>{event.eventName}</strong>
                    <small>RSVP: {event.rsvpStatus.replaceAll("_", " ")}</small>
                    {event.plusOnesAllowed ? (
                      <small>
                        {event.plusOnesAllowed} additional guest
                        {event.plusOnesAllowed === 1 ? "" : "s"} allowed
                      </small>
                    ) : null}
                  </div>
                  <select
                    aria-label={`RSVP for ${event.eventName}`}
                    value={event.rsvpStatus}
                    disabled={busyId === event.assignmentId}
                    onChange={(change) =>
                      void updateRsvp(
                        event.assignmentId,
                        change.currentTarget.value as
                          "pending" | "attending" | "not_attending" | "maybe",
                      )
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="attending">Attending</option>
                    <option value="maybe">Maybe</option>
                    <option value="not_attending">Declined</option>
                  </select>
                </article>
              ))}
            </div>
          ) : (
            <div className="guest-empty-state guest-detail-empty">
              <span>
                <CalendarDays size={20} />
              </span>
              <h3>No events selected</h3>
              <p>Edit this guest to assign wedding events.</p>
              <Link href={`/guests?edit=${guest.id}`}>Edit guest events</Link>
            </div>
          )}
        </section>
      </div>
      <section className="guest-detail-note-bar">
        <CheckCircle2 size={18} aria-hidden="true" />
        <span>Guest details are private to your wedding workspace.</span>
        <MapPin size={17} aria-hidden="true" />
        <span>RSVPs are tracked separately for each event.</span>
      </section>
    </>
  );
}
