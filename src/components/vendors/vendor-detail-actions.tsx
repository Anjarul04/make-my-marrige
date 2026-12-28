"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { VendorSummary } from "@/modules/vendors/vendor.types";

const paymentMethods = [
  ["upi_bank_transfer", "UPI / Bank Transfer"],
  ["cheque", "Cheque"],
  ["card", "Card"],
  ["cash", "Cash"],
] as const;

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export function VendorDetailActions({ vendor }: { vendor: VendorSummary }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function addPayment(formData: FormData) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/vendors/${vendor.id}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          amount: Number(formData.get("amount")),
          paidOn: String(formData.get("paidOn")),
          paymentMethod: String(formData.get("paymentMethod")),
          note: "",
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "Could not save this payment.");
        return;
      }
      setPaymentOpen(false);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function removeVendor() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/vendors/${vendor.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "Could not remove this vendor.");
        return;
      }
      router.push("/vendors");
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
      setDeleteOpen(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {vendor.balanceMinor > 0 ? (
          <button
            type="button"
            onClick={() => setPaymentOpen(true)}
            className="vendor-primary-action"
          >
            <Plus size={16} /> Record Payment
          </button>
        ) : null}
        <Link
          href={`/vendors/${vendor.id}/edit`}
          className="vendor-secondary-action"
        >
          <Pencil size={15} /> Edit Details
        </Link>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="vendor-danger-action"
        >
          <Trash2 size={15} /> Remove
        </button>
      </div>
      {error && !paymentOpen && !deleteOpen ? (
        <p role="alert" className="mt-3 text-sm text-[#a3332b]">
          {error}
        </p>
      ) : null}

      {paymentOpen ? (
        <div className="vendor-modal-backdrop">
          <button
            className="vendor-modal-dismiss"
            type="button"
            aria-label="Close payment form"
            onClick={() => setPaymentOpen(false)}
          />
          <form
            action={addPayment}
            className="vendor-confirmation-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-vendor-payment-title"
          >
            <header className="vendor-dialog-heading">
              <div>
                <span className="vendor-eyebrow">Vendor Payments</span>
                <h2 id="record-vendor-payment-title">Record Payment</h2>
                <p>Log an installment for this vendor.</p>
              </div>
              <button
                type="button"
                className="vendor-icon-button"
                aria-label="Close payment form"
                onClick={() => setPaymentOpen(false)}
              >
                <X size={18} />
              </button>
            </header>
            {error ? (
              <p role="alert" className="vendor-form-error">
                {error}
              </p>
            ) : null}
            <label className="vendor-dialog-label">
              Payment Amount (₹)
              <input
                className="vendor-dialog-input"
                type="number"
                name="amount"
                required
                min="1"
                max={Math.floor(vendor.balanceMinor / 100)}
                step="1"
              />
            </label>
            <label className="vendor-dialog-label">
              Payment Method
              <select
                className="vendor-dialog-input"
                name="paymentMethod"
                required
                defaultValue="upi_bank_transfer"
              >
                {paymentMethods.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="vendor-dialog-label">
              Payment Date
              <input
                className="vendor-dialog-input"
                type="date"
                name="paidOn"
                required
                defaultValue={today()}
              />
            </label>
            <footer className="vendor-dialog-footer">
              <button
                type="button"
                onClick={() => setPaymentOpen(false)}
                className="vendor-secondary-action"
              >
                Cancel
              </button>
              <button disabled={busy} className="vendor-primary-action">
                {busy ? "Saving…" : "Save Payment"}
              </button>
            </footer>
          </form>
        </div>
      ) : null}

      {deleteOpen ? (
        <div className="vendor-modal-backdrop">
          <button
            className="vendor-modal-dismiss"
            type="button"
            aria-label="Close remove confirmation"
            onClick={() => setDeleteOpen(false)}
          />
          <section
            className="vendor-confirmation-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="remove-vendor-title"
          >
            <header className="vendor-dialog-heading">
              <div>
                <span className="vendor-eyebrow">Vendor Directory</span>
                <h2 id="remove-vendor-title">Remove Vendor?</h2>
                <p>
                  Are you sure you want to remove <strong>{vendor.name}</strong>{" "}
                  from your wedding workspace?
                </p>
              </div>
              <button
                type="button"
                className="vendor-icon-button"
                aria-label="Close remove confirmation"
                onClick={() => setDeleteOpen(false)}
              >
                <X size={18} />
              </button>
            </header>
            {error ? (
              <p role="alert" className="vendor-form-error">
                {error}
              </p>
            ) : null}
            <footer className="vendor-dialog-footer">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="vendor-secondary-action"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void removeVendor()}
                className="vendor-danger-action"
              >
                {busy ? "Removing…" : "Delete Vendor"}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </>
  );
}
