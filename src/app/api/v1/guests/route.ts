import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { createGuestSchema } from "@/modules/guests/guest.schemas";
import {
  createGuest,
  listGuestsForWedding,
} from "@/modules/guests/guest.service";
import { verifySameOrigin } from "../auth/route-utils";

export async function GET() {
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    return successResponse({
      guests: await listGuestsForWedding(access.wedding.id),
    });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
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
    const parsed = createGuestSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the guest name, contact details, and selected events.",
        "VALIDATION_ERROR",
        400,
      );
    const guest = await createGuest(access.wedding.id, parsed.data);
    return successResponse({ guest }, 201);
  } catch (error) {
    return authErrorResponse(error);
  }
}
