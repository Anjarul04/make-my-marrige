import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="auth-brand" href="/" aria-label="Make My Marriage home">
      <span className="auth-brand-icon">
        <Heart
          size={compact ? 17 : 19}
          fill="currentColor"
          aria-hidden="true"
        />
      </span>
      <span className="auth-brand-copy">
        <strong>Make My Marriage</strong>
        <small>Every Moment, Beautifully Planned.</small>
      </span>
    </Link>
  );
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="auth-screen">
      <header className="auth-mobile-header">
        <Brand compact />
      </header>

      <aside className="auth-editorial" aria-label="Make My Marriage">
        <Image
          className="auth-editorial-image"
          src="/images/landing-couple.jpg"
          alt="An Indian couple celebrating their wedding together"
          fill
          priority
          sizes="(min-width: 1024px) 46vw, 100vw"
        />
        <div className="auth-editorial-overlay" aria-hidden="true" />
        <div className="auth-editorial-frame">
          <Brand />
          <div className="auth-editorial-message">
            <span aria-hidden="true" />
            <p>Your wedding journey, beautifully organised in one place.</p>
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-title">
          <header className="auth-card-heading">
            <h1 id="auth-title">{title}</h1>
            <p>{description}</p>
          </header>
          {children}
          <footer className="auth-card-footer">{footer}</footer>
        </section>
      </main>
    </div>
  );
}
