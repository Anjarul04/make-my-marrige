import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { createEventSchema } from "@/modules/events/event.schemas";
import {
  createEvent,
  listEventsForWedding,
} from "@/modules/events/event.service";
import { getWeddingForUser } from "@/modules/wedding/wedding.service";
import { verifySameOrigin } from "../auth/route-utils";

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
  return { weddingId: wedding.id } as const;
}

export async function GET() {
  try {
    const access = await getActiveWeddingId();
    if ("error" in access) return access.error;
    return successResponse({
      events: await listEventsForWedding(access.weddingId),
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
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
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        "Check the event name, date, and details.",
        "VALIDATION_ERROR",
        400,
      );
    }
    return successResponse(
      { event: await createEvent(access.weddingId, parsed.data) },
      201,
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
