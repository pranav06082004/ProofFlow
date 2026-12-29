
import { Bell, Menu, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import "./Topbar.css";

const pageInfo = {
  "/dashboard": {
    title: "Overview",
    subtitle: "Your compliance at a glance"
  },
  "/vendors": {
    title: "Vendors",
    subtitle: "Manage your vendor relationships"
  },
  "/documents": {
    title: "Documents",
    subtitle: "Track and manage compliance records"
  }
};

const Topbar = ({ onMenuClick, menuExpanded }) => {
  const location = useLocation();
  const currentPage = pageInfo[location.pathname] || pageInfo["/dashboard"];

  return (
    <header className="pf-topbar">
      <div className="pf-topbar__left">
        <button
          type="button"
          className="pf-topbar__menu"
          onClick={onMenuClick}
          aria-label={menuExpanded ? "Navigation menu open" : "Open navigation"}
          aria-expanded={menuExpanded}
          aria-controls="pf-sidebar"
        >
          <Menu size={21} />
        </button>

        <div>
          <h2>{currentPage.title}</h2>
          <p>{currentPage.subtitle}</p>
        </div>
      </div>

      <div className="pf-topbar__right">
        <div
          className="pf-topbar__search"
          role="img"
          aria-label="Compliance workspace search placeholder"
          title="Workspace search is planned"
        >
          <Search size={16} />
          <span>Compliance workspace</span>
          <kbd>PF</kbd>
        </div>

        <div
          className="pf-topbar__notification"
          role="img"
          aria-label="Notifications feature planned"
          title="Notifications are planned"
        >
          <Bell size={19} />
          <span />
        </div>

        <div className="pf-topbar__date">
          PROOFFLOW / 2026
        </div>
      </div>
    </header>
  );
};

export default Topbar;
