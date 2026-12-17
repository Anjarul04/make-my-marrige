import { ZodError } from "zod";
import { AppError } from "@/lib/app-error";
import { errorResponse } from "@/lib/http/api-response";

export function authErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return errorResponse(error.message, error.code, error.status);
  }

  if (error instanceof ZodError) {
    return errorResponse(
      "Check the submitted information.",
      "VALIDATION_ERROR",
      400,
    );
  }

  if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") {
    return errorResponse(
      "Authentication is unavailable until a database connection is configured.",
      "DATABASE_NOT_CONFIGURED",
      503,
    );
  }

  console.error("Authentication request failed.");
  return errorResponse(
    "Unable to process this request.",
    "INTERNAL_ERROR",
    500,
  );
}
