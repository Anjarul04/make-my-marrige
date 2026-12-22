import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { LandingPage } from "@/components/marketing/landing-page";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";

export default function Home() {
  return (
    <Suspense fallback={<LandingPage authState="loading" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  const authState = !user
    ? "anonymous"
    : user.activeWeddingId
      ? "dashboard"
      : "wedding-setup";

  return <LandingPage authState={authState} />;
}
