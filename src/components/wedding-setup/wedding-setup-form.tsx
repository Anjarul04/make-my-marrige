"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, CircleAlert, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { LogoutButton } from "@/components/auth/logout-button";
import {
  weddingSetupSchema,
  type WeddingSetupValues,
} from "@/modules/wedding-setup/wedding-setup.schemas";

const timezoneOptions = [
  ["Asia/Kolkata", "India Standard Time (Asia/Kolkata)"],
  ["Asia/Dubai", "Gulf Standard Time (Asia/Dubai)"],
  ["Europe/London", "Greenwich Mean Time (Europe/London)"],
  ["America/New_York", "Eastern Standard Time (America/New_York)"],
  ["America/Los_Angeles", "Pacific Standard Time (America/Los_Angeles)"],
] as const;

function formatWeddingDate(value: string) {
  if (!value) return "Your personalized wedding workspace is ready.";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p className="wedding-editorial-error" id={id} role="alert">
      <CircleAlert size={15} aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function WeddingSetupForm() {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [createdWedding, setCreatedWedding] =
    useState<WeddingSetupValues | null>(null);
  const form = useForm<WeddingSetupValues>({
    resolver: zodResolver(weddingSetupSchema),
    defaultValues: {
      brideName: "",
      groomName: "",
      weddingDate: "",
      weddingLocation: "",
      weddingTitle: "",
      description: "",
      timezone: "Asia/Kolkata",
    },
    mode: "onTouched",
  });

  async function onSubmit(values: WeddingSetupValues) {
    setNotice("");
    try {
      const response = await fetch("/api/v1/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        setNotice(
          result?.message ??
            "We couldn’t save your wedding details. Please try again.",
        );
        return;
      }

      setCreatedWedding(values);
    } catch {
      setNotice(
        "We couldn’t reach the server. Check your connection and try again.",
      );
    }
  }

  function suggestWeddingTitle() {
    const brideName = form.getValues("brideName").trim();
    const groomName = form.getValues("groomName").trim();
    if (!brideName && !groomName) {
      form.setFocus("brideName");
      return;
    }
    form.setValue(
      "weddingTitle",
      `The Wedding of ${brideName || "Bride"} & ${groomName || "Groom"}`,
      { shouldDirty: true, shouldValidate: true },
    );
  }

  return (
    <div className="wedding-setup-page wedding-editorial-page">
      <header className="wedding-editorial-header">
        <div className="wedding-editorial-header-inner">
          <Link
            className="wedding-editorial-brand"
            href="/"
            aria-label="Make My Marriage home"
          >
            <Image
              src="/images/wedding-setup-brand.jpg"
              alt=""
              width={36}
              height={36}
              priority
            />
            <span>
              <strong>Make My Marriage</strong>
              <small>Every Moment, Beautifully Planned.</small>
            </span>
          </Link>
          <LogoutButton />
        </div>
      </header>

      <main className="wedding-editorial-main">
        {createdWedding ? (
          <section className="wedding-editorial-success" aria-live="polite">
            <span className="wedding-editorial-success-icon">
              <CheckCircle2 size={36} aria-hidden="true" />
            </span>
            <div>
              <span className="wedding-editorial-eyebrow">A NEW BEGINNING</span>
              <h1>Your Wedding Space Is Ready</h1>
              <p className="wedding-editorial-success-couple">
                {createdWedding.brideName} &amp; {createdWedding.groomName}
              </p>
              <p className="wedding-editorial-success-date">
                Your celebration is set for{" "}
                {formatWeddingDate(createdWedding.weddingDate)}.
              </p>
            </div>
            <button
              className="wedding-editorial-submit"
              type="button"
              onClick={() => {
                router.replace("/dashboard");
                router.refresh();
              }}
            >
              <span>Open Wedding Dashboard</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </section>
        ) : (
          <div className="wedding-editorial-grid">
            <section
              id="setup-card"
              className="wedding-editorial-card"
              aria-labelledby="setup-heading"
            >
              <div className="wedding-editorial-intro">
                <span className="wedding-editorial-eyebrow">WEDDING SETUP</span>
                <h1 id="setup-heading">
                  Let&apos;s bring your wedding to life
                </h1>
                <p>
                  Fill in the essential details to establish your dedicated
                  planning workspace.
                </p>
              </div>

              <form
                className="wedding-editorial-form"
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <div className="wedding-editorial-field-row">
                  <div className="wedding-editorial-field">
                    <label htmlFor="bride-name">
                      Bride&apos;s name <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id="bride-name"
                      autoComplete="off"
                      placeholder="Princi Agarwal"
                      aria-invalid={Boolean(form.formState.errors.brideName)}
                      aria-describedby={
                        form.formState.errors.brideName
                          ? "bride-error"
                          : undefined
                      }
                      {...form.register("brideName")}
                    />
                    <FieldError
                      id="bride-error"
                      message={form.formState.errors.brideName?.message}
                    />
                  </div>

                  <div className="wedding-editorial-field">
                    <label htmlFor="groom-name">
                      Groom&apos;s name <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id="groom-name"
                      autoComplete="off"
                      placeholder="Akshay Kapoor"
                      aria-invalid={Boolean(form.formState.errors.groomName)}
                      aria-describedby={
                        form.formState.errors.groomName
                          ? "groom-error"
                          : undefined
                      }
                      {...form.register("groomName")}
                    />
                    <FieldError
                      id="groom-error"
                      message={form.formState.errors.groomName?.message}
                    />
                  </div>
                </div>

                <div className="wedding-editorial-field-row">
                  <div className="wedding-editorial-field">
                    <label htmlFor="wedding-date">
                      Wedding date <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id="wedding-date"
                      type="date"
                      aria-invalid={Boolean(form.formState.errors.weddingDate)}
                      aria-describedby={
                        form.formState.errors.weddingDate
                          ? "date-error"
                          : undefined
                      }
                      {...form.register("weddingDate")}
                    />
                    <FieldError
                      id="date-error"
                      message={form.formState.errors.weddingDate?.message}
                    />
                  </div>

                  <div className="wedding-editorial-field">
                    <label htmlFor="wedding-location">
                      Wedding city / location <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id="wedding-location"
                      autoComplete="off"
                      placeholder="Udaipur, Rajasthan"
                      aria-invalid={Boolean(
                        form.formState.errors.weddingLocation,
                      )}
                      aria-describedby={
                        form.formState.errors.weddingLocation
                          ? "location-error"
                          : undefined
                      }
                      {...form.register("weddingLocation")}
                    />
                    <FieldError
                      id="location-error"
                      message={form.formState.errors.weddingLocation?.message}
                    />
                  </div>
                </div>

                <div className="wedding-editorial-field">
                  <div className="wedding-editorial-label-row">
                    <label htmlFor="wedding-title">
                      Wedding title <span>(optional)</span>
                    </label>
                    <button
                      className="wedding-editorial-suggest"
                      type="button"
                      onClick={suggestWeddingTitle}
                    >
                      <Sparkles size={15} aria-hidden="true" />
                      <span>Suggest from names</span>
                    </button>
                  </div>
                  <input
                    id="wedding-title"
                    autoComplete="off"
                    placeholder="The Wedding of Princi & Akshay"
                    aria-invalid={Boolean(form.formState.errors.weddingTitle)}
                    aria-describedby={
                      form.formState.errors.weddingTitle
                        ? "title-error"
                        : undefined
                    }
                    {...form.register("weddingTitle")}
                  />
                  <FieldError
                    id="title-error"
                    message={form.formState.errors.weddingTitle?.message}
                  />
                </div>

                <div className="wedding-editorial-field">
                  <label htmlFor="wedding-description">
                    Description <span>(optional)</span>
                  </label>
                  <textarea
                    id="wedding-description"
                    rows={3}
                    placeholder="A serene three-day heritage celebration set against the backdrop of Lake Pichola."
                    aria-invalid={Boolean(form.formState.errors.description)}
                    aria-describedby={
                      form.formState.errors.description
                        ? "description-error"
                        : undefined
                    }
                    {...form.register("description")}
                  />
                  <FieldError
                    id="description-error"
                    message={form.formState.errors.description?.message}
                  />
                </div>

                <div className="wedding-editorial-field">
                  <label htmlFor="wedding-timezone">Time zone</label>
                  <select id="wedding-timezone" {...form.register("timezone")}>
                    {timezoneOptions.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  className="wedding-editorial-submit"
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  <span>
                    {form.formState.isSubmitting
                      ? "Creating your workspace…"
                      : "Create Wedding Workspace"}
                  </span>
                  {!form.formState.isSubmitting ? (
                    <ArrowRight size={18} aria-hidden="true" />
                  ) : null}
                </button>
                {notice ? (
                  <p className="wedding-editorial-notice" role="status">
                    {notice}
                  </p>
                ) : null}
              </form>
            </section>

            <aside className="wedding-editorial-aside">
              <section className="wedding-editorial-workspace-card">
                <div className="wedding-editorial-arch" aria-hidden="true">
                  <svg viewBox="0 0 160 160" fill="none">
                    <circle cx="80" cy="18" r="2.5" fill="currentColor" />
                    <path
                      d="M76 26c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5h-8Z"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                    <path
                      d="M34 132V76c0-24.3 20.6-44 46-44s46 19.7 46 44v56M46 132V78c0-18.8 15.2-34 34-34s34 15.2 34 34v54"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M26 138h108M80 26v6m0 33v5m0 28v5M61 84h5m28 0h5"
                      stroke="#C3A47B"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="80"
                      cy="84"
                      r="12"
                      stroke="#C3A47B"
                      strokeWidth="1.25"
                    />
                    <circle
                      cx="80"
                      cy="84"
                      r="5"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    />
                    <circle cx="80" cy="84" r="1.75" fill="currentColor" />
                  </svg>
                </div>
                <div className="wedding-editorial-aside-copy">
                  <span className="wedding-editorial-eyebrow">
                    DEDICATED WORKSPACE
                  </span>
                  <h2>A quiet, organized beginning</h2>
                  <p>
                    Your wedding workspace brings your celebration details and
                    planning essentials into one calm, organized home.
                  </p>
                </div>
                <div className="wedding-editorial-card-footer">
                  <span>Atelier Edition</span>
                  <span>Single Admin Setup</span>
                </div>
              </section>

              <section className="wedding-editorial-permissions-card">
                <span className="wedding-editorial-permissions-icon">
                  <Sparkles size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2>Admin permissions</h2>
                  <p>
                    As creator, you&apos;ll be assigned the Wedding Admin role
                    to manage your wedding workspace.
                  </p>
                </div>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
