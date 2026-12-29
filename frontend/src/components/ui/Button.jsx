
import "./Button.css";

const Button = ({
  children,
  variant = "primary",
  size = "medium",
  type = "button",
  disabled = false,
  loading = false,
  onClick,
  className = ""
}) => {
  return (
    <button
      type={type}
      className={`pf-button pf-button--${variant} pf-button--${size} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <span className="pf-button__loader" />}
      {children}
    </button>
  );
};

export default Button;
