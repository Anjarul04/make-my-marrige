"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { signupSchema, type SignupInput } from "@/modules/auth/auth.schemas";

type ApiResponse = {
  success: boolean;
  message?: string;
};

export function SignupForm({
  inviteToken,
  inviteEmail,
}: {
  inviteToken?: string;
  inviteEmail?: string;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [requestError, setRequestError] = useState("");
  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: inviteEmail ?? "",
      password: "",
      confirmPassword: "",
    },
  });
  const password = useWatch({ control: form.control, name: "password" }) ?? "";
  const passwordChecks = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter", valid: /[a-z]/.test(password) },
    { label: "One number", valid: /[0-9]/.test(password) },
    { label: "One special character", valid: /[^A-Za-z0-9]/.test(password) },
  ];
  const passwordStrength = passwordChecks.filter((check) => check.valid).length;
  const strengthLabel =
    passwordStrength === 0
      ? "Not set"
      : passwordStrength < 3
        ? "Weak"
        : passwordStrength < 5
          ? "Fair"
          : "Strong";
  const filledStrengthBars =
    passwordStrength === 0
      ? 0
      : passwordStrength <= 2
        ? 1
        : passwordStrength === 3
          ? 2
          : passwordStrength === 4
            ? 3
            : 4;

  async function onSubmit(values: SignupInput) {
    setRequestError("");

    try {
      const response = await fetch("/api/v1/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });
      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse | null;

      if (!response.ok || !result?.success) {
        setRequestError(
          result?.message ?? "Unable to create your account. Please try again.",
        );
        return;
      }

      router.replace(inviteToken ? `/invite/${inviteToken}` : "/wedding-setup");
      router.refresh();
    } catch {
      setRequestError(
        "We could not reach the server. Check your connection and try again.",
      );
    }
  }

  const errors = form.formState.errors;

  return (
    <form
      className="auth-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <label className="auth-field">
        <span>Full Name</span>
        <input
          type="text"
          autoComplete="name"
          placeholder="Ananya Sharma"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "signup-name-error" : undefined}
          {...form.register("fullName")}
        />
        {errors.fullName ? (
          <small className="auth-field-error" id="signup-name-error">
            Please enter your full name.
          </small>
        ) : null}
      </label>

      <label className="auth-field">
        <span>
          Email Address{inviteToken ? " (use the invited address)" : ""}
        </span>
        <input
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="ananya@example.com"
          readOnly={Boolean(inviteToken && inviteEmail)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "signup-email-error" : undefined}
          {...form.register("email")}
        />
        {errors.email ? (
          <small className="auth-field-error" id="signup-email-error">
            Enter a valid email address.
          </small>
        ) : null}
      </label>

      <label className="auth-field">
        <span>Password</span>
        <span className="auth-password-control">
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "signup-password-error" : undefined
            }
            {...form.register("password")}
          />
          <button
            className="auth-password-toggle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
        {errors.password ? (
          <small className="auth-field-error" id="signup-password-error">
            {errors.password.message}
          </small>
        ) : null}
      </label>
      <div className="auth-password-strength">
        <div className="auth-strength-heading">
          <span>Password strength</span>
          <span aria-live="polite">{strengthLabel}</span>
        </div>
        <div
          className="auth-strength-bars"
          aria-label={`Password strength: ${strengthLabel}`}
          role="img"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <span
              key={index}
              className={index < filledStrengthBars ? "is-valid" : ""}
            />
          ))}
        </div>
        <ul aria-label="Password requirements">
          {passwordChecks.map((check) => (
            <li key={check.label} className={check.valid ? "is-valid" : ""}>
              {check.valid ? (
                <Check size={13} aria-hidden="true" />
              ) : (
                <Circle size={11} aria-hidden="true" />
              )}
              {check.label}
            </li>
          ))}
        </ul>
      </div>

      <label className="auth-field">
        <span>Confirm Password</span>
        <span className="auth-password-control">
          <input
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword ? "signup-confirm-error" : undefined
            }
            {...form.register("confirmPassword")}
          />
          <button
            className="auth-password-toggle"
            type="button"
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            onClick={() => setShowConfirmPassword((visible) => !visible)}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
        {errors.confirmPassword ? (
          <small className="auth-field-error" id="signup-confirm-error">
            {errors.confirmPassword.message ?? "Passwords do not match."}
          </small>
        ) : null}
      </label>

      {requestError ? (
        <p className="auth-alert" role="alert">
          {requestError}
        </p>
      ) : null}

      <button
        className="auth-submit"
        type="submit"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? (
          <>
            <LoaderCircle
              className="auth-spinner"
              size={18}
              aria-hidden="true"
            />
            Creating account…
          </>
        ) : (
          "Create Account"
        )}
      </button>
    </form>
  );
}
