import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { updateEventSchema } from "@/modules/events/event.schemas";
import {
  deleteEventForWedding,
  updateEventForWedding,
} from "@/modules/events/event.service";
import { getWeddingForUser } from "@/modules/wedding/wedding.service";
import { verifySameOrigin } from "../../auth/route-utils";

type EventRouteContext = { params: Promise<{ id: string }> };

async function getActiveWeddingId() {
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
        "Select a wedding workspace first.",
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
  return { weddingId: wedding.id } as const;
}

export async function PATCH(request: NextRequest, context: EventRouteContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingId();
    if ("error" in access) return access.error;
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
    const parsed = updateEventSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the event details and try again.",
        "VALIDATION_ERROR",
        400,
      );
    const { id } = await context.params;
    const event = await updateEventForWedding(
      access.weddingId,
      id,
      parsed.data,
    );
    if (!event)
      return errorResponse("Event not found.", "EVENT_NOT_FOUND", 404);
    return successResponse({ event });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: EventRouteContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingId();
    if ("error" in access) return access.error;
    const { id } = await context.params;
    const deleted = await deleteEventForWedding(access.weddingId, id);
    if (!deleted)
      return errorResponse("Event not found.", "EVENT_NOT_FOUND", 404);
    return successResponse({ deleted: true });
  } catch (error) {
    return authErrorResponse(error);
  }
}
