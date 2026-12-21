"use client";

import { useEffect, useState } from "react";

type WeddingCountdownProps = {
  weddingDate: string;
};

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  isPast: boolean;
};

function getCountdown(weddingDate: string, now: number): CountdownParts {
  const [year, month, day] = weddingDate.split("-").map(Number);
  const target = new Date(year, month - 1, day).getTime();
  const remaining = target - now;

  if (!Number.isFinite(target) || remaining <= 0) {
    return { days: 0, hours: 0, minutes: 0, isPast: true };
  }

  const totalMinutes = Math.floor(remaining / 60_000);
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60,
    isPast: false,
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

export function WeddingCountdown({ weddingDate }: WeddingCountdownProps) {
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const updateCountdown = () =>
      setCountdown(getCountdown(weddingDate, Date.now()));
    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 60_000);
    return () => window.clearInterval(intervalId);
  }, [weddingDate]);

  return (
    <div
      className="countdown"
      aria-label={
        countdown?.isPast
          ? "Wedding day has arrived"
          : countdown
            ? `${countdown.days} days, ${countdown.hours} hours, and ${countdown.minutes} minutes until the wedding`
            : "Wedding countdown loading"
      }
    >
      <strong>
        {countdown ? (countdown.isPast ? "Today" : countdown.days) : "—"}
      </strong>
      <span>
        {countdown?.isPast
          ? "Your wedding day is here"
          : countdown
            ? `${countdown.days === 1 ? "day" : "days"} to go`
            : "Calculating days to go"}
      </span>
      {countdown && !countdown.isPast ? (
        <small>
          {countdown.hours}h {countdown.minutes}m
        </small>
      ) : null}
      <time className="visually-hidden" dateTime={weddingDate}>
        {formatWeddingDate(weddingDate)}
      </time>
    </div>
  );
}
