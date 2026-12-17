"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { signupSchema, type SignupInput } from "@/modules/auth/auth.schemas";

type ApiResponse = {
  success: boolean;
  message?: string;
};

export function SignupForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [requestError, setRequestError] = useState("");
  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  const password = useWatch({ control: form.control, name: "password" });
  const passwordChecks = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter", valid: /[a-z]/.test(password) },
    { label: "One number", valid: /[0-9]/.test(password) },
    { label: "One special character", valid: /[^A-Za-z0-9]/.test(password) },
  ];
  const passwordStrength = passwordChecks.filter((check) => check.valid).length;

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

      router.replace("/account");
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
        <span>Your name</span>
        <input
          type="text"
          autoComplete="name"
          placeholder="Full name"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "signup-name-error" : undefined}
          {...form.register("fullName")}
        />
        {errors.fullName ? (
          <small className="auth-field-error" id="signup-name-error">
            Enter your name (2 to 100 characters).
          </small>
        ) : null}
      </label>

      <label className="auth-field">
        <span>Email address</span>
        <input
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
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
      <div className="auth-password-strength" aria-live="polite">
        <div
          className="auth-strength-bars"
          aria-label={`Password strength: ${passwordStrength} of 5 requirements met`}
        >
          {passwordChecks.map((check) => (
            <span key={check.label} className={check.valid ? "is-valid" : ""} />
          ))}
        </div>
        <ul>
          {passwordChecks.map((check) => (
            <li key={check.label} className={check.valid ? "is-valid" : ""}>
              <Check size={13} aria-hidden="true" /> {check.label}
            </li>
          ))}
        </ul>
      </div>

      <label className="auth-field">
        <span>Confirm password</span>
        <input
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Enter your password again"
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={
            errors.confirmPassword ? "signup-confirm-error" : undefined
          }
          {...form.register("confirmPassword")}
        />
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
          "Create account"
        )}
      </button>
      <p className="auth-password-note">
        Use a password you have not used on another site.
      </p>
    </form>
  );
}
