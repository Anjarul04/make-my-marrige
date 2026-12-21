"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, MapPin, Timer } from "lucide-react";

type WeddingCountdownHeroProps = {
  brideName: string;
  groomName: string;
  weddingTitle?: string;
  weddingDate: string;
  city?: string;
  state?: string;
  timezone: string;
};

const timezoneLabels: Record<string, string> = {
  "Asia/Kolkata": "India Standard Time (Asia/Kolkata)",
  "Asia/Dubai": "Gulf Standard Time (Asia/Dubai)",
  "Europe/London": "Greenwich Mean Time (Europe/London)",
  "America/New_York": "Eastern Standard Time (America/New_York)",
  "America/Los_Angeles": "Pacific Standard Time (America/Los_Angeles)",
};

function formatWeddingDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const monthName = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ][month - 1];
  return `${day} ${monthName} ${year}`;
}

function getCountdownLabel(weddingDate: string, now: Date) {
  const [year, month, day] = weddingDate.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / 86_400_000,
  );

  if (diffDays > 1) return `${diffDays} days to go`;
  if (diffDays === 1) return "1 day to go";
  if (diffDays === 0) return "Celebrating today";
  if (diffDays === -1) return "Celebrated 1 day ago";
  return `Celebrated ${Math.abs(diffDays)} days ago`;
}

export function WeddingCountdownHero({
  brideName,
  groomName,
  weddingTitle,
  weddingDate,
  city,
  state,
  timezone,
}: WeddingCountdownHeroProps) {
  const [countdownLabel, setCountdownLabel] = useState("");
  const coupleNames = `${brideName} & ${groomName}`;
  const subtitle = weddingTitle?.trim() || `The Wedding of ${coupleNames}`;
  const location =
    [city, state].filter(Boolean).join(", ") || "Location not set";
  const timezoneLabel = timezoneLabels[timezone] ?? `Time zone (${timezone})`;

  useEffect(() => {
    const updateCountdown = () =>
      setCountdownLabel(getCountdownLabel(weddingDate, new Date()));
    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 60_000);
    return () => window.clearInterval(intervalId);
  }, [weddingDate]);

  return (
    <article
      className="wedding-countdown-hero"
      aria-labelledby="hero-couple-names"
    >
      <div className="wedding-countdown-ready-badge">
        <CheckCircle2 size={15} aria-hidden="true" />
        <span>Your Wedding Is Ready</span>
      </div>

      <div className="wedding-countdown-title-block">
        <svg
          className="wedding-countdown-arch"
          viewBox="0 0 96 40"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 38V27C8 12.1 25.9 2 48 2s40 10.1 40 25v11M18 38V28c0-11.1 12.8-18.5 30-18.5S78 16.9 78 28v10"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path d="M48 3v7M4 38h88" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="48" cy="16" r="3" stroke="currentColor" strokeWidth="1" />
          <circle cx="48" cy="16" r="1" fill="currentColor" />
        </svg>
        <p className="wedding-countdown-subtitle">{subtitle}</p>
        <h1 id="hero-couple-names">{coupleNames}</h1>
      </div>

      <div className="wedding-countdown-pills">
        <span className="wedding-countdown-pill">
          <CalendarDays size={17} aria-hidden="true" />
          <time dateTime={weddingDate}>{formatWeddingDate(weddingDate)}</time>
        </span>
        <span className="wedding-countdown-pill-separator" aria-hidden="true">
          ·
        </span>
        <span className="wedding-countdown-pill">
          <Timer size={17} aria-hidden="true" />
          <span aria-live="polite">
            {countdownLabel || "Calculating countdown"}
          </span>
        </span>
      </div>

      <div className="wedding-countdown-info-panel">
        <div className="wedding-countdown-info-item">
          <span className="wedding-countdown-info-icon">
            <MapPin size={16} aria-hidden="true" />
          </span>
          <span>
            <small>WEDDING CITY / LOCATION</small>
            <strong>{location}</strong>
          </span>
        </div>
        <div className="wedding-countdown-info-item wedding-countdown-timezone">
          <span className="wedding-countdown-info-icon">
            <Timer size={16} aria-hidden="true" />
          </span>
          <span>
            <small>TIME ZONE</small>
            <strong>{timezoneLabel}</strong>
          </span>
        </div>
      </div>

      <p className="wedding-countdown-footer">
        A quiet, dedicated atelier crafted for your celebration.
      </p>
    </article>
  );
}
