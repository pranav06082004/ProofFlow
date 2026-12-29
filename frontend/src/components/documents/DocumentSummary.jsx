
import {
  Files,
  ShieldCheck,
  Clock3,
  AlertTriangle
} from "lucide-react";

import Card from "../ui/Card";
import "./DocumentSummary.css";

const DocumentSummary = ({ documents = [] }) => {
  const total = documents.length;
  const verified = documents.filter((d) => d.status === "Verified").length;
  const expiring = documents.filter((d) => d.status === "Expiring Soon").length;
  const expired = documents.filter((d) => d.status === "Expired").length;

  const items = [
    { label: "TOTAL DOCUMENTS", value: total, icon: Files, accent: "coral" },
    { label: "VERIFIED", value: verified, icon: ShieldCheck, accent: "sage" },
    { label: "EXPIRING SOON", value: expiring, icon: Clock3, accent: "amber" },
    { label: "EXPIRED", value: expired, icon: AlertTriangle, accent: "danger" }
  ];

  return (
    <div className="pf-document-summary">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.label}
            className={`pf-document-summary__item pf-document-summary__item--${item.accent}`}
          >
            <div className="pf-document-summary__icon">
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

export default DocumentSummary;
