import { NextRequest } from "next/server";
import { AppError } from "@/lib/app-error";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import {
  guestInvitationResponseSchema,
  guestInvitationTokenSchema,
} from "@/modules/guest-invitations/guest-invitation.schemas";
import { respondToGuestInvitation } from "@/modules/guest-invitations/guest-invitation.service";
import { verifySameOrigin } from "../../auth/route-utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  const { token } = await params;
  if (!guestInvitationTokenSchema.safeParse(token).success)
    return errorResponse(
      "Invitation link not found.",
      "INVITATION_NOT_FOUND",
      404,
    );
  try {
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
    const parsed = guestInvitationResponseSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check your RSVP selections.",
        "VALIDATION_ERROR",
        400,
      );
    await respondToGuestInvitation(token, parsed.data);
    return successResponse({ responded: true });
  } catch (error) {
    if (error instanceof AppError)
      return errorResponse(error.message, error.code, error.status);
    return authErrorResponse(error);
  }
}
