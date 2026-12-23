"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginInput } from "@/modules/auth/auth.schemas";

type ApiResponse = {
  success: boolean;
  message?: string;
  data?: { hasWedding?: boolean };
};

export function LoginForm({
  inviteToken,
  inviteEmail,
}: {
  inviteToken?: string;
  inviteEmail?: string;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [requestError, setRequestError] = useState("");
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: inviteEmail ?? "",
      password: "",
      rememberMe: false,
    },
  });

  async function onSubmit(values: LoginInput) {
    setRequestError("");

    try {
      const response = await fetch("/api/v1/auth/login", {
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
          result?.message ?? "Unable to sign in. Please try again.",
        );
        return;
      }

      router.replace(
        inviteToken
          ? `/invite/${inviteToken}`
          : result.data?.hasWedding
            ? "/dashboard"
            : "/wedding-setup",
      );
      router.refresh();
    } catch {
      setRequestError(
        "We could not reach the server. Check your connection and try again.",
      );
    }
  }

  const emailError = form.formState.errors.email?.message;
  const passwordError = form.formState.errors.password?.message;

  return (
    <form
      className="auth-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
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
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? "login-email-error" : undefined}
          {...form.register("email")}
        />
        {emailError ? (
          <small className="auth-field-error" id="login-email-error">
            {emailError}
          </small>
        ) : null}
      </label>

      <label className="auth-field">
        <span>Password</span>
        <span className="auth-password-control">
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(passwordError)}
            aria-describedby={
              passwordError ? "login-password-error" : undefined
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
        {passwordError ? (
          <small className="auth-field-error" id="login-password-error">
            {passwordError}
          </small>
        ) : null}
      </label>

      <div className="auth-form-options">
        <label className="auth-checkbox">
          <input type="checkbox" {...form.register("rememberMe")} />
          <span>Remember me</span>
        </label>
        <span className="auth-unavailable-link" aria-disabled="true">
          Forgot Password?
        </span>
      </div>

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
            Signing in…
          </>
        ) : (
          "Sign In"
        )}
      </button>
    </form>
  );
}
