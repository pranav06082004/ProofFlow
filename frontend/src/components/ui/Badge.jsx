
import "./Badge.css";

const Badge = ({
  children,
  variant = "neutral",
  size = "medium",
  dot = false,
  className = ""
}) => {
  return (
    <span
      className={`pf-badge pf-badge--${variant} pf-badge--${size} ${className}`}
    >
      {dot && <span className="pf-badge__dot" />}
      {children}
    </span>
  );
};

export default Badge;
