import { ZodError } from "zod";
import { AppError } from "@/lib/app-error";
import { errorResponse } from "@/lib/http/api-response";

function safeErrorContext(error: unknown) {
  if (!(error instanceof Error)) return { name: "UnknownError" };

  const rawCode = "code" in error ? error.code : undefined;
  const code =
    (typeof rawCode === "string" && /^[A-Z0-9_]{1,64}$/i.test(rawCode)) ||
    typeof rawCode === "number"
      ? rawCode
      : undefined;

  return {
    name: error.name,
    ...(code === undefined ? {} : { code }),
  };
}

function isDatabaseConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const code = "code" in error ? error.code : undefined;
  const isNetworkCode =
    typeof code === "string" &&
    /^(ECONNREFUSED|ECONNRESET|ETIMEDOUT|ETIMEOUT|ENOTFOUND|EAI_AGAIN|ESERVFAIL)$/.test(
      code,
    );

  return (
    isNetworkCode ||
    /^(MongooseServerSelectionError|MongoNetworkError|MongoNetworkTimeoutError|MongoServerError)$/.test(
      error.name,
    )
  );
}

function isDatabaseConfigurationError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  return (
    error.message === "DATABASE_NOT_CONFIGURED" ||
    /^(MongoParseError|MongoInvalidArgumentError)$/.test(error.name)
  );
}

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

  if (isDatabaseConfigurationError(error)) {
    console.error(
      "Authentication database configuration failed.",
      safeErrorContext(error),
    );
    return errorResponse(
      "Database connection settings are missing or invalid.",
      "DATABASE_NOT_CONFIGURED",
      503,
    );
  }

  if (isDatabaseConnectionError(error)) {
    console.error(
      "Authentication database operation failed.",
      safeErrorContext(error),
    );
    return errorResponse(
      "We cannot reach the database right now. Please try again shortly.",
      "DATABASE_UNAVAILABLE",
      503,
    );
  }

  console.error("Authentication request failed.", safeErrorContext(error));
  return errorResponse(
    "Unable to process this request.",
    "INTERNAL_ERROR",
    500,
  );
}
