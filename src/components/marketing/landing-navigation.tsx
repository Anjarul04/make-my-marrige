import Image from "next/image";

const links = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About Us", href: "#about" },
  { label: "FAQs", href: "#faqs" },
];

export function LandingNavigation() {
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
          <a className="login-link" href="/login">
            Login
          </a>
          <a className="button button-primary header-cta" href="/signup">
            Get Started
          </a>
        </div>
      </div>
    </header>
  );
}
