import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { deleteHouseholdForWedding } from "@/modules/households/household.service";
import { verifySameOrigin } from "../../auth/route-utils";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    const { id } = await params;
    const deleted = await deleteHouseholdForWedding(access.wedding.id, id);
    return deleted
      ? successResponse({ deleted: true })
      : errorResponse("Household not found.", "HOUSEHOLD_NOT_FOUND", 404);
  } catch (error) {
    return authErrorResponse(error);
  }
}
