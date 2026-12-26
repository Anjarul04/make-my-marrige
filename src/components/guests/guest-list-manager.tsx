"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Mail,
  Plus,
  Search,
  Send,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  createGuestSchema,
  type CreateGuestInput,
} from "@/modules/guests/guest.schemas";
import type { GuestSummary } from "@/modules/guests/guest.service";

type WeddingEvent = { id: string; name: string; eventDate: string };
type HouseholdOption = {
  id: string;
  householdName: string;
  guestCount: number;
};

const categoryLabels = {
  family: "Family",
  friends: "Friends",
  relatives: "Relatives",
  vip: "VIP",
  other: "Others",
} as const;

const rsvpLabels = {
  pending: "Pending",
  attending: "Accepted",
  not_attending: "Declined",
  maybe: "Maybe",
} as const;

function dateLabel(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

export function GuestListManager({
  initialGuests,
  events,
  initialHouseholds,
  editGuest,
  createNew = false,
}: {
  initialGuests: GuestSummary[];
  events: WeddingEvent[];
  initialHouseholds: HouseholdOption[];
  editGuest?: GuestSummary | null;
  createNew?: boolean;
}) {
  const [guests, setGuests] = useState(initialGuests);
  const [households, setHouseholds] = useState(initialHouseholds);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(Boolean(editGuest || createNew));
  const [editing, setEditing] = useState<GuestSummary | null>(
    editGuest ?? null,
  );
  const [deleteTarget, setDeleteTarget] = useState<GuestSummary | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useForm<
    z.input<typeof createGuestSchema>,
    unknown,
    CreateGuestInput
  >({
    resolver: zodResolver(createGuestSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      relationship: "",
      category: "family",
      side: "other",
      guestCount: 1,
      foodPreference: "unspecified",
      notes: "",
      householdId: null,
      eventIds: [],
    },
  });

  useEffect(() => {
    if (!editGuest) return;
    form.reset({
      name: editGuest.name,
      phone: editGuest.phone,
      email: editGuest.email,
      relationship: editGuest.relationship,
      category: editGuest.category,
      side: editGuest.side as CreateGuestInput["side"],
      guestCount: editGuest.guestCount,
      foodPreference:
        editGuest.foodPreference as CreateGuestInput["foodPreference"],
      notes: editGuest.notes,
      householdId: editGuest.householdId,
      eventIds: editGuest.events.map((event) => event.eventId),
    });
  }, [editGuest, form]);

  const visibleGuests = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    return guests.filter((guest) => {
      const matchesSearch =
        !searchValue ||
        [guest.name, guest.email, guest.phone, guest.householdName]
          .join(" ")
          .toLowerCase()
          .includes(searchValue);
      const matchesCategory =
        categoryFilter === "all" || guest.category === categoryFilter;
      const statuses = guest.events.map((event) => event.rsvpStatus);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "pending"
          ? statuses.length === 0 || statuses.includes("pending")
          : statuses.includes(
              statusFilter as GuestSummary["events"][number]["rsvpStatus"],
            ));
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [categoryFilter, guests, search, statusFilter]);

  const accepted = guests.filter((guest) =>
    guest.events.some((event) => event.rsvpStatus === "attending"),
  ).length;
  const pending = guests.filter(
    (guest) =>
      !guest.events.length ||
      guest.events.some((event) => event.rsvpStatus === "pending"),
  ).length;

  function openCreate() {
    setFormOpen(true);
    setEditing(null);
    setNotice("");
    form.reset({
      name: "",
      phone: "",
      email: "",
      relationship: "",
      category: "family",
      side: "other",
      guestCount: 1,
      foodPreference: "unspecified",
      notes: "",
      householdId: null,
      eventIds: [],
    });
  }

  function openEdit(guest: GuestSummary) {
    setFormOpen(true);
    setEditing(guest);
    setNotice("");
    form.reset({
      name: guest.name,
      phone: guest.phone,
      email: guest.email,
      relationship: guest.relationship,
      category: guest.category,
      side: guest.side as CreateGuestInput["side"],
      guestCount: guest.guestCount,
      foodPreference:
        guest.foodPreference as CreateGuestInput["foodPreference"],
      notes: guest.notes,
      householdId: guest.householdId,
      eventIds: guest.events.map((event) => event.eventId),
    });
  }

  async function saveGuest(input: CreateGuestInput) {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(
        editing ? `/api/v1/guests/${editing.id}` : "/api/v1/guests",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(input),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { guest?: GuestSummary | null };
      } | null;
      if (!response.ok || !result?.success || !result.data?.guest) {
        setNotice(result?.message ?? "Could not save this guest. Try again.");
        return;
      }
      setGuests((current) =>
        editing
          ? current.map((guest) =>
              guest.id === editing.id ? result.data!.guest! : guest,
            )
          : [...current, result.data!.guest!].sort((a, b) =>
              a.name.localeCompare(b.name),
            ),
      );
      setFormOpen(false);
      setEditing(null);
    } catch {
      setNotice(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteGuest() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/guests/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setNotice(result?.message ?? "Could not remove this guest.");
        return;
      }
      setGuests((current) =>
        current.filter((guest) => guest.id !== deleteTarget.id),
      );
      setSelectedIds((current) =>
        current.filter((id) => id !== deleteTarget.id),
      );
      setDeleteTarget(null);
    } catch {
      setNotice("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function toggleSelected(guestId: string) {
    setSelectedIds((current) =>
      current.includes(guestId)
        ? current.filter((id) => id !== guestId)
        : [...current, guestId],
    );
  }

  async function createHousehold() {
    const householdName = window.prompt("Household name");
    if (!householdName?.trim()) return;
    setBusy(true);
    try {
      const response = await fetch("/api/v1/households", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ householdName }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        data?: { household?: HouseholdOption };
      } | null;
      if (response.ok && result?.success && result.data?.household) {
        setHouseholds((current) => [...current, result.data!.household!]);
        form.setValue("householdId", result.data.household.id, {
          shouldDirty: true,
        });
      } else setNotice("Could not create that household.");
    } catch {
      setNotice("Could not create that household.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="guest-page-intro">
        <div>
          <span className="wedding-events-eyebrow">Your people, together</span>
          <h2>Wedding Guest List</h2>
          <p>Manage your guests, group households, and follow every RSVP.</p>
        </div>
        <div className="guest-intro-actions">
          <Link
            className="wedding-events-add guest-send-link"
            href={`/guests/invitations${selectedIds.length ? `?guests=${selectedIds.join(",")}` : ""}`}
          >
            <Send size={16} aria-hidden="true" /> Send Invitations
          </Link>
          <button
            className="wedding-events-add"
            type="button"
            onClick={openCreate}
          >
            <Plus size={17} aria-hidden="true" /> Add Guest
          </button>
        </div>
      </section>

      <section className="guest-stat-grid" aria-label="Guest list summary">
        <article>
          <span className="guest-stat-icon">
            <UsersRound size={18} />
          </span>
          <small>Total Guests</small>
          <strong>
            {guests.reduce((sum, guest) => sum + guest.guestCount, 0)}
          </strong>
          <span>{guests.length} guest records</span>
        </article>
        <article>
          <span className="guest-stat-icon sage">
            <Mail size={18} />
          </span>
          <small>Event Invitations</small>
          <strong>
            {guests.filter((guest) => guest.events.length > 0).length}
          </strong>
          <span>Guests assigned to events</span>
        </article>
        <article>
          <span className="guest-stat-icon sage">
            <CheckCircle2 size={18} />
          </span>
          <small>Confirmed Guests</small>
          <strong>{accepted}</strong>
          <span>RSVP accepted</span>
        </article>
        <article>
          <span className="guest-stat-icon gold">
            <CircleAlert size={18} />
          </span>
          <small>Pending Responses</small>
          <strong>{pending}</strong>
          <span>Awaiting RSVP</span>
        </article>
      </section>

      <section className="guest-directory-card">
        <header className="guest-directory-heading">
          <div>
            <span className="wedding-events-eyebrow">Guest management</span>
            <h2>Guest Directory</h2>
            <p>Search, organize, and review your invited guests.</p>
          </div>
          <span className="guest-directory-count">
            {guests.length} {guests.length === 1 ? "guest" : "guests"}
          </span>
        </header>
        <div className="guest-directory-filters">
          <label className="guest-search">
            <Search size={17} aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, phone, or email"
              aria-label="Search guests"
            />
          </label>
          <label className="guest-select-filter">
            <span>Category</span>
            <ChevronDown size={14} aria-hidden="true" />
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All Categories</option>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="guest-select-filter">
            <span>RSVP Status</span>
            <ChevronDown size={14} aria-hidden="true" />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="attending">Accepted</option>
              <option value="pending">Pending</option>
              <option value="not_attending">Declined</option>
              <option value="maybe">Maybe</option>
            </select>
          </label>
        </div>

        {visibleGuests.length ? (
          <div className="guest-table-wrap">
            <table className="guest-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="Select visible guests"
                      checked={
                        visibleGuests.length > 0 &&
                        visibleGuests.every((guest) =>
                          selectedIds.includes(guest.id),
                        )
                      }
                      onChange={(event) =>
                        setSelectedIds(
                          event.currentTarget.checked
                            ? [
                                ...new Set([
                                  ...selectedIds,
                                  ...visibleGuests.map((guest) => guest.id),
                                ]),
                              ]
                            : selectedIds.filter(
                                (id) =>
                                  !visibleGuests.some(
                                    (guest) => guest.id === id,
                                  ),
                              ),
                        )
                      }
                    />
                  </th>
                  <th>Guest Name</th>
                  <th>Phone / Email</th>
                  <th>Category</th>
                  <th>Guest Count</th>
                  <th>Invited Events</th>
                  <th>Invitation / RSVP</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleGuests.map((guest) => {
                  const statuses = guest.events.map(
                    (event) => event.rsvpStatus,
                  );
                  const status = statuses.includes("attending")
                    ? "attending"
                    : statuses.includes("maybe")
                      ? "maybe"
                      : statuses.includes("pending") || !statuses.length
                        ? "pending"
                        : "not_attending";
                  return (
                    <tr key={guest.id}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Select ${guest.name}`}
                          checked={selectedIds.includes(guest.id)}
                          onChange={() => toggleSelected(guest.id)}
                        />
                      </td>
                      <td>
                        <Link
                          className="guest-table-person"
                          href={`/guests/${guest.id}`}
                        >
                          <span className="guest-avatar">
                            {guest.name.trim().charAt(0).toUpperCase()}
                          </span>
                          <span>
                            <strong>{guest.name}</strong>
                            <small>
                              {guest.householdName ||
                                guest.relationship ||
                                "Guest"}
                            </small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        <span className="guest-contact-cell">
                          {guest.phone || "No phone"}
                          <small>{guest.email || "No email"}</small>
                        </span>
                      </td>
                      <td>
                        <span
                          className={`guest-category-pill ${guest.category}`}
                        >
                          {categoryLabels[guest.category]}
                        </span>
                      </td>
                      <td>{guest.guestCount}</td>
                      <td>
                        <span className="guest-event-list-cell">
                          {guest.events.length
                            ? guest.events
                                .map((event) => event.eventName)
                                .join(", ")
                            : "Not assigned"}
                        </span>
                      </td>
                      <td>
                        <span className={`guest-rsvp-pill ${status}`}>
                          {guest.events.length
                            ? rsvpLabels[status]
                            : "Not sent"}
                        </span>
                      </td>
                      <td>
                        <div className="guest-row-actions">
                          <Link
                            href={`/guests/${guest.id}`}
                            aria-label={`View ${guest.name}`}
                          >
                            <ArrowRight size={16} />
                          </Link>
                          <button
                            type="button"
                            aria-label={`Edit ${guest.name}`}
                            onClick={() => openEdit(guest)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${guest.name}`}
                            onClick={() => setDeleteTarget(guest)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="guest-empty-state">
            <span>
              <UsersRound size={22} />
            </span>
            <h3>
              {guests.length
                ? "No guests match your filters"
                : "Your celebration starts with your loved ones"}
            </h3>
            <p>
              {guests.length
                ? "Try a different search or category."
                : "Add family and friends to build your wedding guest list."}
            </p>
            {guests.length ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setStatusFilter("all");
                }}
              >
                Clear filters
              </button>
            ) : (
              <button
                className="wedding-events-add"
                type="button"
                onClick={openCreate}
              >
                <Plus size={16} /> Add Your First Guest
              </button>
            )}
          </div>
        )}
      </section>

      {formOpen ? (
        <div
          className="wedding-event-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              setFormOpen(false);
              setEditing(null);
              form.reset();
            }
          }}
        >
          <section
            className="wedding-event-dialog guest-form-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guest-form-title"
          >
            <header>
              <div>
                <span className="wedding-events-eyebrow">
                  Guest information
                </span>
                <h2 id="guest-form-title">
                  {editing ? "Edit Guest" : "Add Wedding Guest"}
                </h2>
                <p>Add someone special to your wedding celebration.</p>
              </div>
              <button
                type="button"
                className="wedding-event-close"
                aria-label="Close guest form"
                onClick={() => {
                  setFormOpen(false);
                  setEditing(null);
                  form.reset();
                }}
              >
                <X size={19} />
              </button>
            </header>
            {notice ? (
              <p className="wedding-events-notice" role="alert">
                {notice}
              </p>
            ) : null}
            <form onSubmit={form.handleSubmit(saveGuest)} noValidate>
              <div className="wedding-event-form-grid">
                <label className="wedding-event-field wide">
                  Full Name <span>*</span>
                  <input
                    autoFocus
                    placeholder="Guest full name"
                    {...form.register("name")}
                    aria-invalid={Boolean(form.formState.errors.name)}
                  />
                  {form.formState.errors.name ? (
                    <small>{form.formState.errors.name.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Phone Number <span>*</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    {...form.register("phone")}
                    aria-invalid={Boolean(form.formState.errors.phone)}
                  />
                  {form.formState.errors.phone ? (
                    <small>{form.formState.errors.phone.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Email Address <span className="optional">Optional</span>
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="guest@example.com"
                    {...form.register("email")}
                    aria-invalid={Boolean(form.formState.errors.email)}
                  />
                  {form.formState.errors.email ? (
                    <small>{form.formState.errors.email.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Guest Category
                  <select {...form.register("category")}>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wedding-event-field">
                  Bride / Groom Side
                  <select {...form.register("side")}>
                    <option value="bride_side">Bride&apos;s side</option>
                    <option value="groom_side">Groom&apos;s side</option>
                    <option value="both_sides">Both sides</option>
                    <option value="friends">Friends</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="wedding-event-field">
                  Number of Guests
                  <input
                    type="number"
                    min="1"
                    max="100"
                    {...form.register("guestCount", { valueAsNumber: true })}
                  />
                </label>
                <label className="wedding-event-field">
                  Food Preference
                  <select {...form.register("foodPreference")}>
                    <option value="unspecified">Not specified</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="non_vegetarian">Non-vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="jain">Jain</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="wedding-event-field">
                  Household<span className="optional">Optional</span>
                  <select {...form.register("householdId")}>
                    <option value="">No household</option>
                    {households.map((household) => (
                      <option key={household.id} value={household.id}>
                        {household.householdName}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="guest-create-household"
                  type="button"
                  onClick={() => void createHousehold()}
                  disabled={busy}
                >
                  + Create household
                </button>
                <fieldset className="guest-event-choices">
                  <legend>
                    Event Selection <span className="optional">Optional</span>
                  </legend>
                  {events.length ? (
                    events.map((event) => (
                      <label key={event.id}>
                        <input
                          type="checkbox"
                          value={event.id}
                          {...form.register("eventIds")}
                        />
                        <span>
                          {event.name}
                          <small>{dateLabel(event.eventDate)}</small>
                        </span>
                      </label>
                    ))
                  ) : (
                    <p>Add a wedding event before assigning guests.</p>
                  )}
                </fieldset>
                <label className="wedding-event-field wide">
                  Notes <span className="optional">Optional</span>
                  <textarea
                    rows={3}
                    placeholder="Food preferences, accessibility, or helpful details"
                    {...form.register("notes")}
                  />
                </label>
              </div>
              <footer>
                <button
                  type="button"
                  className="wedding-event-cancel"
                  onClick={() => {
                    setFormOpen(false);
                    setEditing(null);
                    form.reset();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="wedding-events-add"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? "Saving…" : editing ? "Save Changes" : "Save Guest"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="wedding-event-dialog-backdrop" role="presentation">
          <section
            className="wedding-event-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="guest-delete-title"
          >
            <span className="wedding-event-delete-icon">
              <Trash2 size={20} />
            </span>
            <h2 id="guest-delete-title">Remove Guest</h2>
            <p>Remove {deleteTarget.name} and their event RSVP assignments?</p>
            {notice ? (
              <p className="wedding-events-notice" role="alert">
                {notice}
              </p>
            ) : null}
            <footer>
              <button
                type="button"
                className="wedding-event-cancel"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="wedding-event-delete-confirm"
                disabled={busy}
                onClick={() => void deleteGuest()}
              >
                {busy ? "Removing…" : "Delete Guest"}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </>
  );
}
