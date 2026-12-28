import Link from "next/link";
import type { ReactNode } from "react";
import {
  CalendarDays,
  Compass,
  Store,
  UsersRound,
  CheckSquare,
} from "lucide-react";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher";

export function VendorPageShell({
  children,
  headerActions,
  subtitle,
  title = "My Vendors",
  fullName,
  userId,
  wedding,
  workspaces,
}: {
  children: ReactNode;
  headerActions?: ReactNode;
  subtitle?: string;
  title?: string;
  fullName: string;
  userId: string;
  wedding: {
    id: string;
    ownerId: string;
    weddingTitle?: string;
    brideName: string;
    groomName: string;
  };
  workspaces: Array<{
    id: string;
    weddingTitle?: string;
    brideName: string;
    groomName: string;
    role: "owner" | "manager";
  }>;
}) {
  return (
    <main className="wedding-overview-shell wedding-vendors-shell">
      <WeddingWorkspaceSidebar
        active="vendors"
        fullName={fullName}
        role={wedding.ownerId === userId ? "Owner" : "Manager"}
      />
      <div className="wedding-overview-main">
        <header className="wedding-overview-topbar wedding-workspace-topbar vendor-topbar">
          <div className="wedding-workspace-heading">
            <h1>{title}</h1>
            <p>
              {subtitle ??
                "Manage all your wedding vendors and keep every important detail organized in one place."}
            </p>
          </div>
          <div className="vendor-topbar-actions">
            {headerActions}
            {workspaces.length > 1 ? (
              <WorkspaceSwitcher
                activeWorkspaceId={wedding.id}
                workspaces={workspaces.map(
                  ({ id, weddingTitle, brideName, groomName, role }) => ({
                    id,
                    title:
                      weddingTitle?.trim() ||
                      `The Wedding of ${brideName} & ${groomName}`,
                    role,
                  }),
                )}
              />
            ) : null}
          </div>
        </header>
        <div className="wedding-overview-content">{children}</div>
        <nav
          className="wedding-overview-mobile-nav"
          aria-label="Mobile navigation"
        >
          <Link href="/dashboard">
            <Compass size={18} aria-hidden="true" />
            Overview
          </Link>
          <Link href="/events">
            <CalendarDays size={18} aria-hidden="true" />
            Events
          </Link>
          <Link href="/tasks">
            <CheckSquare size={18} aria-hidden="true" />
            Tasks
          </Link>
          <Link href="/guests">
            <UsersRound size={18} aria-hidden="true" />
            Guests
          </Link>
          <Link className="active" href="/vendors" aria-current="page">
            <Store size={18} aria-hidden="true" />
            Vendors
          </Link>
        </nav>
      </div>
    </main>
  );
}
