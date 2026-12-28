import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { createVendorPaymentSchema } from "@/modules/vendors/vendor.schemas";
import { addVendorPayment } from "@/modules/vendors/vendor.service";
import { verifySameOrigin } from "../../../auth/route-utils";

export async function POST(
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
    const parsed = createVendorPaymentSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the payment details and try again.",
        "VALIDATION_ERROR",
        400,
      );
    const { id } = await params;
    const vendor = await addVendorPayment(access.wedding.id, id, parsed.data);
    if (!vendor)
      return errorResponse("Vendor not found.", "VENDOR_NOT_FOUND", 404);
    return successResponse({ vendor }, 201);
  } catch (error) {
    return authErrorResponse(error);
  }
}
