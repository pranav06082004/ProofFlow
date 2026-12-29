
import { useId } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import "./Input.css";

const Input = ({
  label,
  name,
  type = "text",
  placeholder = "",
  value,
  onChange,
  error,
  hint,
  required = false,
  disabled = false,
  icon: Icon,
  ...props
}) => {
  const generatedId = useId();
  const inputId = props.id || generatedId;

  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType =
    isPassword && showPassword ? "text" : type;

  return (
    <div className="pf-input-group">
      {label && (
        <label className="pf-input-label" htmlFor={inputId}>
          {label}
          {required && <span className="pf-input-required"> *</span>}
        </label>
      )}

      <div
        className={`pf-input-wrapper ${error ? "has-error" : ""}`}
      >
        {Icon && (
          <Icon className="pf-input-icon" size={17} />
        )}

        <input
          {...props}
          id={inputId}
          name={name}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={
            error
              ? `${inputId}-error`
              : hint
                ? `${inputId}-hint`
                : undefined
          }
          className={`pf-input ${Icon ? "has-icon" : ""}`}
        />

        {isPassword && (
          <button
            type="button"
            className="pf-input-password-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="pf-input-error">
          {error}
        </p>
      )}

      {!error && hint && (
        <p id={`${inputId}-hint`} className="pf-input-hint">
          {hint}
        </p>
      )}
    </div>
  );
};

export default Input;
