
import {
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileText,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import "./Landing.css";

const features = [
  {
    icon: Building2,
    number: "01",
    title: "Vendor management",
    description:
      "Keep vendor information organised in one central directory. Access important contact and compliance details whenever you need them."
  },
  {
    icon: FileCheck2,
    number: "02",
    title: "Document management",
    description:
      "Bring compliance documents together, track their review status and keep important records easy to find."
  },
  {
    icon: CalendarClock,
    number: "03",
    title: "Expiry monitoring",
    description:
      "Stay ahead of document expiry dates with a clear overview of upcoming renewals and records requiring attention."
  }
];

const Landing = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="pf-landing">
      <nav className="pf-landing__nav">
        <Link to="/" className="pf-landing__brand" onClick={closeMenu}>
          <span className="pf-landing__brand-icon">
            <ShieldCheck size={21} />
          </span>
          <span>ProofFlow<span className="pf-landing__brand-dot">.</span></span>
        </Link>

        <button
          type="button"
          className="pf-landing__menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="pf-landing-navigation"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div
          id="pf-landing-navigation"
          className={`pf-landing__nav-links ${menuOpen ? "is-open" : ""}`}
        >
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>

          <div className="pf-landing__nav-actions">
            <Link to="/login" className="pf-landing__login" onClick={closeMenu}>
              Log in
            </Link>
            <Link
              to="/register"
              className="pf-landing__button pf-landing__button--small"
              onClick={closeMenu}
            >
              Get started <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </nav>

      <section className="pf-landing__hero">
        <div className="pf-landing__hero-copy">
          <div className="pf-landing__eyebrow">
            <span />
            VENDOR COMPLIANCE, REIMAGINED
          </div>

          <h1>
            Keep every document.
            <br />
            <span>Stay ahead of</span>
            <br />
            every deadline.
          </h1>

          <p className="pf-landing__hero-description">
            A clearer way to manage vendor relationships, organise compliance
            documents and stay on top of important expiry dates.
          </p>

          <div className="pf-landing__hero-actions">
            <Link to="/register" className="pf-landing__button">
              Get started <ArrowRight size={17} />
            </Link>

            <Link to="/login" className="pf-landing__text-link">
              Already have an account? Log in
            </Link>
          </div>

          <div className="pf-landing__hero-footnote">
            <ShieldCheck size={16} />
            One organised workspace for vendor compliance.
          </div>
        </div>

        <div className="pf-landing__visual">
          <div className="pf-landing__visual-glow" />

          <div className="pf-preview">
            <div className="pf-preview__topbar">
              <div className="pf-preview__brand">
                <span><ShieldCheck size={15} /></span>
                PROOFFLOW
              </div>
              <div className="pf-preview__profile">PF</div>
            </div>

            <div className="pf-preview__content">
              <div className="pf-preview__heading">
                <div>
                  <span>WORKSPACE OVERVIEW</span>
                  <h3>Good morning.</h3>
                </div>
                <span className="pf-preview__date">DEC 2026</span>
              </div>

              <div className="pf-preview__stats">
                <div>
                  <span>VENDORS</span>
                  <strong>48</strong>
                  <small>Registered</small>
                </div>
                <div>
                  <span>DOCUMENTS</span>
                  <strong>186</strong>
                  <small>Records tracked</small>
                </div>
                <div className="pf-preview__stat-warning">
                  <span>EXPIRING SOON</span>
                  <strong>12</strong>
                  <small>Need attention</small>
                </div>
              </div>

              <div className="pf-preview__section-heading">
                <strong>Document overview</strong>
                <span>DEMO PREVIEW</span>
              </div>

              <div className="pf-preview__compliance">
                <div className="pf-preview__ring">
                  <div>
                    <strong>72%</strong>
                    <span>COMPLIANT</span>
                  </div>
                </div>

                <div className="pf-preview__legend">
                  <span><i className="is-sage" /> Verified <b>72%</b></span>
                  <span><i className="is-amber" /> Expiring <b>18%</b></span>
                  <span><i className="is-coral" /> Expired <b>10%</b></span>
                </div>
              </div>

              <div className="pf-preview__section-heading">
                <strong>Upcoming expirations</strong>
                <span>VIEW ALL</span>
              </div>

              <div className="pf-preview__document">
                <span className="pf-preview__file"><FileText size={16} /></span>
                <div>
                  <strong>Business Registration</strong>
                  <small>Apex Technologies</small>
                </div>
                <span className="pf-preview__expiry">04 JAN</span>
              </div>

              <div className="pf-preview__document">
                <span className="pf-preview__file"><FileText size={16} /></span>
                <div>
                  <strong>Insurance Certificate</strong>
                  <small>Northstar Logistics</small>
                </div>
                <span className="pf-preview__expiry">08 JAN</span>
              </div>
            </div>
          </div>

          <div className="pf-landing__floating-note">
            <span><CheckCircle2 size={18} /></span>
            <div>
              <strong>Stay organised.</strong>
              <small>Keep compliance in sight.</small>
            </div>
          </div>

          <div className="pf-landing__floating-date">
            <Clock3 size={17} />
            <span>Never miss a deadline</span>
          </div>
        </div>
      </section>

      <section className="pf-landing__trust">
        <span>ONE WORKSPACE</span>
        <i />
        <span>VENDOR RECORDS</span>
        <i />
        <span>DOCUMENT TRACKING</span>
        <i />
        <span>EXPIRY AWARENESS</span>
      </section>

      <section className="pf-landing__features" id="features">
        <div className="pf-landing__section-heading">
          <div>
            <p className="pf-landing__eyebrow">WHAT PROOFFLOW BRINGS TOGETHER</p>
            <h2>Less chasing.<br /><span>More clarity.</span></h2>
          </div>

          <p>
            The essential pieces of vendor compliance, brought together
            in one focused workspace.
          </p>
        </div>

        <div className="pf-landing__feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="pf-landing__feature" key={feature.number}>
                <div className="pf-landing__feature-top">
                  <span className="pf-landing__feature-icon">
                    <Icon size={22} />
                  </span>
                  <span>{feature.number}</span>
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="pf-landing__feature-line" />
              </article>
            );
          })}
        </div>
      </section>

      <section className="pf-landing__process" id="how-it-works">
        <div className="pf-landing__process-copy">
          <p className="pf-landing__eyebrow">A MORE ORGANISED WORKFLOW</p>
          <h2>Everything important.<br /><span>Within reach.</span></h2>
          <p>
            Keep vendor information and compliance records together.
            Review document statuses and identify approaching expiry dates
            from a single workspace.
          </p>

          <Link to="/register" className="pf-landing__button">
            Explore ProofFlow <ArrowRight size={17} />
          </Link>
        </div>

        <div className="pf-landing__process-steps">
          <div>
            <span>01</span>
            <div>
              <h3>Organise your vendors</h3>
              <p>Maintain a central directory of vendor information.</p>
            </div>
          </div>

          <div>
            <span>02</span>
            <div>
              <h3>Keep documents together</h3>
              <p>Bring important compliance records into one place.</p>
            </div>
          </div>

          <div>
            <span>03</span>
            <div>
              <h3>Stay ahead of expiry</h3>
              <p>Identify documents that need attention or renewal.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pf-landing__cta">
        <div>
          <p className="pf-landing__eyebrow">YOUR COMPLIANCE WORKSPACE STARTS HERE</p>
          <h2>Bring clarity to<br />vendor compliance.</h2>
        </div>

        <Link to="/register" className="pf-landing__button pf-landing__button--light">
          Get started <ArrowRight size={17} />
        </Link>
      </section>

      <footer className="pf-landing__footer">
        <Link to="/" className="pf-landing__brand">
          <span className="pf-landing__brand-icon">
            <ShieldCheck size={19} />
          </span>
          <span>ProofFlow<span className="pf-landing__brand-dot">.</span></span>
        </Link>

        <p>Vendor compliance, made clearer.</p>

        <div>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
          <span>© {new Date().getFullYear()} ProofFlow</span>
        </div>
      </footer>
    </main>
  );
};

export default Landing;
