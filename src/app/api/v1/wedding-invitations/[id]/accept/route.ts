import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { invitationTokenSchema } from "@/modules/wedding-invitations/wedding-invitation.schemas";
import { acceptWeddingInvitation } from "@/modules/wedding-invitations/wedding-invitation.service";
import { verifySameOrigin } from "../../../auth/route-utils";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  const { id: token } = await params;
  if (!invitationTokenSchema.safeParse(token).success) {
    return errorResponse(
      "Invitation link is invalid.",
      "INVITATION_INVALID",
      404,
    );
  }
  const cookieStore = await cookies();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user)
    return errorResponse("Please sign in to continue.", "UNAUTHORIZED", 401);

  try {
    const weddingId = await acceptWeddingInvitation(token, user.id);
    return successResponse({ weddingId });
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.status);
    }
    return authErrorResponse(error);
  }
}
