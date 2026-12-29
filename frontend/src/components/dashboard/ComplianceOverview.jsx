
import { ShieldCheck } from "lucide-react";
import Card from "../ui/Card";
import "./ComplianceOverview.css";

const ComplianceOverview = ({
  compliant = 72,
  expiring = 18,
  expired = 10
}) => {
  const total = compliant + expiring + expired;

  const compliantWidth = total ? (compliant / total) * 100 : 0;
  const expiringWidth = total ? (expiring / total) * 100 : 0;
  const expiredWidth = total ? (expired / total) * 100 : 0;

  return (
    <Card className="pf-compliance">
      <div className="pf-compliance__header">
        <div>
          <p className="pf-compliance__eyebrow">DOCUMENT HEALTH</p>
          <h3>Compliance overview</h3>
        </div>

        <div className="pf-compliance__icon">
          <ShieldCheck size={19} />
        </div>
      </div>

      <div className="pf-compliance__score">
        <div>
          <strong>{compliant}%</strong>
          <span>Compliant</span>
        </div>

        <span className="pf-compliance__status">
          Overall status
        </span>
      </div>

      <div
        className="pf-compliance__bar"
        role="img"
        aria-label={`${compliant}% compliant, ${expiring}% expiring, ${expired}% expired`}
      >
        <span
          className="pf-compliance__segment pf-compliance__segment--compliant"
          style={{ width: `${compliantWidth}%` }}
        />
        <span
          className="pf-compliance__segment pf-compliance__segment--expiring"
          style={{ width: `${expiringWidth}%` }}
        />
        <span
          className="pf-compliance__segment pf-compliance__segment--expired"
          style={{ width: `${expiredWidth}%` }}
        />
      </div>

      <div className="pf-compliance__legend">
        <div>
          <span className="pf-compliance__dot pf-compliance__dot--compliant" />
          <span>Compliant</span>
          <strong>{compliant}%</strong>
        </div>

        <div>
          <span className="pf-compliance__dot pf-compliance__dot--expiring" />
          <span>Expiring</span>
          <strong>{expiring}%</strong>
        </div>

        <div>
          <span className="pf-compliance__dot pf-compliance__dot--expired" />
          <span>Expired</span>
          <strong>{expired}%</strong>
        </div>
      </div>

      <p className="pf-compliance__note">
        Demonstration figures — live compliance data will be connected later.
      </p>
    </Card>
  );
};

export default ComplianceOverview;
