import { Bell, ChevronDown } from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher";

type Workspace = { id: string; title: string; role: "owner" | "manager" };

export function WeddingWorkspaceHeader({
  title,
  welcome,
  fullName,
  activeWorkspaceId,
  workspaces,
}: {
  title: string;
  welcome: string;
  fullName: string;
  activeWorkspaceId: string;
  workspaces: Workspace[];
}) {
  return (
    <header className="wedding-overview-topbar wedding-workspace-topbar">
      <div className="wedding-workspace-heading">
        <h1>{title}</h1>
        <p>{welcome}</p>
      </div>
      <div className="wedding-overview-account wedding-workspace-account">
        <button
          className="wedding-workspace-notifications"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={17} aria-hidden="true" />
        </button>
        <details className="wedding-workspace-profile-menu">
          <summary aria-label={`Account menu for ${fullName}`}>
            <span className="wedding-overview-user-avatar" aria-hidden="true">
              {fullName.trim().charAt(0).toUpperCase()}
            </span>
            <span className="wedding-workspace-profile-name">
              {fullName.split(" ")[0]}
            </span>
            <ChevronDown size={15} aria-hidden="true" />
          </summary>
          <div className="wedding-workspace-profile-popover">
            <div className="wedding-workspace-profile-identity">
              <span className="wedding-overview-user-avatar" aria-hidden="true">
                {fullName.trim().charAt(0).toUpperCase()}
              </span>
              <span>
                <strong>{fullName}</strong>
                <small>Wedding account</small>
              </span>
            </div>
            {workspaces.length > 1 ? (
              <WorkspaceSwitcher
                activeWorkspaceId={activeWorkspaceId}
                workspaces={workspaces}
              />
            ) : null}
            <div className="wedding-workspace-profile-actions">
              <Link href="/account">Account settings</Link>
              <LogoutButton />
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
