import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  HandCoins,
  Heart,
  MapPin,
  ReceiptText,
  Sparkles,
  UsersRound,
  WalletCards,
} from "lucide-react";
import Image from "next/image";
import { WeddingCountdown } from "@/components/dashboard/wedding-countdown";
import {
  LandingNavigation,
  type LandingAuthState,
} from "@/components/marketing/landing-navigation";

const highlights = [
  {
    title: "Multiple Wedding Functions",
    text: "Coordinating dates, venues, and schedules from Roka and Haldi to Reception.",
    icon: CalendarDays,
    tone: "wine",
  },
  {
    title: "Invited Guests & RSVPs",
    text: "Tracking family groups and attendance that differ for each ceremony.",
    icon: UsersRound,
    tone: "sage",
  },
  {
    title: "Budgets & Expenses",
    text: "Knowing what has been allocated, spent, and left across categories.",
    icon: WalletCards,
    tone: "champagne",
  },
  {
    title: "Tasks & Deadlines",
    text: "Remembering priorities and preparations without last-minute stress.",
    icon: ClipboardCheck,
    tone: "wine",
  },
  {
    title: "Contributions & Financial Records",
    text: "Organising family and gift contributions cleanly and separately from wedding expenses.",
    icon: HandCoins,
    tone: "sage",
    wide: true,
  },
];

const features = [
  {
    title: "Wedding Events",
    text: "Plan every celebration, from Engagement and Haldi to Mehendi, Sangeet, Wedding, and Reception.",
    icon: CalendarDays,
    tone: "wine",
    preview: (
      <div className="mini-list">
        <div>
          <span>Haldi Morning</span>
          <span>10 Dec · 10:00 AM</span>
        </div>
        <div>
          <span>Sangeet Night</span>
          <span>11 Dec · 7:30 PM</span>
        </div>
        <div className="mini-highlight">
          <span>Wedding Ceremony</span>
          <span>12 Dec · 5:00 PM</span>
        </div>
      </div>
    ),
  },
  {
    title: "Guest Management",
    text: "Keep your guest list organised, group family members, and track attendance for individual wedding functions.",
    icon: UsersRound,
    tone: "sage",
    preview: (
      <div className="guest-preview">
        <div className="preview-row">
          <span>Total Invited</span>
          <strong>250 Guests</strong>
        </div>
        <div className="guest-progress">
          <span />
          <span />
        </div>
        <div className="preview-row guest-labels">
          <span>180 Confirmed</span>
          <span>70 Awaiting</span>
        </div>
      </div>
    ),
  },
  {
    title: "Tasks and Checklist",
    text: "Stay on top of every important responsibility, deadline, and preparation.",
    icon: CheckCircle2,
    tone: "champagne",
    preview: (
      <div className="mini-list task-preview">
        <div>
          <span className="task-done">Finalise wedding venue</span>
          <span className="pill done">Done</span>
        </div>
        <div>
          <span>Confirm caterer</span>
          <span className="pill priority">High</span>
        </div>
      </div>
    ),
  },
  {
    title: "Budget Management",
    text: "Plan your wedding budget, record expenses, and understand where your money is going.",
    icon: WalletCards,
    tone: "wine",
    preview: (
      <div className="budget-preview">
        <div className="preview-row">
          <span>Total Budget</span>
          <strong>₹10,00,000</strong>
        </div>
        <div className="budget-progress">
          <span />
        </div>
        <div className="preview-row">
          <span>Spent: ₹4,25,000</span>
          <span>Left: ₹5,75,000</span>
        </div>
      </div>
    ),
  },
  {
    title: "Expense Tracking",
    text: "Record wedding expenses and organise spending by category or wedding function.",
    icon: ReceiptText,
    tone: "champagne",
    preview: (
      <div className="mini-list">
        <div>
          <span>Venue & Mandap</span>
          <span>₹2,10,000</span>
        </div>
        <div>
          <span>Catering & Hospitality</span>
          <span>₹1,25,000</span>
        </div>
      </div>
    ),
  },
  {
    title: "Contributions",
    text: "Keep track of contributions separately from wedding expenses.",
    icon: HandCoins,
    tone: "sage",
    preview: (
      <div className="mini-list">
        <div>
          <span>Total Received</span>
          <strong>₹3,50,000</strong>
        </div>
        <div>
          <span>Sharma Family</span>
          <span>+₹2,00,000</span>
        </div>
      </div>
    ),
  },
];

const steps = [
  {
    title: "Create Your Account",
    text: "Get started with your personal Make My Marriage account.",
  },
  {
    title: "Set Up Your Wedding",
    text: "Add your names, wedding date, location, and celebrations.",
  },
  {
    title: "Plan Every Detail",
    text: "Organise events, guests, budgets, tasks, and expenses from one place.",
  },
];

const faqs = [
  {
    question: "What is Make My Marriage?",
    answer:
      "Make My Marriage is a dedicated wedding planning workspace designed for Indian couples to organise their wedding functions, guest lists, RSVPs, tasks, budgets, expenses, and contributions in one calm, structured place.",
  },
  {
    question: "Who can use Make My Marriage?",
    answer:
      "Make My Marriage is built for couples—the bride and groom—who want a personal, easy-to-use space to plan their wedding without juggling spreadsheets and scattered chat threads.",
  },
  {
    question: "Can I manage multiple wedding functions?",
    answer:
      "Yes. Plan Engagement or Roka, Haldi, Mehendi, Sangeet, Wedding, Reception, and add custom functions that are unique to your family traditions.",
  },
  {
    question: "Can I organise guests for individual events?",
    answer:
      "Yes. Guest lists and RSVP statuses can be managed separately for each function, since attendance often differs across ceremonies.",
  },
  {
    question: "Can I track my wedding budget and expenses?",
    answer:
      "Set your overall wedding budget, record expenses by category or function, see your remaining balance in Indian Rupees, and keep family contributions in a separate record.",
  },
  {
    question: "Can I update my wedding details later?",
    answer:
      "Of course. Your wedding date, location, functions, guest counts, and budgets can all be updated as your plans evolve.",
  },
  {
    question: "Is Make My Marriage suitable for Indian weddings?",
    answer:
      "Yes. Multi-day celebrations, per-event guest lists, Indian Rupee formatting, and separate contribution tracking are all designed with Indian weddings in mind.",
  },
];

function SectionHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

export function LandingPage({ authState }: { authState: LandingAuthState }) {
  const destination =
    authState === "dashboard" ? "/dashboard" : "/wedding-setup";
  const primaryActionLabel =
    authState === "anonymous" ? "Start Planning" : "Continue Planning";
  const accountActionLabel =
    authState === "dashboard" ? "Dashboard" : "Set Up Wedding";

  return (
    <>
      <LandingNavigation authState={authState} />
      <main>
        <section className="hero-section" id="home">
          <div className="hero-grid page-width">
            <div className="hero-copy">
              <div className="eyebrow">
                <span />
                Every Moment, Beautifully Planned.
              </div>
              <h1>
                <span className="hero-title-line">Your Dream</span>
                <span className="hero-title-line hero-title-second">
                  <span className="hero-title-modern">Wedding,</span>{" "}
                  <span className="hero-title-script">
                    Beautifully Planned.
                  </span>
                </span>
              </h1>
              <p className="hero-description">
                From the first celebration to the final farewell, organise every
                detail of your Indian wedding in one beautiful place.
              </p>
              <div className="hero-actions">
                {authState !== "loading" && (
                  <a
                    className="button button-primary button-large"
                    href={authState === "anonymous" ? "/signup" : destination}
                  >
                    {primaryActionLabel} <ArrowRight size={17} />
                  </a>
                )}
                <a
                  className="button button-secondary button-large"
                  href="#features"
                >
                  Explore Features
                </a>
              </div>
              <p className="hero-note">
                <Check size={17} />
                Everything your wedding needs, thoughtfully organised.
              </p>
            </div>
            <div className="hero-image-frame">
              <Image
                src="/images/landing-mandap.jpg"
                alt="Heritage Indian wedding mandap overlooking a calm lake at golden hour, decorated with ivory jasmine and deep wine florals"
                width={1600}
                height={1200}
                sizes="(max-width: 760px) calc(100vw - 36px), 620px"
                priority
              />
            </div>
          </div>
        </section>

        <section className="details-section section-band">
          <div className="details-grid page-width">
            <div className="details-intro">
              <h2>One Wedding. A Thousand Little Details.</h2>
              <p>
                Wedding planning should be exciting, not overwhelming. Instead
                of scattering plans across WhatsApp threads, spreadsheets, and
                notebooks, bring every celebration into calm order.
              </p>
              <div className="personal-space-card">
                <div className="personal-space-title">
                  <Sparkles size={19} />
                  <strong>
                    Meet Make My Marriage — your personal wedding planning
                    space.
                  </strong>
                </div>
                <p>
                  Built for Indian couples to manage every function, guest RSVP,
                  task, budget, expense, and contribution together in one serene
                  workspace.
                </p>
              </div>
            </div>
            <div className="highlights-grid">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    className={`highlight-card ${item.wide ? "highlight-wide" : ""}`}
                    key={item.title}
                  >
                    <span className={`icon-badge ${item.tone}`}>
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="features-section page-width" id="features">
          <SectionHeading
            title="Everything You Need to Plan Your Perfect Wedding."
            text="All your wedding details, organised beautifully in one place."
          />
          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article className="feature-card" key={feature.title}>
                  <div className="feature-card-copy">
                    <div className="feature-title-row">
                      <span className={`icon-badge small ${feature.tone}`}>
                        <Icon size={19} />
                      </span>
                      <h3>{feature.title}</h3>
                    </div>
                    <p>{feature.text}</p>
                  </div>
                  {feature.preview}
                </article>
              );
            })}
          </div>
        </section>

        <section className="overview-section section-band">
          <div className="page-width">
            <SectionHeading
              title="Your Entire Wedding, At One Glance."
              text="See how your wedding journey comes together in one organised workspace."
            />
            <div className="dashboard-window">
              <div className="browser-bar">
                <div className="browser-dots">
                  <i />
                  <i />
                  <i />
                </div>
                <span>app.makemymarriage.in/overview</span>
                <span className="browser-spacer" />
              </div>
              <div className="dashboard-layout">
                <aside className="dashboard-sidebar">
                  <div className="dashboard-brand">
                    <Image
                      src="/images/brand-mark.jpg"
                      alt=""
                      width={34}
                      height={34}
                      sizes="34px"
                    />
                    <span>
                      Make My
                      <br />
                      Marriage
                    </span>
                  </div>
                  <p className="dashboard-label">WORKSPACE</p>
                  <span className="dashboard-nav-item selected">
                    <CalendarDays size={16} /> Overview
                  </span>
                  <span className="dashboard-nav-item">
                    <CalendarDays size={16} /> Events
                  </span>
                  <span className="dashboard-nav-item">
                    <UsersRound size={16} /> Guest List
                  </span>
                  <span className="dashboard-nav-item">
                    <ClipboardCheck size={16} /> Tasks
                  </span>
                  <span className="dashboard-nav-item">
                    <WalletCards size={16} /> Budget & Expenses
                  </span>
                </aside>
                <div className="dashboard-main">
                  <div className="dashboard-topline">
                    <span>
                      Good morning, Ananya <span aria-hidden="true">☀️</span>
                    </span>
                    <span className="avatar">A</span>
                  </div>
                  <div className="wedding-banner">
                    <div>
                      <span className="dashboard-kicker">YOUR WEDDING</span>
                      <h3>Ananya &amp; Rohan</h3>
                      <p>
                        <CalendarDays size={14} /> 12 December 2027{" "}
                        <span>·</span>
                        <MapPin size={14} /> Udaipur
                      </p>
                    </div>
                    <WeddingCountdown weddingDate="2027-12-12" />
                  </div>
                  <div className="dashboard-stat-grid">
                    <div className="dashboard-stat">
                      <span>Wedding progress</span>
                      <strong>45%</strong>
                      <div className="stat-progress">
                        <i />
                      </div>
                      <small>18 of 40 tasks done</small>
                    </div>
                    <div className="dashboard-stat">
                      <span>Guest overview</span>
                      <strong>250</strong>
                      <small>180 Confirmed · 70 Awaiting</small>
                    </div>
                    <div className="dashboard-stat">
                      <span>Budget summary</span>
                      <strong>₹10,00,000</strong>
                      <small>Spent: ₹4,25,000</small>
                    </div>
                  </div>
                  <div className="dashboard-lower-grid">
                    <div className="dashboard-panel">
                      <div className="panel-heading">
                        <strong>Upcoming Events</strong>
                        <span>View all</span>
                      </div>
                      <div className="event-line">
                        <span className="event-date">
                          10
                          <br />
                          <small>DEC</small>
                        </span>
                        <span>
                          <strong>Mehendi</strong>
                          <small>Family celebration</small>
                        </span>
                        <span className="status-pill">Confirmed</span>
                      </div>
                      <div className="event-line">
                        <span className="event-date">
                          12
                          <br />
                          <small>DEC</small>
                        </span>
                        <span>
                          <strong>Wedding</strong>
                          <small>Main ceremony</small>
                        </span>
                        <span className="status-pill">Confirmed</span>
                      </div>
                    </div>
                    <div className="dashboard-panel">
                      <div className="panel-heading">
                        <strong>Pending Tasks</strong>
                        <span>View all</span>
                      </div>
                      <div className="pending-task">
                        <span className="task-box" />
                        <span>Confirm caterer</span>
                        <span className="priority-label">High</span>
                      </div>
                      <div className="pending-task">
                        <span className="task-box" />
                        <span>Book wedding photographer</span>
                        <span className="priority-label">High</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="steps-section page-width" id="how-it-works">
          <SectionHeading
            title="Planning Your Wedding Is That Simple."
            text="A thoughtful place for every decision, from the first plan to the final celebration."
          />
          <div className="steps-grid">
            {steps.map((step, index) => (
              <article className="step-card" key={step.title}>
                <span className="step-number">{index + 1}</span>
                {index < steps.length - 1 ? (
                  <span className="step-connector" aria-hidden="true" />
                ) : null}
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="story-section section-band" id="about">
          <div className="story-grid page-width">
            <div className="story-image-wrap">
              <Image
                src="/images/landing-couple.jpg"
                alt="A couple sharing a quiet, joyful moment together during their wedding celebration"
                width={1400}
                height={1000}
                sizes="(max-width: 760px) calc(100vw - 36px), 600px"
              />
              <span className="story-image-caption">
                <Heart size={16} />
                Made for your moments
              </span>
            </div>
            <div className="story-copy">
              <div className="eyebrow">
                <span />
                OUR PHILOSOPHY
              </div>
              <h2>Because Your Wedding Deserves More Than Just a Checklist.</h2>
              <p>
                From your first celebration to the day you say forever, every
                moment matters. Spend less time worrying about the arrangements
                and more time enjoying the journey.
              </p>
              <a className="text-link" href="#how-it-works">
                A calmer way to plan <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </section>

        <section className="faq-section page-width" id="faqs">
          <SectionHeading
            title="Frequently Asked Questions"
            text="A few helpful answers as you begin planning your celebration."
          />
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details
                className="faq-item"
                key={faq.question}
                open={index === 0}
              >
                <summary>
                  {faq.question}
                  <ChevronDown size={19} />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="closing-section">
          <div className="closing-content page-width">
            <div className="eyebrow">
              <span />
              EVERY MOMENT, BEAUTIFULLY PLANNED.
            </div>
            <h2>Your Beautiful Wedding Journey Starts Here.</h2>
            <p>
              Bring your plans, people, and celebrations together. Start
              creating a wedding experience that feels organised from the very
              beginning.
            </p>
            {authState !== "loading" && (
              <a
                className="button button-light button-large"
                href={authState === "anonymous" ? "/signup" : destination}
              >
                {authState === "anonymous"
                  ? "Create Your Wedding Space"
                  : "Continue Planning"}{" "}
                <ArrowRight size={17} />
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-content page-width">
          <div className="footer-brand-row">
            <a className="brand" href="#home">
              <Image
                className="brand-mark"
                src="/images/brand-mark.jpg"
                alt=""
                width={44}
                height={44}
                sizes="44px"
              />
              <span className="brand-copy">
                <span className="brand-name">Make My Marriage</span>
                <span className="brand-tagline">
                  Every Moment, Beautifully Planned.
                </span>
              </span>
            </a>
            <p>Thoughtful planning for every celebration.</p>
          </div>
          <div className="footer-column">
            <strong>Navigation</strong>
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About Us</a>
            <a href="#faqs">FAQs</a>
          </div>
          <div className="footer-column">
            <strong>Account</strong>
            {authState === "anonymous" ? (
              <>
                <a href="/login">Login</a>
                <a href="/signup">Get Started</a>
              </>
            ) : authState !== "loading" ? (
              <a href={destination}>{accountActionLabel}</a>
            ) : null}
          </div>
        </div>
        <div className="footer-bottom page-width">
          <span>© 2026 Make My Marriage. All rights reserved.</span>
          <span>
            Made with care for your celebration <Heart size={14} />
          </span>
        </div>
      </footer>
    </>
  );
}
