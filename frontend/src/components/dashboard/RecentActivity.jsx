
import {
  FileUp,
  UserPlus,
  ShieldCheck,
  RefreshCw
} from "lucide-react";

import Card from "../ui/Card";
import "./RecentActivity.css";

const activities = [
  {
    id: 1,
    icon: FileUp,
    title: "Document uploaded",
    description: "Insurance Certificate added by Apex Technologies",
    time: "Today · 09:42 AM",
    accent: "coral"
  },
  {
    id: 2,
    icon: UserPlus,
    title: "New vendor registered",
    description: "Northstar Logistics joined the workspace",
    time: "Today · 08:15 AM",
    accent: "sage"
  },
  {
    id: 3,
    icon: ShieldCheck,
    title: "Compliance status updated",
    description: "Tax Compliance marked as verified",
    time: "Yesterday · 04:30 PM",
    accent: "amber"
  },
  {
    id: 4,
    icon: RefreshCw,
    title: "Document renewal requested",
    description: "Security Certificate renewal requested",
    time: "Yesterday · 11:20 AM",
    accent: "info"
  }
];

const RecentActivity = () => {
  return (
    <Card className="pf-activity">
      <div className="pf-activity__header">
        <div>
          <p className="pf-activity__eyebrow">WORKSPACE UPDATES</p>
          <h3>Recent activity</h3>
        </div>

        <span className="pf-activity__live">
          <span />
          DEMO FEED
        </span>
      </div>

      <div className="pf-activity__list">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div className="pf-activity__item" key={activity.id}>
              <div className={`pf-activity__icon pf-activity__icon--${activity.accent}`}>
                <Icon size={17} />
              </div>

              <div className="pf-activity__content">
                <strong>{activity.title}</strong>
                <p>{activity.description}</p>
              </div>

              <span className="pf-activity__time">
                {activity.time}
              </span>
            </div>
          );
        })}
      </div>

      <p className="pf-activity__note">
        Sample activity records — live activity tracking is planned.
      </p>
    </Card>
  );
};

export default RecentActivity;
