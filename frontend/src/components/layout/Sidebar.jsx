
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Files,
  LogOut,
  ShieldCheck,
  ArrowUpRight
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css";

const navigationItems = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard
  },
  {
    label: "Vendors",
    path: "/vendors",
    icon: Building2
  },
  {
    label: "Documents",
    path: "/documents",
    icon: Files
  }
];

const Sidebar = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
  logout();
  onNavigate?.();
  window.location.replace("/");
};

  return (
    <aside
      id="pf-sidebar"
      className="pf-sidebar"
      aria-label="Main navigation"
    >
      <div className="pf-sidebar__brand">
        <div className="pf-sidebar__brand-mark">
          <ShieldCheck size={23} strokeWidth={2.2} />
        </div>

        <div>
          <h2>ProofFlow<span>.</span></h2>
          <p>COMPLIANCE WORKSPACE</p>
        </div>
      </div>

      <div className="pf-sidebar__section">
        <p className="pf-sidebar__section-label">
          WORKSPACE
        </p>

        <nav className="pf-sidebar__nav" aria-label="Workspace pages">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={onNavigate}
                className={({ isActive }) =>
                  `pf-sidebar__link ${
                    isActive ? "is-active" : ""
                  }`
                }
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>

                {item.path === "/dashboard" && (
                  <ArrowUpRight
                    className="pf-sidebar__link-arrow"
                    size={14}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pf-sidebar__bottom">
        <div className="pf-sidebar__account">
          <div className="pf-sidebar__avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="pf-sidebar__user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role || "Vendor"}</span>
          </div>
        </div>

        <button
          type="button"
          className="pf-sidebar__logout"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

        <p className="pf-sidebar__version">
          PROOFFLOW · WORKSPACE
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
