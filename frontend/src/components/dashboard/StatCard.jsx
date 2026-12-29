import { ArrowUpRight } from "lucide-react";
import Card from "../ui/Card";
import "./StatCard.css";

const StatCard = ({
  label,
  value,
  description,
  icon: Icon,
  accent = "coral",
  trend
}) => {
  return (
    <Card className={`pf-stat-card pf-stat-card--${accent}`}>
      <div className="pf-stat-card__top">
        <span className="pf-stat-card__label">{label}</span>

        <div className="pf-stat-card__icon">
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <div className="pf-stat-card__value">{value}</div>

      <div className="pf-stat-card__footer">
        <span>{description}</span>

        {trend && (
          <span className="pf-stat-card__trend">
            <ArrowUpRight size={13} />
            {trend}
          </span>
        )}
      </div>
    </Card>
  );
};

export default StatCard;