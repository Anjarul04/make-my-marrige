import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import { VendorDetailActions } from "@/components/vendors/vendor-detail-actions";
import { VendorPageShell } from "@/components/vendors/vendor-page-shell";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";
import { getVendorForWedding } from "@/modules/vendors/vendor.service";

const money = (minor: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(minor / 100));
const prettyDate = (value: string) =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${value}T00:00:00Z`))
    : "Not set";
const paymentMethodName = (value?: string) => {
  if (value === "upi_bank_transfer") return "UPI / Bank Transfer";
  if (value === "cheque") return "Cheque";
  if (value === "card") return "Card";
  if (value === "cash") return "Cash";
  return "Payment";
};

export default function VendorDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading vendor…</main>
      }
    >
      <VendorDetailsPageContent params={params} />
    </Suspense>
  );
}

async function VendorDetailsPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, cookieStore] = await Promise.all([params, cookies()]);
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [vendor, workspaces] = await Promise.all([
    getVendorForWedding(wedding.id, id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  if (!vendor) notFound();
  const statusTone =
    vendor.bookingStatus === "confirmed"
      ? "bg-[#edf3e8] text-[#43523c]"
      : vendor.bookingStatus === "cancelled"
        ? "bg-[#f8e9e8] text-[#9a3431]"
        : "bg-[#f8f1e5] text-[#795d37]";

  return (
    <VendorPageShell
      title="Vendor Details"
      subtitle={`${vendor.name} · ${vendor.category}`}
      fullName={user.fullName}
      userId={user.id}
      wedding={wedding}
      workspaces={workspaces}
    >
      <div className="space-y-6">
        <Link
          href="/vendors"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#716b64] hover:text-[#542638]"
        >
          <ArrowLeft size={16} />
          All vendors
        </Link>
        <section className="rounded-2xl border border-[#e7e0d5] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#f9ecef] text-[#542638]">
                <Store size={26} />
              </span>
              <div>
                <span className="text-xs font-semibold tracking-[.14em] text-[#9a774e] uppercase">
                  {vendor.category}
                </span>
                <h2 className="vendor-serif mt-1 text-3xl text-[#292a2c]">
                  {vendor.name}
                </h2>
                <p className="mt-1 text-sm text-[#716b64]">
                  Contact: {vendor.contactPerson}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusTone}`}
              >
                {vendor.bookingStatus[0].toUpperCase() +
                  vendor.bookingStatus.slice(1)}
              </span>
              <VendorDetailActions vendor={vendor} />
            </div>
          </div>
          <div className="mt-6 grid gap-4 border-t border-[#eee8df] pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <Contact icon={<Phone size={17} />} label="Phone Number">
              <a href={`tel:${vendor.phone}`}>{vendor.phone}</a>
            </Contact>
            <Contact icon={<Mail size={17} />} label="Email Address">
              {vendor.email ? (
                <a href={`mailto:${vendor.email}`}>{vendor.email}</a>
              ) : (
                "Not provided"
              )}
            </Contact>
            <Contact icon={<MapPin size={17} />} label="Business Address">
              {vendor.address || "Not provided"}
            </Contact>
          </div>
        </section>
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <section className="rounded-2xl border border-[#e7e0d5] bg-white p-5 shadow-sm sm:p-6">
            <h3 className="vendor-serif text-2xl text-[#292a2c]">
              Booking Details
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Info label="Assigned Wedding Events">
                {vendor.eventNames || "All wedding events"}
              </Info>
              <Info label="Agreed Package Amount">
                {money(vendor.agreedAmountMinor)}
              </Info>
              <Info label="Booking Date">{prettyDate(vendor.bookingDate)}</Info>
              <Info label="Service Date">{prettyDate(vendor.serviceDate)}</Info>
            </div>
            {vendor.notes ? (
              <div className="mt-4 rounded-xl bg-[#fcfaf7] p-4">
                <span className="text-xs font-semibold tracking-wide text-[#817a72] uppercase">
                  Notes
                </span>
                <p className="mt-2 text-sm leading-6 whitespace-pre-wrap text-[#514d48]">
                  {vendor.notes}
                </p>
              </div>
            ) : null}
          </section>
          <section className="rounded-2xl border border-[#e7e0d5] bg-white p-5 shadow-sm sm:p-6">
            <h3 className="vendor-serif text-2xl text-[#292a2c]">
              Payment Summary
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Info label="Agreed">{money(vendor.agreedAmountMinor)}</Info>
              <Info label="Paid">{money(vendor.amountPaidMinor)}</Info>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#f9ecef] px-4 py-3">
              <span className="text-sm font-medium text-[#542638]">
                Remaining balance
              </span>
              <strong className="vendor-serif text-xl text-[#542638]">
                {money(vendor.balanceMinor)}
              </strong>
            </div>
            <div className="mt-5 border-t border-[#eee8df] pt-4">
              <h4 className="text-sm font-semibold text-[#514d48]">
                Payment history
              </h4>
              {vendor.payments.length ? (
                <ol className="mt-3 space-y-3">
                  {vendor.payments.map((payment) => (
                    <li key={payment.id} className="flex gap-3">
                      <span className="mt-0.5 text-[#87927b]">
                        <CheckCircle2 size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block text-sm text-[#292a2c]">
                          {money(payment.amountMinor)}
                        </strong>
                        <span className="block text-xs text-[#817a72]">
                          {prettyDate(payment.paidOn)}
                          {` · ${paymentMethodName(payment.paymentMethod)}`}
                          {payment.note ? ` · ${payment.note}` : ""}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-[#817a72]">
                  No payments have been recorded yet.
                </p>
              )}
            </div>
          </section>
        </div>
        <p className="flex items-center gap-2 text-xs text-[#817a72]">
          <Clock3 size={14} />
          Payment records are tracked for this vendor booking.
        </p>
      </div>
    </VendorPageShell>
  );
}

function Contact({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 text-sm text-[#514d48]">
      <span className="mt-0.5 text-[#9a774e]">{icon}</span>
      <span>
        <small className="block text-[11px] font-semibold tracking-wider text-[#817a72] uppercase">
          {label}
        </small>
        <span className="mt-1 block">{children}</span>
      </span>
    </div>
  );
}

function Info({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#eee8df] bg-[#fcfaf7] p-4">
      <span className="block text-xs font-medium text-[#817a72]">{label}</span>
      <span className="mt-1 block text-sm font-semibold text-[#292a2c]">
        {children}
      </span>
    </div>
  );
}
