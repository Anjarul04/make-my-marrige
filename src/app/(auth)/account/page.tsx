import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/auth/logout-button";
import Link from "next/link";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";

export default async function AccountPage() {
  return (
    <main className="auth-page">
      <Suspense
        fallback={
          <section className="account-card" aria-live="polite">
            <p className="account-note">Checking your session…</p>
          </section>
        }
      >
        <AccountDetails />
      </Suspense>
    </main>
  );
}

async function AccountDetails() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  if (!user) redirect("/login");

  return (
    <section className="account-card" aria-labelledby="account-heading">
      <span className="auth-eyebrow">Your account</span>
      <h1 id="account-heading">You’re signed in, {user.fullName}.</h1>
      <p className="account-email">{user.email}</p>
      <p className="account-note">
        Your secure session is active. Wedding setup will be the next step.
      </p>
      <Link className="setup-launch-button" href="/wedding-setup">
        Start Wedding Setup
      </Link>
      <LogoutButton />
    </section>
  );
}
