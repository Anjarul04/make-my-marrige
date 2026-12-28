"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Hourglass,
  Search,
  Store,
  WalletCards,
} from "lucide-react";
import { useMemo, useState } from "react";
import { vendorCategories } from "@/modules/vendors/vendor.schemas";
import type { VendorSummary } from "@/modules/vendors/vendor.types";

const money = (minor: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(minor / 100));

export function VendorDirectory({
  initialVendors,
}: {
  initialVendors: VendorSummary[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [booking, setBooking] = useState("all");
  const [payment, setPayment] = useState("all");
  const [sort, setSort] = useState("recent");

  const vendors = useMemo(() => {
    const filtered = initialVendors.filter((vendor) => {
      const matchesQuery =
        `${vendor.name} ${vendor.category} ${vendor.contactPerson}`
          .toLowerCase()
          .includes(query.toLowerCase());
      const paymentStatus =
        vendor.balanceMinor === 0
          ? "paid"
          : vendor.amountPaidMinor > 0
            ? "partial"
            : "unpaid";
      return (
        matchesQuery &&
        (category === "all" || vendor.category === category) &&
        (booking === "all" || vendor.bookingStatus === booking) &&
        (payment === "all" || paymentStatus === payment)
      );
    });
    return filtered.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "high") return b.agreedAmountMinor - a.agreedAmountMinor;
      if (sort === "low") return a.agreedAmountMinor - b.agreedAmountMinor;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [booking, category, initialVendors, payment, query, sort]);

  const totalAgreed = initialVendors.reduce(
    (total, vendor) => total + vendor.agreedAmountMinor,
    0,
  );
  const totalPaid = initialVendors.reduce(
    (total, vendor) => total + vendor.amountPaidMinor,
    0,
  );
  const confirmed = initialVendors.filter(
    (vendor) => vendor.bookingStatus === "confirmed",
  ).length;
  const pending = initialVendors.filter(
    (vendor) => vendor.bookingStatus === "pending",
  ).length;

  const control =
    "min-h-11 w-full rounded-lg border border-[#e7e2da] bg-white px-3.5 text-sm text-[#292a2c] outline-none focus:border-[#542638] focus:ring-2 focus:ring-[#542638]/10";
  return (
    <div className="vendor-directory-content">
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Vendor overview statistics"
      >
        <Stat
          label="Total Vendors"
          value={String(initialVendors.length)}
          helper="Hired across categories"
          icon={<Store size={21} />}
          tone="gold"
        />
        <Stat
          label="Confirmed"
          value={String(confirmed)}
          helper="Bookings locked in"
          icon={<BadgeCheck size={21} />}
          tone="sage"
        />
        <Stat
          label="Pending"
          value={String(pending)}
          helper="Awaiting confirmation"
          icon={<Hourglass size={21} />}
          tone="gold"
        />
        <Stat
          label="Total Vendor Cost"
          value={money(totalAgreed)}
          helper={`${money(totalPaid)} paid so far`}
          icon={<WalletCards size={21} />}
          tone="wine"
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-[#e7e2da] bg-white shadow-[0_2px_12px_rgba(41,42,44,0.04)]">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e7e2da] px-5 py-4 sm:px-6">
          <div>
            <h2 className="vendor-serif text-2xl text-[#292a2c]">
              Hired Vendors
            </h2>
            <p className="mt-1 text-sm text-[#615e58]">
              {vendors.length} shown
            </p>
          </div>
          <p className="text-sm text-[#615e58]">
            Track each booking and payment in one place.
          </p>
        </div>

        <div className="grid gap-3 border-b border-[#e7e2da] bg-[#fcf9f4] p-4 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative xl:col-span-1">
            <Search
              size={17}
              className="absolute top-3.5 left-3 text-[#615e58]"
              aria-hidden="true"
            />
            <span className="sr-only">Search vendors</span>
            <input
              className={`${control} pl-9`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search vendors..."
            />
          </label>
          <label>
            <span className="sr-only">Filter vendor category</span>
            <select
              className={control}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All Categories</option>
              {vendorCategories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter booking status</span>
            <select
              className={control}
              value={booking}
              onChange={(event) => setBooking(event.target.value)}
            >
              <option value="all">Booking: All</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Filter payment status</span>
            <select
              className={control}
              value={payment}
              onChange={(event) => setPayment(event.target.value)}
            >
              <option value="all">Payment: All</option>
              <option value="paid">Paid</option>
              <option value="partial">Partially Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Sort vendors</span>
            <select
              className={control}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="recent">Sort: Recent</option>
              <option value="name">Sort: Name</option>
              <option value="high">Price: High–Low</option>
              <option value="low">Price: Low–High</option>
            </select>
          </label>
        </div>

        {vendors.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead className="bg-white text-xs tracking-wide text-[#615e58] uppercase">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Vendor &amp; Category
                    </th>
                    <th className="px-4 py-4 font-semibold">Contact</th>
                    <th className="px-4 py-4 font-semibold">Event</th>
                    <th className="px-4 py-4 font-semibold">Booking</th>
                    <th className="px-4 py-4 text-right font-semibold">
                      Agreed
                    </th>
                    <th className="px-4 py-4 text-right font-semibold">Paid</th>
                    <th className="px-4 py-4 text-right font-semibold">
                      Balance
                    </th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e2da]">
                  {vendors.map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-[#fcf9f4]">
                      <td className="px-5 py-4">
                        <Link
                          href={`/vendors/${vendor.id}`}
                          className="font-semibold text-[#292a2c] hover:text-[#542638]"
                        >
                          {vendor.name}
                        </Link>
                        <span className="mt-1 block text-xs text-[#615e58]">
                          {vendor.category}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="block text-sm text-[#292a2c]">
                          {vendor.contactPerson}
                        </span>
                        <a
                          href={`tel:${vendor.phone}`}
                          className="mt-1 block text-xs text-[#615e58]"
                        >
                          {vendor.phone}
                        </a>
                      </td>
                      <td className="px-4 py-4 text-sm text-[#292a2c]">
                        {vendor.eventNames || "No events assigned"}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`vendor-status vendor-status-${vendor.bookingStatus}`}
                        >
                          {vendor.bookingStatus[0].toUpperCase() +
                            vendor.bookingStatus.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right text-sm tabular-nums">
                        {money(vendor.agreedAmountMinor)}
                      </td>
                      <td className="px-4 py-4 text-right text-sm tabular-nums">
                        {money(vendor.amountPaidMinor)}
                      </td>
                      <td className="px-4 py-4 text-right text-sm tabular-nums">
                        {money(vendor.balanceMinor)}
                      </td>
                      <td className="px-5 py-4 text-right text-sm">
                        <Link
                          href={`/vendors/${vendor.id}`}
                          className="font-semibold text-[#542638] hover:underline"
                        >
                          View
                        </Link>
                        <span className="px-1.5 text-[#94908a]">·</span>
                        <Link
                          href={`/vendors/${vendor.id}/edit`}
                          className="text-[#615e58] hover:text-[#542638]"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-[#e7e2da] md:hidden">
              {vendors.map((vendor) => (
                <Link
                  key={vendor.id}
                  href={`/vendors/${vendor.id}`}
                  className="block px-4 py-4 hover:bg-[#fcf9f4]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <strong className="text-sm text-[#292a2c]">
                        {vendor.name}
                      </strong>
                      <span className="mt-1 block text-xs text-[#615e58]">
                        {vendor.category}
                      </span>
                    </div>
                    <span
                      className={`vendor-status vendor-status-${vendor.bookingStatus}`}
                    >
                      {vendor.bookingStatus[0].toUpperCase() +
                        vendor.bookingStatus.slice(1)}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-[#615e58]">
                    <span>
                      Agreed
                      <br />
                      <strong className="mt-1 block text-[#292a2c]">
                        {money(vendor.agreedAmountMinor)}
                      </strong>
                    </span>
                    <span>
                      Paid
                      <br />
                      <strong className="mt-1 block text-[#292a2c]">
                        {money(vendor.amountPaidMinor)}
                      </strong>
                    </span>
                    <span>
                      Balance
                      <br />
                      <strong className="mt-1 block text-[#292a2c]">
                        {money(vendor.balanceMinor)}
                      </strong>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="px-6 py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f8f1e5] text-[#735a37]">
              <Store size={22} />
            </span>
            <h3 className="vendor-serif mt-4 text-xl text-[#292a2c]">
              {initialVendors.length
                ? "No vendors match these filters"
                : "Add Your First Vendor"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#615e58]">
              {initialVendors.length
                ? "Try changing your search or filters."
                : "Keep your selected wedding professionals, bookings, and payments organized together."}
            </p>
            {!initialVendors.length ? (
              <Link
                href="/vendors/new"
                className="vendor-primary-action mt-5 inline-flex"
              >
                <Store size={17} /> Add Your First Vendor
              </Link>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  helper,
  icon,
  tone,
}: {
  label: string;
  value: string;
  helper: string;
  icon: React.ReactNode;
  tone: "sage" | "gold" | "wine";
}) {
  return (
    <article className="flex items-center justify-between gap-3 rounded-xl border border-[#e7e2da] bg-white p-5 shadow-[0_2px_12px_rgba(41,42,44,0.04)]">
      <div className="min-w-0">
        <span className="text-xs font-medium text-[#615e58]">{label}</span>
        <strong className="vendor-serif mt-1 block truncate text-2xl text-[#292a2c]">
          {value}
        </strong>
        <span className="mt-1 block truncate text-xs text-[#615e58]">
          {helper}
        </span>
      </div>
      <span
        className={`vendor-stat-icon vendor-stat-icon-${tone}`}
        aria-hidden="true"
      >
        {icon}
      </span>
    </article>
  );
}
