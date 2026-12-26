import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { updateTaskSchema } from "@/modules/tasks/task.schemas";
import {
  deleteTaskForWedding,
  getTaskForWedding,
  updateTaskForWedding,
} from "@/modules/tasks/task.service";
import { getWeddingForUser } from "@/modules/wedding/wedding.service";
import { verifySameOrigin } from "../../auth/route-utils";

type TaskRouteContext = { params: Promise<{ id: string }> };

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

export async function GET(_request: Request, context: TaskRouteContext) {
  try {
    const access = await getActiveWeddingId();
    if ("error" in access) return access.error;
    const { id } = await context.params;
    const task = await getTaskForWedding(access.weddingId, id);
    if (!task) return errorResponse("Task not found.", "TASK_NOT_FOUND", 404);
    return successResponse({ task });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: TaskRouteContext) {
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
    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the task details and try again.",
        "VALIDATION_ERROR",
        400,
      );
    const { id } = await context.params;
    const task = await updateTaskForWedding(access.weddingId, id, parsed.data);
    if (!task) return errorResponse("Task not found.", "TASK_NOT_FOUND", 404);
    return successResponse({ task });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: TaskRouteContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingId();
    if ("error" in access) return access.error;
    const { id } = await context.params;
    const deleted = await deleteTaskForWedding(access.weddingId, id);
    if (!deleted)
      return errorResponse("Task not found.", "TASK_NOT_FOUND", 404);
    return successResponse({ deleted: true });
  } catch (error) {
    return authErrorResponse(error);
  }
}
