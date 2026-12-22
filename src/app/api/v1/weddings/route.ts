import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import {
  createWeddingSchema,
  updateWeddingSchema,
} from "@/modules/wedding/wedding.schemas";
import {
  createWedding,
  updateWeddingForOwner,
} from "@/modules/wedding/wedding.service";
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

  const parsed = createWeddingSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      "Check the couple names and wedding date.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const wedding = await createWedding(user.id, parsed.data);
    return successResponse({ wedding }, 201);
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.status);
    }
    return authErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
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
      "Set up your wedding before editing it.",
      "WEDDING_NOT_FOUND",
      404,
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

  const parsed = updateWeddingSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      "Check the couple names, wedding date, and location.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const wedding = await updateWeddingForOwner(
      user.id,
      user.activeWeddingId,
      parsed.data,
    );
    if (!wedding) {
      return errorResponse(
        "Wedding workspace not found.",
        "WEDDING_NOT_FOUND",
        404,
      );
    }
    return successResponse({ wedding });
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.message, error.code, error.status);
    }
    return authErrorResponse(error);
  }
}
