
import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Files,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Plus,
  CalendarDays
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import StatCard from "../components/dashboard/StatCard";
import ComplianceOverview from "../components/dashboard/ComplianceOverview";
import ExpiryTimeline from "../components/dashboard/ExpiryTimeline";
import RecentActivity from "../components/dashboard/RecentActivity";

import "./Dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();

  const currentDate = useMemo(() => {
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date());
  }, []);

  const firstName = user?.name?.trim().split(" ")[0] || "there";

  return (
    <div className="pf-dashboard">
      <PageHeader
        eyebrow="YOUR COMPLIANCE WORKSPACE"
        title={`Good to see you, ${firstName}.`}
        description="Here's what's happening across your vendor compliance workspace."
        actions={
          <div className="pf-dashboard__header-actions">
            <span className="pf-dashboard__date">
              <CalendarDays size={15} />
              {currentDate}
            </span>

            <Link to="/vendors">
              <Button size="medium">
                <Plus size={16} />
                Add vendor
              </Button>
            </Link>
          </div>
        }
      />

      <div className="pf-dashboard__demo-notice">
        <span />
        DEMONSTRATION DATA · LIVE METRICS NOT CONNECTED
      </div>

      <section className="pf-dashboard__stats">
        <StatCard
          label="Total vendors"
          value="48"
          description="Registered vendors"
          icon={Building2}
          accent="coral"
        />

        <StatCard
          label="Total documents"
          value="186"
          description="Across all vendors"
          icon={Files}
          accent="sage"
        />

        <StatCard
          label="Expiring soon"
          value="12"
          description="Require attention"
          icon={AlertTriangle}
          accent="amber"
        />

        <StatCard
          label="Expired documents"
          value="07"
          description="Need immediate action"
          icon={XCircle}
          accent="danger"
        />
      </section>

      <section className="pf-dashboard__middle">
        <div className="pf-dashboard__compliance">
          <ComplianceOverview
            compliant={72}
            expiring={18}
            expired={10}
          />
        </div>

        <div className="pf-dashboard__expiry">
          <ExpiryTimeline />
        </div>
      </section>

      <section className="pf-dashboard__bottom">
        <RecentActivity />

        <aside className="pf-dashboard__quick-panel">
          <div className="pf-dashboard__quick-heading">
            <p>WORKSPACE SHORTCUTS</p>
            <h3>Move things forward.</h3>
          </div>

          <Link to="/vendors" className="pf-dashboard__quick-link">
            <span className="pf-dashboard__quick-icon">
              <Building2 size={19} />
            </span>

            <span>
              <strong>Manage vendors</strong>
              <small>View your vendor directory</small>
            </span>

            <ArrowRight size={16} />
          </Link>

          <Link to="/documents" className="pf-dashboard__quick-link">
            <span className="pf-dashboard__quick-icon">
              <Files size={19} />
            </span>

            <span>
              <strong>Manage documents</strong>
              <small>Review compliance records</small>
            </span>

            <ArrowRight size={16} />
          </Link>

          <div className="pf-dashboard__quick-footer">
            <span>PROOFFLOW</span>
            <span>COMPLIANCE, IN FOCUS.</span>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default Dashboard;
