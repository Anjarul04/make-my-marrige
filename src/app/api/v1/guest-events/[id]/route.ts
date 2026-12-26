import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { updateGuestEventSchema } from "@/modules/guests/guest.schemas";
import { updateGuestEventForWedding } from "@/modules/guests/guest.service";
import { verifySameOrigin } from "../../auth/route-utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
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
    const parsed = updateGuestEventSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse("Check the RSVP details.", "VALIDATION_ERROR", 400);
    const { id } = await params;
    const assignment = await updateGuestEventForWedding(
      access.wedding.id,
      id,
      parsed.data,
    );
    return assignment
      ? successResponse({ assignment })
      : errorResponse(
          "Guest event was not found.",
          "GUEST_EVENT_NOT_FOUND",
          404,
        );
  } catch (error) {
    return authErrorResponse(error);
  }
}
