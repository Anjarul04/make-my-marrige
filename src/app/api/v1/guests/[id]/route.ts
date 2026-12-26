import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { updateGuestSchema } from "@/modules/guests/guest.schemas";
import {
  deleteGuestForWedding,
  getGuestForWedding,
  updateGuestForWedding,
} from "@/modules/guests/guest.service";
import { verifySameOrigin } from "../../auth/route-utils";

type GuestContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: GuestContext) {
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    const { id } = await context.params;
    const guest = await getGuestForWedding(access.wedding.id, id);
    return guest
      ? successResponse({ guest })
      : errorResponse("Guest not found.", "GUEST_NOT_FOUND", 404);
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: GuestContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingAccess();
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
    const parsed = updateGuestSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the guest details and try again.",
        "VALIDATION_ERROR",
        400,
      );
    const { id } = await context.params;
    const guest = await updateGuestForWedding(
      access.wedding.id,
      id,
      parsed.data,
    );
    return guest
      ? successResponse({ guest })
      : errorResponse("Guest not found.", "GUEST_NOT_FOUND", 404);
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: GuestContext) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    const { id } = await context.params;
    const deleted = await deleteGuestForWedding(access.wedding.id, id);
    return deleted
      ? successResponse({ deleted: true })
      : errorResponse("Guest not found.", "GUEST_NOT_FOUND", 404);
  } catch (error) {
    return authErrorResponse(error);
  }
}
