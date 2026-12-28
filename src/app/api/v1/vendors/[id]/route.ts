import { NextRequest } from "next/server";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { getActiveWeddingAccess } from "@/lib/http/active-wedding-access";
import { updateVendorSchema } from "@/modules/vendors/vendor.schemas";
import {
  deleteVendor,
  getVendorForWedding,
  updateVendor,
} from "@/modules/vendors/vendor.service";
import { verifySameOrigin } from "../../auth/route-utils";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    const { id } = await params;
    const vendor = await getVendorForWedding(access.wedding.id, id);
    if (!vendor)
      return errorResponse("Vendor not found.", "VENDOR_NOT_FOUND", 404);
    return successResponse({ vendor });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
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
    const parsed = updateVendorSchema.safeParse(body);
    if (!parsed.success)
      return errorResponse(
        "Check the vendor details and try again.",
        "VALIDATION_ERROR",
        400,
      );
    const { id } = await params;
    const vendor = await updateVendor(access.wedding.id, id, parsed.data);
    if (!vendor)
      return errorResponse("Vendor not found.", "VENDOR_NOT_FOUND", 404);
    return successResponse({ vendor });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;
  try {
    const access = await getActiveWeddingAccess();
    if ("error" in access) return access.error;
    const { id } = await params;
    const deleted = await deleteVendor(access.wedding.id, id);
    if (!deleted)
      return errorResponse("Vendor not found.", "VENDOR_NOT_FOUND", 404);
    return successResponse({ message: "Vendor removed." });
  } catch (error) {
    return authErrorResponse(error);
  }
}
