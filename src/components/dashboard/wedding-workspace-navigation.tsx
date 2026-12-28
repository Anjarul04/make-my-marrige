import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  CalendarDays,
  CheckSquare,
  CircleDollarSign,
  Compass,
  Globe2,
  Images,
  Mail,
  Map,
  PlayCircle,
  Search,
  Settings2,
  Store,
  UsersRound,
  UserRoundCog,
} from "lucide-react";

export function WeddingWorkspaceSidebar({
  active,
  fullName,
  role,
}: {
  active:
    "overview" | "events" | "tasks" | "guests" | "invitations" | "vendors";
  fullName: string;
  role: "Owner" | "Manager";
}) {
  return (
    <aside
      className="wedding-overview-sidebar wedding-workspace-sidebar"
      aria-label="Primary navigation"
    >
      <div className="wedding-workspace-sidebar-scroll">
        <Link className="wedding-overview-brand" href="/dashboard">
          <Image
            src="/images/wedding-setup-brand.jpg"
            alt=""
            width={40}
            height={40}
          />
          <span>
            <strong>Make My Marriage</strong>
            <small>Wedding Workspace</small>
          </span>
        </Link>

        <nav
          className="wedding-overview-nav wedding-workspace-nav"
          aria-label="Wedding workspace"
        >
          <Link
            className={`wedding-workspace-dashboard${active === "overview" ? "active" : ""}`}
            href="/dashboard"
            aria-current={active === "overview" ? "page" : undefined}
          >
            <Compass size={17} aria-hidden="true" /> Dashboard
          </Link>

          <div className="wedding-workspace-nav-group">
            <span className="wedding-workspace-nav-heading">Planning</span>
            <Link
              className={active === "events" ? "active" : ""}
              href="/events"
              aria-current={active === "events" ? "page" : undefined}
            >
              <CalendarDays size={17} aria-hidden="true" /> Events
            </Link>
            <Link
              className={active === "tasks" ? "active" : ""}
              href="/tasks"
              aria-current={active === "tasks" ? "page" : undefined}
            >
              <CheckSquare size={17} aria-hidden="true" /> Tasks
            </Link>
          </div>

          <div className="wedding-workspace-nav-group">
            <span className="wedding-workspace-nav-heading">Guests</span>
            <Link
              className={active === "guests" ? "active" : ""}
              href="/guests"
              aria-current={active === "guests" ? "page" : undefined}
            >
              <UsersRound size={17} aria-hidden="true" /> Guests
            </Link>
            <Link
              className={active === "invitations" ? "active" : ""}
              href="/guests/invitations"
              aria-current={active === "invitations" ? "page" : undefined}
            >
              <Mail size={17} aria-hidden="true" />
              Invitations &amp; RSVP
            </Link>
          </div>

          <div className="wedding-workspace-nav-group">
            <span className="wedding-workspace-nav-heading">
              Finance &amp; Vendors
            </span>
            <a href="/dashboard#budget">
              <CircleDollarSign size={17} aria-hidden="true" /> Expenses
            </a>
            <Link
              className={active === "vendors" ? "active" : ""}
              href="/vendors"
              aria-current={active === "vendors" ? "page" : undefined}
            >
              <Store size={17} aria-hidden="true" /> My Vendors
            </Link>
            <SoonLink
              href="/dashboard#discover-vendors"
              icon={<Search size={17} aria-hidden="true" />}
            >
              Discover Vendors
            </SoonLink>
          </div>

          <div className="wedding-workspace-nav-group">
            <span className="wedding-workspace-nav-heading">
              Website &amp; Media
            </span>
            <SoonLink
              href="/dashboard#wedding-website"
              icon={<Globe2 size={17} aria-hidden="true" />}
            >
              Wedding Website
            </SoonLink>
            <SoonLink
              href="/dashboard#gallery"
              icon={<Images size={17} aria-hidden="true" />}
            >
              Gallery
            </SoonLink>
            <SoonLink
              href="/dashboard#guest-qr"
              icon={<Map size={17} aria-hidden="true" />}
            >
              Guest QR
            </SoonLink>
            <SoonLink
              href="/dashboard#livestream"
              icon={<PlayCircle size={17} aria-hidden="true" />}
            >
              Livestream
            </SoonLink>
          </div>

          <div className="wedding-workspace-nav-group">
            <span className="wedding-workspace-nav-heading">Settings</span>
            <Link href="/wedding/edit">
              <Settings2 size={17} aria-hidden="true" /> Wedding Details
            </Link>
            <Link href="/wedding/team">
              <UserRoundCog size={17} aria-hidden="true" /> Wedding Members
            </Link>
          </div>
        </nav>
      </div>

      <div className="wedding-overview-sidebar-account wedding-workspace-sidebar-account">
        <span className="wedding-overview-sidebar-avatar" aria-hidden="true">
          {fullName.trim().charAt(0).toUpperCase()}
        </span>
        <span>
          <strong>{fullName}</strong>
          <small>{role} · Wedding Account</small>
        </span>
      </div>
    </aside>
  );
}

function SoonLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <a className="wedding-workspace-soon-link" href={href}>
      <span className="wedding-workspace-nav-label">
        {icon}
        <span>{children}</span>
      </span>
      <span className="wedding-workspace-soon">Soon</span>
    </a>
  );
}
