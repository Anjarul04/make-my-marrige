import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { revokeWeddingInvitation } from "@/modules/wedding-invitations/wedding-invitation.service";
import { verifySameOrigin } from "../../auth/route-utils";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  const cookieStore = await cookies();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user)
    return errorResponse("Please sign in to continue.", "UNAUTHORIZED", 401);
  if (!user.activeWeddingId) {
    return errorResponse(
      "Wedding workspace not found.",
      "WEDDING_NOT_FOUND",
      404,
    );
  }
  const { id } = await params;

  try {
    const revoked = await revokeWeddingInvitation(
      user.id,
      user.activeWeddingId,
      id,
    );
    if (!revoked) {
      return errorResponse(
        "Active invitation not found.",
        "INVITATION_NOT_FOUND",
        404,
      );
    }
    return successResponse({ revoked: true });
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.status);
    }
    return authErrorResponse(error);
  }
}
