
import "./Card.css";

const Card = ({
  children,
  className = "",
  padding = "medium",
  hoverable = false,
  ...props
}) => {
  return (
    <div
      className={`pf-card pf-card--${padding} ${
        hoverable ? "pf-card--hoverable" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
