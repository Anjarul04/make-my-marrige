import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { createVendorSchema } from "@/modules/vendors/vendor.schemas";
import {
  createVendor,
  listVendorsForWedding,
} from "@/modules/vendors/vendor.service";
import { verifySameOrigin } from "../auth/route-utils";

export async function GET() {
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    return successResponse({
      vendors: await listVendorsForWedding(access.wedding.id),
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
    const parsed = createVendorSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the vendor details and try again.",
        "VALIDATION_ERROR",
        400,
      );
    return successResponse(
      { vendor: await createVendor(access.wedding.id, parsed.data) },
      201,
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
