import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { InviteManagerForm } from "@/components/wedding-team/invite-manager-form";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { getWeddingForOwner } from "@/modules/wedding/wedding.service";

export default function InviteManagerPage() {
  return (
    <Suspense fallback={null}>
      <InviteManagerContent />
    </Suspense>
  );
}

async function InviteManagerContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForOwner(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding/team");
  const title =
    wedding.weddingTitle?.trim() ||
    `The Wedding of ${wedding.brideName} & ${wedding.groomName}`;

  return (
    <div className="wedding-setup-page wedding-editorial-page wedding-team-page">
      <header className="wedding-editorial-header">
        <div className="wedding-editorial-header-inner">
          <Link
            className="wedding-editorial-brand"
            href="/wedding/team"
            aria-label="Back to wedding team"
          >
            <Image
              src="/images/wedding-setup-brand.jpg"
              alt=""
              width={36}
              height={36}
              priority
            />
            <span>
              <strong>Make My Marriage</strong>
              <small>{title}</small>
            </span>
          </Link>
          <div className="wedding-team-header-actions">
            <Link className="wedding-edit-back-link" href="/wedding/team">
              <ArrowLeft size={16} aria-hidden="true" /> Back to Team
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="wedding-team-main wedding-team-invite-main">
        <div className="wedding-team-page-heading">
          <span className="wedding-editorial-eyebrow">WEDDING TEAM</span>
          <h1>Invite a Manager</h1>
          <p>
            Send an email invitation to a trusted family member so they can join
            this wedding workspace.
          </p>
        </div>
        <section className="wedding-team-card wedding-team-invite-card">
          <InviteManagerForm />
        </section>
      </main>
    </div>
  );
}
