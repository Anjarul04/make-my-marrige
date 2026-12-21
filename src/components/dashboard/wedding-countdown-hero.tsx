"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Pencil } from "lucide-react";

type WeddingCountdownHeroProps = {
  brideName: string;
  groomName: string;
  weddingDate: string;
  city?: string;
  country?: string;
};

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
};

function getCountdown(weddingDate: string, now: number): CountdownParts {
  const [year, month, day] = weddingDate.split("-").map(Number);
  const target = new Date(year, month - 1, day).getTime();
  const remaining = Math.max(0, target - now);
  const totalMinutes = Math.floor(remaining / 60_000);

  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60,
  };
}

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

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function WeddingCountdownHero({
  brideName,
  groomName,
  weddingDate,
  city,
  country,
}: WeddingCountdownHeroProps) {
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const location =
    [city, country].filter(Boolean).join(", ") || "Location not set";

  useEffect(() => {
    const updateCountdown = () =>
      setCountdown(getCountdown(weddingDate, Date.now()));
    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 30_000);
    return () => window.clearInterval(intervalId);
  }, [weddingDate]);

  return (
    <article
      id="wedding-countdown-hero"
      className="wedding-countdown-hero"
      aria-label={`Wedding countdown for ${brideName} and ${groomName}`}
    >
      <div className="wedding-countdown-content">
        <div className="wedding-countdown-intro">
          <div className="wedding-countdown-eyebrow">
            <span aria-hidden="true" />
            <span>THE CELEBRATION BEGINS</span>
          </div>

          <h2 className="wedding-countdown-couple">
            {brideName} &amp; {groomName}
          </h2>
          <p className="wedding-countdown-tagline">Together begins forever.</p>

          <div className="wedding-countdown-meta">
            <span>
              <CalendarDays size={18} aria-hidden="true" />
              <span>
                Wedding Date: <strong>{formatWeddingDate(weddingDate)}</strong>
              </span>
            </span>
            <span>
              <MapPin size={18} aria-hidden="true" />
              <span>
                Wedding Location: <strong>{location}</strong>
              </span>
            </span>
          </div>
        </div>

        <div
          className="wedding-countdown-strip"
          aria-label={
            countdown
              ? `${countdown.days} days, ${countdown.hours} hours, and ${countdown.minutes} minutes to go`
              : "Wedding countdown loading"
          }
        >
          <div className="wedding-countdown-headline">
            <strong>{countdown?.days ?? "—"}</strong>
            <span>DAYS TO GO</span>
          </div>
          <div className="wedding-countdown-clock" aria-hidden="true">
            <div>
              <strong>{countdown ? countdown.days : "—"}</strong>
              <span>DAYS</span>
            </div>
            <i />
            <div>
              <strong>{countdown ? pad(countdown.hours) : "—"}</strong>
              <span>HOURS</span>
            </div>
            <i />
            <div>
              <strong>{countdown ? pad(countdown.minutes) : "—"}</strong>
              <span>MINUTES</span>
            </div>
          </div>
        </div>

        <div className="wedding-countdown-actions">
          <Link
            className="wedding-countdown-primary"
            href="#wedding-countdown-hero"
          >
            <span>View Wedding Details</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <button
            className="wedding-countdown-secondary"
            type="button"
            disabled
            title="Wedding editing is not available yet"
          >
            <Pencil size={18} aria-hidden="true" />
            <span>Edit Wedding</span>
          </button>
        </div>
      </div>

      <div className="wedding-countdown-photo">
        <Image
          src="/images/auth-wedding-couple.jpg"
          alt="A couple celebrating together in traditional wedding attire"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 42vw"
        />
        <div className="wedding-countdown-photo-shade" aria-hidden="true" />
        <div className="wedding-countdown-photo-frame" aria-hidden="true" />
      </div>
    </article>
  );
}
