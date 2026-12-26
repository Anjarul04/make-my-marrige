"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import {
  createGuestInvitationsSchema,
  type CreateGuestInvitationsInput,
} from "@/modules/guest-invitations/guest-invitation.schemas";
import type { GuestSummary } from "@/modules/guests/guest.service";

type WeddingEvent = {
  id: string;
  name: string;
  eventDate: string;
  startTime?: string;
  venue?: { name?: string; city?: string };
};
type PreparedInvitation = {
  guestId: string;
  guestName: string;
  deliveryUrl: string;
  rsvpUrl: string;
  channel: "email" | "whatsapp";
};

export function GuestInvitationComposer({
  guests,
  events,
  initialGuestIds,
  coupleNames,
  weddingLocation,
}: {
  guests: GuestSummary[];
  events: WeddingEvent[];
  initialGuestIds: string[];
  coupleNames: string;
  weddingLocation: string;
}) {
  const [guestIds, setGuestIds] = useState(
    initialGuestIds.filter((id) => guests.some((guest) => guest.id === id)),
  );
  const [eventIds, setEventIds] = useState<string[]>([]);
  const [channel, setChannel] = useState<"email" | "whatsapp">("whatsapp");
  const [prepared, setPrepared] = useState<PreparedInvitation[]>([]);
  const [notice, setNotice] = useState("");
  const [preparing, setPreparing] = useState(false);
  const form = useForm<
    z.input<typeof createGuestInvitationsSchema>,
    unknown,
    CreateGuestInvitationsInput
  >({
    resolver: zodResolver(createGuestInvitationsSchema),
    defaultValues: {
      guestIds: initialGuestIds,
      eventIds: [],
      channel: "whatsapp",
      message: "",
    },
  });
  const message = useWatch({ control: form.control, name: "message" });

  async function prepareInvitations() {
    setNotice("");
    if (!guestIds.length || !eventIds.length) {
      setNotice("Select at least one guest and one wedding event.");
      return;
    }
    const parsed = createGuestInvitationsSchema.safeParse({
      guestIds,
      eventIds,
      channel,
      message: form.getValues("message"),
    });
    if (!parsed.success) {
      setNotice("Check the invitation details and try again.");
      return;
    }
    form.setValue("guestIds", guestIds);
    form.setValue("eventIds", eventIds);
    form.setValue("channel", channel);
    setPreparing(true);
    try {
      const response = await fetch("/api/v1/guest-invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { invitations?: PreparedInvitation[] };
      } | null;
      if (!response.ok || !result?.success || !result.data?.invitations) {
        setNotice(
          result?.message ?? "Could not prepare invitations. Try again.",
        );
        return;
      }
      setPrepared(result.data.invitations);
    } catch {
      setNotice(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setPreparing(false);
    }
  }

  const toggle = (
    id: string,
    selected: string[],
    setter: (value: string[]) => void,
  ) =>
    setter(
      selected.includes(id)
        ? selected.filter((value) => value !== id)
        : [...selected, id],
    );

  return (
    <>
      <div className="guest-invite-toolbar">
        <Link href="/guests">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Guest List
        </Link>
        <span>Private RSVP links expire after 30 days</span>
      </div>
      <section className="guest-invite-heading">
        <span className="wedding-events-eyebrow">Share your celebration</span>
        <h2>Send Wedding Invitations</h2>
        <p>
          Choose guests and events, then prepare a personal invitation with an
          RSVP link.
        </p>
      </section>
      {notice ? (
        <p className="wedding-events-notice" role="alert">
          <CircleAlert size={16} /> {notice}
        </p>
      ) : null}
      {prepared.length ? (
        <section className="guest-invite-success">
          <span>
            <CheckCircle2 size={20} />
          </span>
          <div>
            <h3>Invitations are ready to share</h3>
            <p>
              Open your selected email or WhatsApp app to send each invitation.
            </p>
          </div>
          <button type="button" onClick={() => setPrepared([])}>
            Prepare another
          </button>
          <div className="guest-invite-results">
            {prepared.map((invite) => (
              <article key={invite.guestId}>
                <strong>{invite.guestName}</strong>
                <a href={invite.deliveryUrl} target="_blank" rel="noreferrer">
                  Open {invite.channel === "email" ? "Email" : "WhatsApp"}
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(invite.rsvpUrl);
                    } catch {
                      setNotice(
                        "Copy the RSVP URL from your browser address bar after opening the invitation.",
                      );
                    }
                  }}
                >
                  Copy RSVP link
                </button>
              </article>
            ))}
          </div>
        </section>
      ) : null}
      <div className="guest-invite-grid">
        <section className="guest-invite-card">
          <header>
            <span className="guest-invite-step">1</span>
            <div>
              <h3>Select Guests</h3>
              <p>{guestIds.length} guests selected</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setGuestIds(
                  guestIds.length === guests.length
                    ? []
                    : guests.map((guest) => guest.id),
                )
              }
            >
              {guestIds.length === guests.length ? "Clear" : "Select All"}
            </button>
          </header>
          <div className="guest-invite-guest-options">
            {guests.length ? (
              guests.map((guest) => (
                <label key={guest.id}>
                  <input
                    type="checkbox"
                    checked={guestIds.includes(guest.id)}
                    onChange={() => toggle(guest.id, guestIds, setGuestIds)}
                  />
                  <span className="guest-invite-avatar">
                    {guest.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <strong>{guest.name}</strong>
                    <small>
                      {guest.email ||
                        guest.phone ||
                        "Add contact details to share"}
                    </small>
                  </span>
                  <small>{guest.category}</small>
                </label>
              ))
            ) : (
              <p>Add guests before sending invitations.</p>
            )}
          </div>
        </section>
        <section className="guest-invite-card">
          <header>
            <span className="guest-invite-step">2</span>
            <div>
              <h3>Select Wedding Events</h3>
              <p>Choose the celebrations they are invited to</p>
            </div>
          </header>
          <div className="guest-invite-event-options">
            {events.length ? (
              events.map((event) => (
                <label key={event.id}>
                  <input
                    type="checkbox"
                    checked={eventIds.includes(event.id)}
                    onChange={() => toggle(event.id, eventIds, setEventIds)}
                  />
                  <span>
                    <strong>{event.name}</strong>
                    <small>
                      {new Intl.DateTimeFormat("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(`${event.eventDate}T12:00:00`))}
                      {event.startTime ? ` · ${event.startTime}` : ""}
                    </small>
                  </span>
                </label>
              ))
            ) : (
              <p>Create an event before preparing an invitation.</p>
            )}
          </div>
        </section>
        <section className="guest-invite-card guest-invite-channel-card">
          <header>
            <span className="guest-invite-step">3</span>
            <div>
              <h3>Choose Invitation Channel</h3>
              <p>Send from your connected device</p>
            </div>
          </header>
          <div className="guest-invite-channel-options">
            <button
              type="button"
              className={channel === "whatsapp" ? "active" : ""}
              onClick={() => setChannel("whatsapp")}
            >
              <MessageCircle size={19} />
              <span>
                <strong>WhatsApp</strong>
                <small>Open a personal message for each guest</small>
              </span>
            </button>
            <button
              type="button"
              className={channel === "email" ? "active" : ""}
              onClick={() => setChannel("email")}
            >
              <Mail size={19} />
              <span>
                <strong>Email</strong>
                <small>Open a formatted invitation message</small>
              </span>
            </button>
          </div>
          <label className="guest-invite-message">
            Invitation message
            <textarea
              rows={5}
              value={message}
              onChange={(event) =>
                form.setValue("message", event.currentTarget.value)
              }
              placeholder={`With the blessings of our families, we joyfully invite you to celebrate the wedding of ${coupleNames}${weddingLocation ? ` in ${weddingLocation}` : ""}.`}
            />
          </label>
          <div className="guest-invite-preview">
            <span className="wedding-events-eyebrow">Invitation Preview</span>
            <small>Save the Date</small>
            <h4>{coupleNames}</h4>
            <p>
              {message ||
                `With the blessings of our families, we joyfully invite you to celebrate the wedding of ${coupleNames}${weddingLocation ? ` in ${weddingLocation}` : ""}.`}
            </p>
            <ul>
              {eventIds.map((eventId) => {
                const event = events.find((item) => item.id === eventId);
                return event ? (
                  <li key={event.id}>
                    <strong>{event.name}</strong>
                    <span>
                      {event.eventDate}
                      {event.startTime ? ` · ${event.startTime}` : ""}
                    </span>
                    <span>
                      {[event.venue?.name, event.venue?.city]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
          <button
            className="wedding-events-add guest-invite-submit"
            type="button"
            disabled={preparing}
            onClick={() => void prepareInvitations()}
          >
            <Send size={16} aria-hidden="true" />
            {preparing ? "Preparing Invitations…" : "Prepare Invitations"}
          </button>
          {!guestIds.length || !eventIds.length ? (
            <p className="guest-invite-provider-note">
              Select at least one guest and one wedding event to continue.
            </p>
          ) : null}
          <p className="guest-invite-provider-note">
            WhatsApp and email open on your device. The guest RSVP link is
            included automatically.
          </p>
        </section>
      </div>
    </>
  );
}
