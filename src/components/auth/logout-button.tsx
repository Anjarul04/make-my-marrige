"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        setError("We could not end your session. Please try again.");
        setIsSubmitting(false);
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError(
        "We could not reach the server. Check your connection and try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <div className="account-signout">
      <button
        className="auth-submit"
        type="button"
        onClick={signOut}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />
        ) : (
          <LogOut size={18} aria-hidden="true" />
        )}
        Sign out
      </button>
      {error ? (
        <p className="auth-alert" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
