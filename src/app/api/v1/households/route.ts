import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { createHouseholdSchema } from "@/modules/guests/guest.schemas";
import {
  createHousehold,
  listHouseholdsForWedding,
} from "@/modules/households/household.service";
import { verifySameOrigin } from "../auth/route-utils";

export async function GET() {
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    return successResponse({
      households: await listHouseholdsForWedding(access.wedding.id),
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
    const parsed = createHouseholdSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Enter a valid household name.",
        "VALIDATION_ERROR",
        400,
      );
    const household = await createHousehold(access.wedding.id, parsed.data);
    return successResponse({ household }, 201);
  } catch (error) {
    return authErrorResponse(error);
  }
}
