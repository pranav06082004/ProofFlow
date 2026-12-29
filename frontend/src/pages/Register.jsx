
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import AuthLayout from "./AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      await register(formData);

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="register">
      <form className="pf-register-form" onSubmit={handleSubmit}>
        <Input
          label="Full name"
          name="name"
          type="text"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={handleChange}
          icon={User}
          required
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="you@company.com"
          value={formData.email}
          onChange={handleChange}
          icon={Mail}
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
          hint="Use at least 8 characters."
          required
          minLength={8}
        />

        {error && (
          <div className="pf-register-message pf-register-message--error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="pf-register-message pf-register-message--success" role="status">
            {success}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="large"
          loading={loading}
          className="pf-register-submit"
        >
          <span>{loading ? "Creating account..." : "Create account"}</span>
          {!loading && <ArrowRight size={17} />}
        </Button>
      </form>

      <div className="pf-register-login">
        <span>Already have an account?</span>
        <Link to="/login">Sign in</Link>
      </div>
    </AuthLayout>
  );
};

export default Register;
