"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, X } from "lucide-react";
import { useState } from "react";
import {
  vendorCategories,
  vendorStatuses,
} from "@/modules/vendors/vendor.schemas";
import type { VendorSummary } from "@/modules/vendors/vendor.types";

export type VendorEventOption = { id: string; name: string; eventDate: string };

const currency = (rupees: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, rupees));

export function VendorForm({
  events,
  initialVendor,
}: {
  events: VendorEventOption[];
  initialVendor?: VendorSummary;
}) {
  const router = useRouter();
  const editing = Boolean(initialVendor);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(
    initialVendor ? initialVendor.agreedAmountMinor / 100 : 0,
  );
  const [advance, setAdvance] = useState(0);
  const [allEventsSelected, setAllEventsSelected] = useState(
    initialVendor?.allEvents ?? true,
  );
  const paid = initialVendor ? initialVendor.amountPaidMinor / 100 : advance;
  const balance = Math.max(0, agreed - paid);

  async function submit(formData: FormData) {
    setSaving(true);
    setError("");
    const allEvents = formData.get("allEvents") === "all";
    const eventIds = allEvents ? [] : formData.getAll("eventIds").map(String);
    const payload = {
      name: String(formData.get("name") ?? ""),
      category: String(formData.get("category") ?? "Other Services"),
      contactPerson: String(formData.get("contactPerson") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      bookingStatus: String(formData.get("bookingStatus") ?? "pending"),
      allEvents,
      eventIds,
      agreedAmount: agreed,
      notes: String(formData.get("notes") ?? ""),
      ...(!editing
        ? {
            advanceAmount: advance,
            bookingDate: "",
            serviceDate: "",
            address: "",
          }
        : {}),
    };

    try {
      const response = await fetch(
        editing ? `/api/v1/vendors/${initialVendor?.id}` : "/api/v1/vendors",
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
        data?: { vendor?: VendorSummary };
      } | null;
      if (!response.ok || !result?.success || !result.data?.vendor) {
        setError(
          result?.message ?? "Could not save this vendor. Please try again.",
        );
        return;
      }
      router.push(`/vendors/${result.data.vendor.id}`);
      router.refresh();
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  const field =
    "w-full rounded-md border border-[#e7e2da] bg-[#fcf9f4] px-3 py-2.5 text-sm text-[#292a2c] outline-none placeholder:text-[#94908a] focus:border-[#542638] focus:ring-2 focus:ring-[#542638]/10";
  const label = "block text-xs font-medium text-[#615e58]";

  return (
    <form action={submit} className="vendor-drawer-form">
      <header className="vendor-drawer-heading">
        <div>
          <span className="vendor-eyebrow">Vendor Management</span>
          <h2 id="vendor-drawer-title">
            {editing ? "Edit Vendor" : "Add Vendor"}
          </h2>
          <p>Add a selected vendor and track their booking and payments.</p>
        </div>
        <Link
          href={initialVendor ? `/vendors/${initialVendor.id}` : "/vendors"}
          aria-label="Close vendor form"
          className="vendor-icon-button"
        >
          <X size={19} />
        </Link>
      </header>
      <div className="vendor-drawer-body">
        {error ? (
          <p role="alert" className="vendor-form-error">
            {error}
          </p>
        ) : null}
        <section className="vendor-form-section">
          <h3>Basic Information</h3>
          <div className="vendor-form-grid">
            <label className={`${label} vendor-field-full`}>
              Vendor / Business Name *
              <input
                className={field}
                name="name"
                required
                maxLength={160}
                defaultValue={initialVendor?.name}
                placeholder="e.g. Royal Moments Photography"
              />
            </label>
            <label className={label}>
              Service Category
              <select
                className={field}
                name="category"
                defaultValue={initialVendor?.category ?? vendorCategories[0]}
              >
                {vendorCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className={label}>
              Contact Person *
              <input
                className={field}
                name="contactPerson"
                required
                maxLength={120}
                defaultValue={initialVendor?.contactPerson}
                placeholder="Contact person name"
              />
            </label>
            <label className={label}>
              Phone Number *
              <input
                className={field}
                name="phone"
                type="tel"
                required
                maxLength={30}
                defaultValue={initialVendor?.phone}
                placeholder="+91 98201 44512"
              />
            </label>
            <label className={label}>
              Email Address
              <input
                className={field}
                name="email"
                type="email"
                maxLength={254}
                defaultValue={initialVendor?.email}
                placeholder="hello@business.in"
              />
            </label>
          </div>
        </section>

        <section className="vendor-form-section">
          <h3>Booking Information</h3>
          <div className="vendor-form-grid">
            <label className={label}>
              Booking Status
              <select
                className={field}
                name="bookingStatus"
                defaultValue={initialVendor?.bookingStatus ?? "pending"}
              >
                {vendorStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status[0].toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="vendor-field-full">
              <legend className={label}>Assigned Wedding Event</legend>
              <div className="vendor-event-choices">
                <label>
                  <input
                    className="accent-[#542638]"
                    type="checkbox"
                    name="allEvents"
                    value="all"
                    checked={allEventsSelected}
                    onChange={(event) =>
                      setAllEventsSelected(event.currentTarget.checked)
                    }
                  />
                  <span>All Wedding Events</span>
                </label>
                {events.map((event) => (
                  <label key={event.id}>
                    <input
                      className="accent-[#542638]"
                      type="checkbox"
                      name="eventIds"
                      value={event.id}
                      disabled={allEventsSelected}
                      defaultChecked={
                        !initialVendor?.allEvents &&
                        initialVendor?.eventIds.includes(event.id)
                      }
                    />
                    <span>{event.name}</span>
                  </label>
                ))}
                {!events.length ? (
                  <p>No wedding events have been added yet.</p>
                ) : null}
              </div>
            </fieldset>
          </div>
        </section>

        <section className="vendor-form-section">
          <h3>Payment Information</h3>
          <div className="vendor-form-grid vendor-payment-inputs">
            <label className={label}>
              Total Agreed (₹)
              <input
                className={field}
                type="number"
                name="agreedAmount"
                required
                min="0"
                step="1"
                value={agreed}
                onChange={(event) =>
                  setAgreed(Number(event.currentTarget.value) || 0)
                }
              />
            </label>
            {!editing ? (
              <label className={label}>
                Advance Paid (₹)
                <input
                  className={field}
                  type="number"
                  name="advanceAmount"
                  min="0"
                  max={agreed}
                  step="1"
                  value={advance}
                  onChange={(event) =>
                    setAdvance(Number(event.currentTarget.value) || 0)
                  }
                />
              </label>
            ) : null}
            <div className="vendor-balance-preview">
              <span>Remaining Balance</span>
              <strong>{currency(balance)}</strong>
            </div>
          </div>
          {editing ? (
            <p className="mt-2 text-xs text-[#615e58]">
              Record additional payments from the vendor details page.
            </p>
          ) : null}
        </section>

        <section className="vendor-form-section">
          <h3>Notes &amp; Instructions</h3>
          <label className={`${label} mt-3`}>
            Notes
            <textarea
              className={field}
              name="notes"
              rows={3}
              maxLength={2000}
              defaultValue={initialVendor?.notes}
              placeholder="Deliverables, arrival time, or special instructions..."
            />
          </label>
          <p className="vendor-file-note">
            Contract and invoice uploads will be available when secure document
            storage is configured.
          </p>
        </section>
      </div>
      <footer className="vendor-drawer-footer">
        <Link
          href={initialVendor ? `/vendors/${initialVendor.id}` : "/vendors"}
          className="vendor-secondary-action"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="vendor-primary-action"
        >
          <Save size={16} />
          {saving ? "Saving…" : "Save Vendor"}
        </button>
      </footer>
    </form>
  );
}
