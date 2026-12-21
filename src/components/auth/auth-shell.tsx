import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  variant: "login" | "signup";
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

function Brand() {
  return (
    <Link className="auth-brand" href="/" aria-label="Make My Marriage home">
      <span className="auth-brand-icon">
        <Heart size={18} fill="currentColor" aria-hidden="true" />
      </span>
      <span className="auth-brand-copy">
        <strong>Make My Marriage</strong>
        <small>Every Moment, Beautifully Planned.</small>
      </span>
    </Link>
  );
}

export function AuthShell({
  variant,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className={`auth-screen auth-screen--${variant}`}>
      <header className="auth-mobile-header">
        <Brand />
      </header>

      <aside className="auth-editorial" aria-label="Make My Marriage">
        <Image
          className="auth-editorial-image"
          src="/images/auth-wedding-couple.jpg"
          alt="A bride and groom walking together in a sunlit palace courtyard"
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
