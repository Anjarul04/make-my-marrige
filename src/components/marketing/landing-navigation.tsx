"use client";

import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About Us", href: "#about" },
  { label: "FAQs", href: "#faqs" },
];

export type LandingAuthState =
  "loading" | "anonymous" | "wedding-setup" | "dashboard";

export function LandingNavigation({
  authState,
}: {
  authState: LandingAuthState;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const destination =
    authState === "dashboard" ? "/dashboard" : "/wedding-setup";
  const accountActionLabel =
    authState === "dashboard" ? "Dashboard" : "Set Up Wedding";

  return (
    <header className="site-header">
      <div className="site-header-inner page-width">
        <a className="brand" href="#home" aria-label="Make My Marriage home">
          <Image
            className="brand-mark"
            src="/images/brand-mark.jpg"
            alt=""
            width="48"
            height="48"
            sizes="48px"
          />
          <span className="brand-copy">
            <span className="brand-name">Make My Marriage</span>
            <span className="brand-tagline">
              Every Moment, Beautifully Planned.
            </span>
          </span>
        </a>

        <nav className="desktop-navigation" aria-label="Primary navigation">
          {links.map((link, index) => (
            <a
              className={index === 0 ? "nav-link active" : "nav-link"}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {authState === "anonymous" ? (
            <>
              <a className="login-link" href="/login">
                Login
              </a>
              <a className="button button-primary header-cta" href="/signup">
                Get Started
              </a>
            </>
          ) : authState !== "loading" ? (
            <a className="button button-primary header-cta" href={destination}>
              {accountActionLabel}
            </a>
          ) : null}
          <button
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="menu-toggle"
            onClick={() => setIsMenuOpen((open) => !open)}
            type="button"
          >
            {isMenuOpen ? (
              <X aria-hidden="true" />
            ) : (
              <Menu aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        className="mobile-navigation"
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!isMenuOpen}
      >
        {links.map((link, index) => (
          <a
            className={
              index === 0 ? "mobile-nav-link active" : "mobile-nav-link"
            }
            href={link.href}
            key={link.href}
            onClick={() => setIsMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
        {authState === "anonymous" ? (
          <div className="mobile-navigation-actions">
            <a className="button button-secondary" href="/login">
              Login
            </a>
            <a className="button button-primary" href="/signup">
              Get Started
            </a>
          </div>
        ) : authState !== "loading" ? (
          <div className="mobile-navigation-actions">
            <a className="button button-primary" href={destination}>
              {accountActionLabel}
            </a>
          </div>
        ) : null}
      </nav>
    </header>
  );
}
