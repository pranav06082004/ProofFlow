
import { CalendarDays, ArrowRight, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import "./ExpiryTimeline.css";

const expiryItems = [
  {
    id: 1,
    vendor: "Apex Technologies",
    document: "Business Registration",
    date: "Jan 04, 2027",
    status: "Expiring Soon",
    variant: "warning"
  },
  {
    id: 2,
    vendor: "Northstar Logistics",
    document: "Insurance Certificate",
    date: "Jan 08, 2027",
    status: "Urgent",
    variant: "warning"
  },
  {
    id: 3,
    vendor: "Vertex Solutions",
    document: "Tax Compliance",
    date: "Jan 15, 2027",
    status: "Upcoming",
    variant: "info"
  },
  {
    id: 4,
    vendor: "BluePeak Systems",
    document: "Security Certificate",
    date: "Jan 22, 2027",
    status: "Upcoming",
    variant: "success"
  }
];

const ExpiryTimeline = () => {
  return (
    <Card className="pf-expiry">
      <div className="pf-expiry__header">
        <div>
          <p className="pf-expiry__eyebrow">ATTENTION REQUIRED</p>
          <h3>Expiry timeline</h3>
          <p>Documents approaching their expiry dates.</p>
        </div>

        <div className="pf-expiry__header-icon">
          <CalendarDays size={19} />
        </div>
      </div>

      <div className="pf-expiry__list">
        {expiryItems.map((item) => (
          <div className="pf-expiry__item" key={item.id}>
            <div className="pf-expiry__file-icon">
              <FileText size={17} />
            </div>

            <div className="pf-expiry__details">
              <strong>{item.document}</strong>
              <span>{item.vendor}</span>
            </div>

            <div className="pf-expiry__date">
              <span>{item.date}</span>
              <Badge variant={item.variant} size="small">
                {item.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      <Link to="/documents" className="pf-expiry__link">
        View all documents
        <ArrowRight size={15} />
      </Link>

      <p className="pf-expiry__note">
        Sample records for interface demonstration only.
      </p>
    </Card>
  );
};

export default ExpiryTimeline;
