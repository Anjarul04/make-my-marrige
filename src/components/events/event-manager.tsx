"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";

type EventStatus = "planned" | "confirmed" | "completed" | "cancelled";
type EventType =
  | "engagement"
  | "roka"
  | "haldi"
  | "mehendi"
  | "sangeet"
  | "wedding"
  | "reception"
  | "walima"
  | "custom";
type WeddingEvent = {
  id: string;
  name: string;
  eventType: EventType;
  description?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  timezone: string;
  venue?: {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  estimatedBudgetMinor?: number;
  status: EventStatus;
};

const formSchema = z
  .object({
    name: z.string().trim().min(1, "Enter an event name.").max(120),
    eventType: z.enum([
      "engagement",
      "roka",
      "haldi",
      "mehendi",
      "sangeet",
      "wedding",
      "reception",
      "walima",
      "custom",
    ]),
    status: z.enum(["planned", "confirmed", "completed", "cancelled"]),
    eventDate: z.string().min(1, "Choose an event date."),
    startTime: z.string(),
    endTime: z.string(),
    venueName: z.string().max(160),
    venueAddress: z.string().max(300),
    venueCity: z.string().max(100),
    description: z.string().max(1000),
    budgetRupees: z
      .string()
      .refine(
        (value) =>
          !value ||
          (/^\d+(\.\d{1,2})?$/.test(value) &&
            Number.isSafeInteger(Number(value) * 100)),
        "Enter a valid amount in rupees.",
      ),
  })
  .superRefine((value, context) => {
    const date = new Date(`${value.eventDate}T00:00:00Z`);
    if (
      !value.eventDate ||
      Number.isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== value.eventDate
    ) {
      context.addIssue({
        code: "custom",
        path: ["eventDate"],
        message: "Choose a real calendar date.",
      });
    }
    if (value.startTime && value.endTime && value.endTime <= value.startTime) {
      context.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "End time must be after start time.",
      });
    }
  });

type FormValues = z.infer<typeof formSchema>;
type Filter = "all" | "upcoming" | "completed" | "cancelled";

const defaults = (): FormValues => ({
  name: "",
  eventType: "custom",
  status: "planned",
  eventDate: "",
  startTime: "",
  endTime: "",
  venueName: "",
  venueAddress: "",
  venueCity: "",
  description: "",
  budgetRupees: "",
});

const typeLabels: Record<EventType, string> = {
  engagement: "Engagement",
  roka: "Roka Ceremony",
  haldi: "Haldi",
  mehendi: "Mehendi",
  sangeet: "Sangeet",
  wedding: "Wedding Ceremony",
  reception: "Reception",
  walima: "Walima",
  custom: "Custom event",
};

function statusLabel(status: EventStatus) {
  return status === "planned"
    ? "Upcoming"
    : status[0].toUpperCase() + status.slice(1);
}

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function formatTime(value?: string) {
  if (!value) return "";
  const [hour, minute] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2020, 0, 1, hour, minute)));
}

function rupees(value?: number) {
  if (value === undefined) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export function EventManager({
  initialEvents,
  weddingTimezone,
}: {
  initialEvents: WeddingEvent[];
  weddingTimezone: string;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<"soonest" | "latest">("soonest");
  const [editing, setEditing] = useState<WeddingEvent | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaults(),
    mode: "onTouched",
  });

  const visibleEvents = useMemo(() => {
    return events
      .filter(
        (event) =>
          filter === "all" ||
          (filter === "upcoming"
            ? event.status === "planned" || event.status === "confirmed"
            : event.status === filter),
      )
      .toSorted((a, b) =>
        sort === "soonest"
          ? a.eventDate.localeCompare(b.eventDate) ||
            (a.startTime ?? "").localeCompare(b.startTime ?? "")
          : b.eventDate.localeCompare(a.eventDate) ||
            (b.startTime ?? "").localeCompare(a.startTime ?? ""),
      );
  }, [events, filter, sort]);

  function openCreate() {
    setEditing(null);
    form.reset(defaults());
    setNotice("");
    setFormOpen(true);
  }

  function openEdit(event: WeddingEvent) {
    setEditing(event);
    form.reset({
      name: event.name,
      eventType: event.eventType,
      status: event.status,
      eventDate: event.eventDate,
      startTime: event.startTime ?? "",
      endTime: event.endTime ?? "",
      venueName: event.venue?.name ?? "",
      venueAddress: event.venue?.address ?? "",
      venueCity: event.venue?.city ?? "",
      description: event.description ?? "",
      budgetRupees:
        event.estimatedBudgetMinor === undefined
          ? ""
          : String(event.estimatedBudgetMinor / 100),
    });
    setNotice("");
    setFormOpen(true);
  }

  async function submit(values: FormValues) {
    setBusy(true);
    setNotice("");
    const payload = {
      name: values.name,
      eventType: values.eventType,
      status: values.status,
      eventDate: values.eventDate,
      startTime: values.startTime || null,
      endTime: values.endTime || null,
      timezone: weddingTimezone,
      description: values.description || null,
      venue:
        values.venueName || values.venueAddress || values.venueCity
          ? {
              name: values.venueName || null,
              address: values.venueAddress || null,
              city: values.venueCity || null,
              country: "India",
            }
          : null,
      estimatedBudgetMinor: values.budgetRupees
        ? Math.round(Number(values.budgetRupees) * 100)
        : null,
    };
    try {
      const response = await fetch(
        editing ? `/api/v1/events/${editing.id}` : "/api/v1/events",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { event?: WeddingEvent };
      } | null;
      if (!response.ok || !result?.success || !result.data?.event) {
        setNotice(
          result?.message ?? "We couldn’t save this event. Please try again.",
        );
        return;
      }
      setEvents((current) =>
        editing
          ? current.map((event) =>
              event.id === editing.id ? result.data!.event! : event,
            )
          : [...current, result.data!.event!],
      );
      setFormOpen(false);
      setEditing(null);
    } catch {
      setNotice(
        "We couldn’t reach the server. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteEvent(id: string) {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/v1/events/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setNotice(result?.message ?? "We couldn’t delete this event.");
        return;
      }
      setEvents((current) => current.filter((event) => event.id !== id));
      setDeleteId(null);
    } catch {
      setNotice(
        "We couldn’t reach the server. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const counts = {
    upcoming: events.filter(
      (event) => event.status === "planned" || event.status === "confirmed",
    ).length,
    completed: events.filter((event) => event.status === "completed").length,
  };

  return (
    <section
      className="wedding-events-workspace"
      aria-label="Wedding itinerary"
    >
      <div className="wedding-events-toolbar">
        <div className="wedding-events-counts">
          <span>
            <strong>{events.length}</strong> All Events
          </span>
          <span>
            <strong>{counts.upcoming}</strong> Upcoming
          </span>
          <span>
            <strong>{counts.completed}</strong> Completed
          </span>
        </div>
        <button
          className="wedding-events-add"
          type="button"
          onClick={openCreate}
        >
          <Plus size={17} aria-hidden="true" /> Add Event
        </button>
      </div>

      <div className="wedding-events-filter-row">
        <div
          className="wedding-events-tabs"
          role="tablist"
          aria-label="Filter events"
        >
          {(["all", "upcoming", "completed", "cancelled"] as const).map(
            (value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={filter === value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {value === "all"
                  ? "All Events"
                  : value[0].toUpperCase() + value.slice(1)}
              </button>
            ),
          )}
        </div>
        <label className="wedding-events-sort">
          Sort by date <ChevronDown size={15} aria-hidden="true" />
          <select
            aria-label="Sort events by date"
            value={sort}
            onChange={(event) =>
              setSort(event.target.value as "soonest" | "latest")
            }
          >
            <option value="soonest">Soonest first</option>
            <option value="latest">Latest first</option>
          </select>
        </label>
      </div>

      {notice && !formOpen ? (
        <p className="wedding-events-notice" role="alert">
          {notice}
        </p>
      ) : null}
      {visibleEvents.length ? (
        <div className="wedding-events-list">
          {visibleEvents.map((event) => {
            const time = [
              event.startTime && formatTime(event.startTime),
              event.endTime && formatTime(event.endTime),
            ]
              .filter(Boolean)
              .join(" – ");
            const venue = [event.venue?.name, event.venue?.city]
              .filter(Boolean)
              .join(" · ");
            return (
              <article className="wedding-event-card" key={event.id}>
                <div className="wedding-event-card-date">
                  <strong>
                    {new Intl.DateTimeFormat("en-IN", {
                      day: "2-digit",
                      timeZone: "UTC",
                    }).format(new Date(`${event.eventDate}T00:00:00Z`))}
                  </strong>
                  <span>
                    {new Intl.DateTimeFormat("en-IN", {
                      month: "short",
                      timeZone: "UTC",
                    }).format(new Date(`${event.eventDate}T00:00:00Z`))}
                  </span>
                </div>
                <div className="wedding-event-card-main">
                  <div className="wedding-event-title-row">
                    <div>
                      <span className="wedding-events-eyebrow">
                        {typeLabels[event.eventType]}
                      </span>
                      <h3>{event.name}</h3>
                    </div>
                    <span className={`wedding-event-status ${event.status}`}>
                      {event.status === "completed" ? (
                        <Check size={13} aria-hidden="true" />
                      ) : null}
                      {statusLabel(event.status)}
                    </span>
                  </div>
                  <div className="wedding-event-meta">
                    <span>
                      <CalendarDays size={15} aria-hidden="true" />
                      {formatEventDate(event.eventDate)}
                    </span>
                    {time ? (
                      <span>
                        <Clock3 size={15} aria-hidden="true" />
                        {time}
                      </span>
                    ) : null}
                    {venue ? (
                      <span>
                        <MapPin size={15} aria-hidden="true" />
                        {venue}
                      </span>
                    ) : null}
                  </div>
                  {event.description ? (
                    <p className="wedding-event-description">
                      {event.description}
                    </p>
                  ) : null}
                  <div className="wedding-event-card-footer">
                    <span>
                      {event.estimatedBudgetMinor !== undefined
                        ? `Estimated budget · ${rupees(event.estimatedBudgetMinor)}`
                        : "Budget not set"}
                    </span>
                    <div>
                      <button
                        type="button"
                        className="wedding-event-text-action"
                        onClick={() => openEdit(event)}
                      >
                        <Pencil size={14} aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        className="wedding-event-text-action delete"
                        onClick={() => setDeleteId(event.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="wedding-events-empty">
          <span className="wedding-events-empty-icon">
            <CalendarDays size={22} aria-hidden="true" />
          </span>
          <h3>
            {events.length
              ? "No events in this view"
              : "Your itinerary begins here"}
          </h3>
          <p>
            {events.length
              ? "Try another filter to see the rest of your celebrations."
              : "Add the special occasions that make your wedding memorable."}
          </p>
          {events.length ? (
            <button type="button" onClick={() => setFilter("all")}>
              Show all events
            </button>
          ) : (
            <button type="button" onClick={openCreate}>
              <Plus size={16} aria-hidden="true" /> Add your first event
            </button>
          )}
        </div>
      )}

      {formOpen ? (
        <div
          className="wedding-event-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy)
              setFormOpen(false);
          }}
        >
          <section
            className="wedding-event-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wedding-event-form-title"
          >
            <header>
              <div>
                <span className="wedding-events-eyebrow">
                  Wedding itinerary
                </span>
                <h2 id="wedding-event-form-title">
                  {editing ? "Edit event details" : "Add a wedding event"}
                </h2>
                <p>Make room for every meaningful moment.</p>
              </div>
              <button
                type="button"
                className="wedding-event-close"
                aria-label="Close event form"
                onClick={() => setFormOpen(false)}
                disabled={busy}
              >
                <X size={19} />
              </button>
            </header>
            {notice ? (
              <p className="wedding-events-notice" role="alert">
                {notice}
              </p>
            ) : null}
            <form onSubmit={form.handleSubmit(submit)} noValidate>
              <div className="wedding-event-form-grid">
                <label className="wedding-event-field wide">
                  Event name <span>*</span>
                  <input
                    autoFocus
                    placeholder="e.g. Mehendi Ceremony"
                    {...form.register("name")}
                    aria-invalid={Boolean(form.formState.errors.name)}
                  />
                  {form.formState.errors.name ? (
                    <small>{form.formState.errors.name.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Event type
                  <select {...form.register("eventType")}>
                    <option value="engagement">Engagement</option>
                    <option value="roka">Roka Ceremony</option>
                    <option value="haldi">Haldi</option>
                    <option value="mehendi">Mehendi</option>
                    <option value="sangeet">Sangeet</option>
                    <option value="wedding">Wedding Ceremony</option>
                    <option value="reception">Reception</option>
                    <option value="walima">Walima</option>
                    <option value="custom">Other / Custom</option>
                  </select>
                </label>
                <label className="wedding-event-field">
                  Status
                  <select {...form.register("status")}>
                    <option value="planned">Upcoming</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
                <label className="wedding-event-field">
                  Event date <span>*</span>
                  <input
                    type="date"
                    {...form.register("eventDate")}
                    aria-invalid={Boolean(form.formState.errors.eventDate)}
                  />
                  {form.formState.errors.eventDate ? (
                    <small>{form.formState.errors.eventDate.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Start time
                  <input type="time" {...form.register("startTime")} />
                </label>
                <label className="wedding-event-field">
                  End time
                  <input
                    type="time"
                    {...form.register("endTime")}
                    aria-invalid={Boolean(form.formState.errors.endTime)}
                  />
                  {form.formState.errors.endTime ? (
                    <small>{form.formState.errors.endTime.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Venue name
                  <input
                    placeholder="Venue or family home"
                    {...form.register("venueName")}
                  />
                </label>
                <label className="wedding-event-field">
                  City
                  <input placeholder="City" {...form.register("venueCity")} />
                </label>
                <label className="wedding-event-field wide">
                  Venue address
                  <input
                    placeholder="Street, area, or directions"
                    {...form.register("venueAddress")}
                  />
                </label>
                <label className="wedding-event-field">
                  Estimated budget <span className="optional">Optional</span>
                  <div className="wedding-event-budget-input">
                    <span>₹</span>
                    <input
                      inputMode="decimal"
                      placeholder="0.00"
                      {...form.register("budgetRupees")}
                    />
                  </div>
                  {form.formState.errors.budgetRupees ? (
                    <small>{form.formState.errors.budgetRupees.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field wide">
                  Event description <span className="optional">Optional</span>
                  <textarea
                    rows={3}
                    placeholder="Add a few details about this celebration"
                    {...form.register("description")}
                  />
                </label>
              </div>
              <footer>
                <button
                  type="button"
                  className="wedding-event-cancel"
                  onClick={() => setFormOpen(false)}
                  disabled={busy}
                >
                  Cancel
                </button>
                <button
                  className="wedding-events-add"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? "Saving…" : editing ? "Save Changes" : "Create Event"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      ) : null}

      {deleteId ? (
        <div className="wedding-event-dialog-backdrop" role="presentation">
          <section
            className="wedding-event-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
          >
            <span className="wedding-event-delete-icon">
              <Trash2 size={20} />
            </span>
            <h2 id="delete-event-title">Delete this event?</h2>
            <p>This celebration will be removed from your wedding itinerary.</p>
            <footer>
              <button
                type="button"
                className="wedding-event-cancel"
                onClick={() => setDeleteId(null)}
                disabled={busy}
              >
                Keep event
              </button>
              <button
                type="button"
                className="wedding-event-delete-confirm"
                onClick={() => void deleteEvent(deleteId)}
                disabled={busy}
              >
                {busy ? "Deleting…" : "Delete event"}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </section>
  );
}
