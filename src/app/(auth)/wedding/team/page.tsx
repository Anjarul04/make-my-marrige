import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  UserRound,
  UsersRound,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { RevokeInvitationButton } from "@/components/wedding-team/revoke-invitation-button";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { getWeddingTeamForOwner } from "@/modules/wedding-invitations/wedding-invitation.service";

export default function WeddingTeamPage() {
  return (
    <Suspense fallback={null}>
      <WeddingTeamContent />
    </Suspense>
  );
}

async function WeddingTeamContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");

  const team = await getWeddingTeamForOwner(user.id, user.activeWeddingId);
  if (!team) redirect("/dashboard");

  return (
    <div className="wedding-setup-page wedding-editorial-page wedding-team-page">
      <header className="wedding-editorial-header">
        <div className="wedding-editorial-header-inner">
          <Link
            className="wedding-editorial-brand"
            href="/dashboard"
            aria-label="Back to wedding dashboard"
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
              <small>{team.weddingTitle}</small>
            </span>
          </Link>
          <div className="wedding-team-header-actions">
            <Link className="wedding-edit-back-link" href="/dashboard">
              <ArrowLeft size={16} aria-hidden="true" /> Back to Dashboard
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="wedding-team-main">
        <div className="wedding-team-page-heading">
          <span className="wedding-editorial-eyebrow">
            WEDDING TEAM &amp; ACCESS
          </span>
          <h1>Manage Wedding Team</h1>
          <p>
            Invite trusted family to help manage your wedding workspace and
            track invitation status.
          </p>
        </div>
        <section className="wedding-team-card">
          <div className="wedding-team-section-heading">
            <div>
              <h2>Current Wedding Managers</h2>
              <p>People with active access to {team.weddingTitle}</p>
            </div>
            <UsersRound size={21} aria-hidden="true" />
          </div>
          <div className="wedding-team-member-list">
            <article className="wedding-team-person">
              <span className="wedding-team-avatar">
                {team.owner.fullName.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <strong>{team.owner.fullName}</strong>
                <span>{team.owner.email}</span>
              </div>
              <span className="wedding-team-role-badge">Wedding Owner</span>
            </article>
            {team.managers.map((manager) => (
              <article className="wedding-team-person" key={manager.id}>
                <span className="wedding-team-avatar wedding-team-avatar-sage">
                  {manager.fullName.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>{manager.fullName}</strong>
                  <span>{manager.email}</span>
                </div>
                <span className="wedding-team-role-badge">Wedding Manager</span>
              </article>
            ))}
          </div>
          <Link
            className="wedding-editorial-submit wedding-team-invite-link"
            href="/wedding/team/invite"
          >
            <UsersRound size={17} aria-hidden="true" /> Invite Manager
          </Link>
        </section>

        <section className="wedding-team-card">
          <div className="wedding-team-section-heading">
            <div>
              <h2>Invitations</h2>
              <p>Invitation links expire after seven days.</p>
            </div>
            <Clock3 size={21} aria-hidden="true" />
          </div>
          {team.invitations.length ? (
            <div className="wedding-team-invitation-list">
              {team.invitations.map((invitation) => (
                <article
                  className="wedding-team-invitation"
                  key={invitation.id}
                >
                  <div className="wedding-team-invitation-main">
                    <strong>{invitation.email}</strong>
                    <span>
                      Wedding Manager · Invited by {invitation.invitedByName}
                    </span>
                  </div>
                  <span
                    className={`wedding-team-status wedding-team-status-${invitation.status}`}
                  >
                    {invitation.status === "accepted" ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      <Clock3 size={14} aria-hidden="true" />
                    )}
                    {invitation.status[0].toUpperCase() +
                      invitation.status.slice(1)}
                  </span>
                  {invitation.status === "pending" ? (
                    <RevokeInvitationButton invitationId={invitation.id} />
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <p className="wedding-team-empty">
              <UserRound size={18} aria-hidden="true" />
              No invitations yet. Invite a family member to help plan together.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
