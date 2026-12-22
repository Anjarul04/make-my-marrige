"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Info,
  MapPin,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  weddingSetupSchema,
  type WeddingSetupValues,
} from "@/modules/wedding-setup/wedding-setup.schemas";
import type { WeddingSummary } from "@/modules/wedding/wedding.service";

const timezoneOptions = [
  ["Asia/Kolkata", "India Standard Time (Asia/Kolkata)"],
  ["Asia/Dubai", "Gulf Standard Time (Asia/Dubai)"],
  ["Europe/London", "Greenwich Mean Time (Europe/London)"],
  ["America/New_York", "Eastern Standard Time (America/New_York)"],
  ["America/Los_Angeles", "Pacific Standard Time (America/Los_Angeles)"],
] as const;

const timezoneLabels = Object.fromEntries(timezoneOptions);

function formatWeddingDate(value: string) {
  if (!value) return "Choose your wedding date";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function getCountdownLabel(weddingDate: string, now: Date) {
  if (!weddingDate) return "Countdown updates when saved";
  const [year, month, day] = weddingDate.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (days > 1) return `${days} days to go`;
  if (days === 1) return "1 day to go";
  if (days === 0) return "Celebrating today";
  if (days === -1) return "Celebrated 1 day ago";
  return `Celebrated ${Math.abs(days)} days ago`;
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

export function WeddingEditForm({ wedding }: { wedding: WeddingSummary }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [countdown, setCountdown] = useState("Updating preview…");
  const form = useForm<WeddingSetupValues>({
    resolver: zodResolver(weddingSetupSchema),
    defaultValues: {
      brideName: wedding.brideName,
      groomName: wedding.groomName,
      weddingDate: wedding.weddingDate,
      weddingLocation: [wedding.location.city, wedding.location.state]
        .filter(Boolean)
        .join(", "),
      weddingTitle: wedding.weddingTitle ?? "",
      description: wedding.description ?? "",
      timezone: wedding.timezone as WeddingSetupValues["timezone"],
    },
    mode: "onTouched",
  });
  const brideName = useWatch({
    control: form.control,
    name: "brideName",
    defaultValue: wedding.brideName,
  });
  const groomName = useWatch({
    control: form.control,
    name: "groomName",
    defaultValue: wedding.groomName,
  });
  const weddingDate = useWatch({
    control: form.control,
    name: "weddingDate",
    defaultValue: wedding.weddingDate,
  });
  const weddingLocation = useWatch({
    control: form.control,
    name: "weddingLocation",
    defaultValue: [wedding.location.city, wedding.location.state]
      .filter(Boolean)
      .join(", "),
  });
  const weddingTitle = useWatch({
    control: form.control,
    name: "weddingTitle",
    defaultValue: wedding.weddingTitle ?? "",
  });
  const description = useWatch({
    control: form.control,
    name: "description",
    defaultValue: wedding.description ?? "",
  });
  const timezone = useWatch({
    control: form.control,
    name: "timezone",
    defaultValue: wedding.timezone as WeddingSetupValues["timezone"],
  });
  const coupleNames =
    [brideName, groomName].filter(Boolean).join(" & ") || "Your couple names";
  const title = weddingTitle.trim() || `The Wedding of ${coupleNames}`;
  const location = weddingLocation.trim() || "Your wedding location";

  useEffect(() => {
    const update = () =>
      setCountdown(getCountdownLabel(weddingDate, new Date()));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [weddingDate]);

  async function onSubmit(input: WeddingSetupValues) {
    setNotice("");
    try {
      const response = await fetch("/api/v1/weddings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(input),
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

      router.replace("/dashboard");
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
    <div className="wedding-setup-page wedding-editorial-page wedding-edit-page">
      <header className="wedding-editorial-header">
        <div className="wedding-editorial-header-inner wedding-edit-header-inner">
          <Link
            className="wedding-editorial-brand"
            href="/dashboard"
            aria-label="Back to wedding dashboard"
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
              <small>Wedding Workspace</small>
            </span>
          </Link>
          <div className="wedding-edit-header-actions">
            <span className="wedding-edit-status">
              <CheckCircle2 size={15} aria-hidden="true" /> Active Wedding
            </span>
            <Link className="wedding-edit-back-link" href="/dashboard">
              <ArrowLeft size={16} aria-hidden="true" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="wedding-editorial-main wedding-edit-main">
        <div className="wedding-edit-page-heading">
          <span className="wedding-editorial-eyebrow">WEDDING WORKSPACE</span>
          <h1>Edit Wedding Details</h1>
          <p>
            Update your couple information, wedding date, or venue city. Changes
            will update your wedding workspace and countdown.
          </p>
        </div>

        <div className="wedding-edit-grid">
          <section className="wedding-editorial-card wedding-edit-card">
            <form
              className="wedding-editorial-form"
              noValidate
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <fieldset className="wedding-edit-fieldset">
                <legend>Couple Details</legend>
                <div className="wedding-editorial-field-row">
                  <div className="wedding-editorial-field">
                    <label htmlFor="bride-name">
                      Bride&apos;s name <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id="bride-name"
                      autoComplete="name"
                      aria-invalid={Boolean(form.formState.errors.brideName)}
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
                      aria-invalid={Boolean(form.formState.errors.groomName)}
                      {...form.register("groomName")}
                    />
                    <FieldError
                      id="groom-error"
                      message={form.formState.errors.groomName?.message}
                    />
                  </div>
                </div>
              </fieldset>

              <fieldset className="wedding-edit-fieldset">
                <legend>Date &amp; Location</legend>
                <div className="wedding-editorial-field-row">
                  <div className="wedding-editorial-field">
                    <label htmlFor="wedding-date">
                      Wedding date <b aria-hidden="true">*</b>
                    </label>
                    <input
                      id="wedding-date"
                      type="date"
                      aria-invalid={Boolean(form.formState.errors.weddingDate)}
                      {...form.register("weddingDate")}
                    />
                    <small className="wedding-edit-field-help">
                      Used to calculate your live wedding countdown.
                    </small>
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
                      autoComplete="address-level2"
                      placeholder="Udaipur, Rajasthan"
                      aria-invalid={Boolean(
                        form.formState.errors.weddingLocation,
                      )}
                      {...form.register("weddingLocation")}
                    />
                    <small className="wedding-edit-field-help">
                      City or region displayed on your wedding overview.
                    </small>
                    <FieldError
                      id="location-error"
                      message={form.formState.errors.weddingLocation?.message}
                    />
                  </div>
                </div>
                <div className="wedding-editorial-field wedding-edit-timezone-field">
                  <label htmlFor="wedding-timezone">Time zone</label>
                  <select id="wedding-timezone" {...form.register("timezone")}>
                    {timezoneOptions.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </fieldset>

              <fieldset className="wedding-edit-fieldset">
                <legend>Workspace Presentation</legend>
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
                      <Sparkles size={15} aria-hidden="true" /> Suggest from
                      names
                    </button>
                  </div>
                  <input
                    id="wedding-title"
                    placeholder="The Wedding of Princi & Akshay"
                    aria-invalid={Boolean(form.formState.errors.weddingTitle)}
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
                    placeholder="A serene celebration set against the backdrop of Lake Pichola."
                    aria-invalid={Boolean(form.formState.errors.description)}
                    {...form.register("description")}
                  />
                  <FieldError
                    id="description-error"
                    message={form.formState.errors.description?.message}
                  />
                </div>
              </fieldset>

              {notice ? (
                <p className="wedding-editorial-notice" role="alert">
                  {notice}
                </p>
              ) : null}
              <div className="wedding-edit-form-actions">
                <Link className="wedding-edit-cancel" href="/dashboard">
                  Cancel
                </Link>
                <button
                  className="wedding-editorial-submit"
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting
                    ? "Saving changes…"
                    : "Save Changes"}
                  {!form.formState.isSubmitting ? (
                    <ArrowRight size={18} aria-hidden="true" />
                  ) : null}
                </button>
              </div>
            </form>
          </section>

          <aside className="wedding-edit-aside">
            <section className="wedding-edit-preview-card" aria-live="polite">
              <div className="wedding-edit-preview-heading">
                <span className="wedding-editorial-eyebrow">
                  LIVE WORKSPACE PREVIEW
                </span>
                <Sparkles size={17} aria-hidden="true" />
              </div>
              <div className="wedding-edit-preview-arch" aria-hidden="true">
                <svg viewBox="0 0 160 125" fill="none">
                  <path
                    d="M24 119V72C24 41 49 17 80 17s56 24 56 55v47M39 119V75c0-23 18-41 41-41s41 18 41 41v44"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M15 119h130M80 18v25M48 75h10m44 0h10"
                    stroke="#C3A47B"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="80"
                    cy="75"
                    r="16"
                    stroke="#C3A47B"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <h2>{title}</h2>
              <p className="wedding-edit-preview-couple">{coupleNames}</p>
              <div className="wedding-edit-preview-date">
                <CalendarDays size={18} aria-hidden="true" />
                <span>{formatWeddingDate(weddingDate)}</span>
              </div>
              <div className="wedding-edit-preview-countdown">
                <Clock3 size={17} aria-hidden="true" />
                <span>{countdown}</span>
              </div>
              <div className="wedding-edit-preview-meta">
                <span>
                  <MapPin size={16} aria-hidden="true" />
                  {location}
                </span>
                <span>
                  <Clock3 size={16} aria-hidden="true" />
                  {timezoneLabels[timezone] ?? timezone}
                </span>
              </div>
              {description.trim() ? (
                <p className="wedding-edit-preview-description">
                  {description}
                </p>
              ) : null}
            </section>
            <section className="wedding-edit-info-card">
              <span className="wedding-edit-info-icon">
                <Info size={18} aria-hidden="true" />
              </span>
              <div>
                <h2>What updates when you save?</h2>
                <p>
                  Saving updates your wedding countdown and workspace details.
                  Your existing events, guests, and budget records stay as they
                  are.
                </p>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
