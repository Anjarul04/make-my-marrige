import "server-only";

import { cookies } from "next/headers";
import { serverEnv } from "@/config/env";
import { errorResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { getWeddingForUser } from "@/modules/wedding/wedding.service";

export async function getActiveWeddingAccess() {
  const cookieStore = await cookies();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user)
    return {
      error: errorResponse("Please sign in to continue.", "UNAUTHORIZED", 401),
    } as const;
  if (!user.activeWeddingId)
    return {
      error: errorResponse(
        "Create or select a wedding workspace first.",
        "WEDDING_NOT_FOUND",
        404,
      ),
    } as const;
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding)
    return {
      error: errorResponse(
        "Wedding workspace not found.",
        "WEDDING_NOT_FOUND",
        404,
      ),
    } as const;
  return { user, wedding } as const;
}
