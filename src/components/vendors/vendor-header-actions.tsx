"use client";

import Link from "next/link";
import { Download, Plus } from "lucide-react";
import type { VendorSummary } from "@/modules/vendors/vendor.types";

export function VendorHeaderActions({ vendors }: { vendors: VendorSummary[] }) {
  function exportVendors() {
    const rows = [
      [
        "Vendor",
        "Category",
        "Contact person",
        "Phone",
        "Email",
        "Booking status",
        "Agreed amount (INR)",
        "Paid (INR)",
        "Balance (INR)",
      ],
      ...vendors.map((vendor) => [
        vendor.name,
        vendor.category,
        vendor.contactPerson,
        vendor.phone,
        vendor.email,
        vendor.bookingStatus,
        String(vendor.agreedAmountMinor / 100),
        String(vendor.amountPaidMinor / 100),
        String(vendor.balanceMinor / 100),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "wedding-vendors.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <button
        type="button"
        onClick={exportVendors}
        className="vendor-topbar-button vendor-topbar-export"
      >
        <Download size={17} aria-hidden="true" /> Export Vendors
      </button>
      <Link
        href="/vendors/new"
        className="vendor-topbar-button vendor-topbar-add"
      >
        <Plus size={18} aria-hidden="true" /> Add Vendor
      </Link>
    </>
  );
}
