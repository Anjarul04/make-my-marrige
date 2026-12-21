"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Flower2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  weddingSetupSchema,
  type WeddingSetupValues,
} from "@/modules/wedding-setup/wedding-setup.schemas";

function formatWeddingDate(value: string) {
  if (!value) return "Select your wedding date";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function WeddingSetupForm() {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const form = useForm<WeddingSetupValues>({
    resolver: zodResolver(weddingSetupSchema),
    defaultValues: { brideName: "", groomName: "", weddingDate: "" },
    mode: "onTouched",
  });
  const values = useWatch({ control: form.control });
  const brideName = values.brideName?.trim() || "BRIDE NAME";
  const groomName = values.groomName?.trim() || "GROOM NAME";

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

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setNotice(
        "We couldn’t reach the server. Check your connection and try again.",
      );
    }
  }

  return (
    <div className="wedding-setup-page">
      <header className="wedding-setup-header">
        <Link
          className="wedding-setup-brand"
          href="/"
          aria-label="Make My Marriage home"
        >
          <Image
            src="/images/wedding-setup-brand.jpg"
            width={40}
            height={40}
            alt=""
            priority
          />
          <span className="wedding-setup-brand-copy">
            <strong>Make My Marriage</strong>
            <small>Every Moment, Beautifully Planned.</small>
          </span>
        </Link>
      </header>

      <main className="wedding-setup-main">
        <section className="wedding-setup-card" aria-labelledby="setup-heading">
          <div className="wedding-setup-floral" aria-hidden="true">
            <Image
              src="/images/wedding-setup-floral.jpg"
              alt=""
              fill
              priority
              sizes="(max-width: 640px) 100vw, 576px"
            />
          </div>

          <div className="wedding-setup-content">
            <div className="wedding-setup-intro">
              <div className="wedding-setup-ornament" aria-hidden="true">
                <span />
                <Flower2 size={17} />
                <span />
              </div>
              <h1 id="setup-heading">Let&apos;s Begin Your Wedding Journey</h1>
              <p>Tell us a little about your special day.</p>
            </div>

            <form
              className="wedding-setup-form"
              noValidate
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <div className="wedding-setup-name-fields">
                <div className="wedding-setup-field">
                  <label htmlFor="bride-name">Bride&apos;s Name</label>
                  <input
                    id="bride-name"
                    autoComplete="name"
                    placeholder="Enter bride's full name"
                    aria-invalid={Boolean(form.formState.errors.brideName)}
                    aria-describedby={
                      form.formState.errors.brideName
                        ? "bride-name-error"
                        : undefined
                    }
                    {...form.register("brideName")}
                  />
                  {form.formState.errors.brideName ? (
                    <p
                      className="wedding-setup-error"
                      id="bride-name-error"
                      role="alert"
                    >
                      {form.formState.errors.brideName.message}
                    </p>
                  ) : null}
                </div>

                <div className="wedding-setup-field">
                  <label htmlFor="groom-name">Groom&apos;s Name</label>
                  <input
                    id="groom-name"
                    autoComplete="name"
                    placeholder="Enter groom's full name"
                    aria-invalid={Boolean(form.formState.errors.groomName)}
                    aria-describedby={
                      form.formState.errors.groomName
                        ? "groom-name-error"
                        : undefined
                    }
                    {...form.register("groomName")}
                  />
                  {form.formState.errors.groomName ? (
                    <p
                      className="wedding-setup-error"
                      id="groom-name-error"
                      role="alert"
                    >
                      {form.formState.errors.groomName.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="wedding-setup-field">
                <label htmlFor="wedding-date">Wedding Date</label>
                <input
                  id="wedding-date"
                  type="date"
                  aria-invalid={Boolean(form.formState.errors.weddingDate)}
                  aria-describedby={
                    form.formState.errors.weddingDate
                      ? "wedding-date-error"
                      : undefined
                  }
                  {...form.register("weddingDate")}
                />
                {form.formState.errors.weddingDate ? (
                  <p
                    className="wedding-setup-error"
                    id="wedding-date-error"
                    role="alert"
                  >
                    {form.formState.errors.weddingDate.message}
                  </p>
                ) : null}
              </div>

              <div className="wedding-setup-preview" aria-live="polite">
                <div className="wedding-setup-preview-kicker">
                  <span />
                  <span>Together begins forever.</span>
                  <span />
                </div>
                <p className="wedding-setup-couple-names">
                  <span>{brideName}</span>
                  <span className="wedding-setup-ampersand">&amp;</span>
                  <span>{groomName}</span>
                </p>
                <p className="wedding-setup-preview-date">
                  <CalendarDays size={15} aria-hidden="true" />
                  <span>{formatWeddingDate(values.weddingDate || "")}</span>
                </p>
              </div>

              <button
                className="wedding-setup-submit"
                type="submit"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting
                  ? "Saving your wedding…"
                  : "Create My Wedding"}
              </button>
              {notice ? (
                <p className="wedding-setup-notice" role="status">
                  {notice}
                </p>
              ) : null}
            </form>
          </div>
        </section>
      </main>

      <footer className="wedding-setup-footer">
        Make My Marriage · Private &amp; Personal Wedding Workspace
      </footer>
    </div>
  );
}
