import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { WeddingEditForm } from "@/components/wedding-edit/wedding-edit-form";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { getWeddingForOwner } from "@/modules/wedding/wedding.service";

export default function WeddingEditPage() {
  return (
    <Suspense fallback={null}>
      <WeddingEditContent />
    </Suspense>
  );
}

async function WeddingEditContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");

  const wedding = await getWeddingForOwner(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");

  return <WeddingEditForm wedding={wedding} />;
}
