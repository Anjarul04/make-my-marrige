import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { checkAuthRateLimit } from "@/modules/auth/rate-limit";
import { createGuestInvitationsSchema } from "@/modules/guest-invitations/guest-invitation.schemas";
import { createGuestInvitations } from "@/modules/guest-invitations/guest-invitation.service";
import { verifySameOrigin } from "../auth/route-utils";

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    const rateLimit = checkAuthRateLimit("invite", access.user.id);
    if (!rateLimit.allowed)
      return errorResponse(
        "You have prepared several invitations recently. Try again later.",
        "RATE_LIMITED",
        429,
        { "Retry-After": String(rateLimit.retryAfterSeconds) },
      );
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse(
        "Request body must be valid JSON.",
        "INVALID_JSON",
        400,
      );
    }
    const parsed = createGuestInvitationsSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Select guests and events for the invitation.",
        "VALIDATION_ERROR",
        400,
      );
    const invitations = await createGuestInvitations(
      access.wedding.id,
      parsed.data,
      serverEnv.APP_BASE_URL,
    );
    return successResponse({ invitations }, 201);
  } catch (error) {
    return authErrorResponse(error);
  }
}
