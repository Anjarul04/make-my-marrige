import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { checkAuthRateLimit } from "@/modules/auth/rate-limit";
import { createWeddingInvitationSchema } from "@/modules/wedding-invitations/wedding-invitation.schemas";
import { createWeddingInvitation } from "@/modules/wedding-invitations/wedding-invitation.service";
import { verifySameOrigin } from "../auth/route-utils";

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const cookieStore = await cookies();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) {
    return errorResponse("Please sign in to continue.", "UNAUTHORIZED", 401);
  }
  if (!user.activeWeddingId) {
    return errorResponse(
      "Create a wedding before inviting managers.",
      "WEDDING_NOT_FOUND",
      404,
    );
  }
  const rateLimit = checkAuthRateLimit("invite", user.id);
  if (!rateLimit.allowed) {
    return errorResponse(
      "You have sent several invitations recently. Try again later.",
      "RATE_LIMITED",
      429,
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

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
  const parsed = createWeddingInvitationSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      "Enter a valid email address.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const invitation = await createWeddingInvitation(
      user.id,
      user.activeWeddingId,
      parsed.data,
      serverEnv.APP_BASE_URL.replace(/\/$/, ""),
    );
    return successResponse({ invitation }, 201);
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.status);
    }
    return authErrorResponse(error);
  }
}
