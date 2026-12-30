
import { Building2, CheckCircle2, Clock3, XCircle } from "lucide-react";
import Card from "../ui/Card";
import "./VendorSummary.css";

const VendorSummary = ({ vendors = [] }) => {
  const total = vendors.length;
  const active = vendors.filter((v) => v.status === "Active").length;
  const pending = vendors.filter((v) => v.status === "Pending").length;
  const inactive = vendors.filter((v) => v.status === "Inactive").length;

  const items = [
    { label: "TOTAL VENDORS", value: total, icon: Building2, accent: "coral" },
    { label: "ACTIVE", value: active, icon: CheckCircle2, accent: "sage" },
    { label: "PENDING REVIEW", value: pending, icon: Clock3, accent: "amber" },
    { label: "INACTIVE", value: inactive, icon: XCircle, accent: "muted" }
  ];

  return (
    <div className="pf-vendor-summary">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.label}
            className={`pf-vendor-summary__item pf-vendor-summary__item--${item.accent}`}
          >
            <div className="pf-vendor-summary__icon">
              <Icon size={18} />
            </div>

            <div>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default VendorSummary;
