import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { switchWorkspaceSchema } from "@/modules/wedding/wedding.schemas";
import { switchActiveWeddingForUser } from "@/modules/wedding/wedding.service";
import { verifySameOrigin } from "../../auth/route-utils";

export async function PATCH(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  const cookieStore = await cookies();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user)
    return errorResponse("Please sign in to continue.", "UNAUTHORIZED", 401);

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
  const parsed = switchWorkspaceSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      "Select a valid wedding workspace.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const switched = await switchActiveWeddingForUser(
      user.id,
      parsed.data.weddingId,
    );
    if (!switched)
      return errorResponse(
        "Wedding workspace not found.",
        "WEDDING_NOT_FOUND",
        404,
      );
    return successResponse({ activeWeddingId: parsed.data.weddingId });
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.status);
    }
    return authErrorResponse(error);
  }
}
