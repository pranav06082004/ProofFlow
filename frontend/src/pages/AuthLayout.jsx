
import { ShieldCheck, FileCheck2, Clock3, ArrowUpRight } from "lucide-react";
import "./AuthLayout.css";

const AuthLayout = ({ children, mode = "login" }) => {
  const isLogin = mode === "login";

  return (
    <main className="pf-auth">
      <section className="pf-auth__visual">
        <div className="pf-auth__brand">
          <div className="pf-auth__brand-mark">
            <ShieldCheck size={24} />
          </div>
          <span>ProofFlow<span className="pf-auth__brand-dot">.</span></span>
        </div>

        <div className="pf-auth__visual-content">
          <p className="pf-auth__eyebrow">
            VENDOR COMPLIANCE, REIMAGINED
          </p>

          <h1>
            Stay ahead of
            <br />
            <span>every expiry.</span>
          </h1>

          <p className="pf-auth__description">
            One workspace for vendor documents, compliance
            tracking and the deadlines that matter.
          </p>

          <div className="pf-auth__feature-list">
            <div>
              <FileCheck2 size={18} />
              <span>Organised document records</span>
            </div>
            <div>
              <Clock3 size={18} />
              <span>Expiry tracking and visibility</span>
            </div>
            <div>
              <ShieldCheck size={18} />
              <span>Secure compliance workspace</span>
            </div>
          </div>
        </div>

        <div className="pf-auth__visual-footer">
          <span>BUILT FOR BETTER COMPLIANCE</span>
          <ArrowUpRight size={16} />
        </div>

        <div className="pf-auth__visual-decoration" aria-hidden="true">
          <div className="pf-auth__orbit pf-auth__orbit--one" />
          <div className="pf-auth__orbit pf-auth__orbit--two" />
          <div className="pf-auth__decoration-dot" />
        </div>
      </section>

      <section className="pf-auth__form-section">
        <div className="pf-auth__form-container">
          <div className="pf-auth__mobile-brand">
            <ShieldCheck size={22} />
            <span>ProofFlow.</span>
          </div>

          <div className="pf-auth__form-heading">
            <p className="pf-auth__form-eyebrow">
              {isLogin ? "WELCOME BACK" : "GET STARTED"}
            </p>

            <h2>
              {isLogin ? "Sign in to your workspace." : "Create your account."}
            </h2>

            <p>
              {isLogin
                ? "Enter your details to access your compliance workspace."
                : "Join ProofFlow and bring your vendor compliance into focus."}
            </p>
          </div>

          {children}

          <p className="pf-auth__security-note">
            <ShieldCheck size={14} />
            Your workspace is protected with secure authentication.
          </p>
        </div>

        <div className="pf-auth__copyright">
          © 2026 PROOFFLOW. ALL RIGHTS RESERVED.
        </div>
      </section>
    </main>
  );
};

export default AuthLayout;
