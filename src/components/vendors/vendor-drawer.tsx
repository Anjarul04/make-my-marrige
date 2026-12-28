import Link from "next/link";
import {
  VendorForm,
  type VendorEventOption,
} from "@/components/vendors/vendor-form";
import type { VendorSummary } from "@/modules/vendors/vendor.types";

export function VendorDrawer({
  events,
  vendor,
}: {
  events: VendorEventOption[];
  vendor?: VendorSummary;
}) {
  const closeHref = vendor ? `/vendors/${vendor.id}` : "/vendors";
  return (
    <div className="vendor-drawer-backdrop">
      <Link
        href={closeHref}
        className="vendor-drawer-dismiss"
        aria-label="Close vendor form"
      />
      <section
        className="vendor-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vendor-drawer-title"
      >
        <VendorForm events={events} initialVendor={vendor} />
      </section>
    </div>
  );
}
