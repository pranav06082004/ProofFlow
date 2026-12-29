
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import AuthLayout from "./AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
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

    try {
      setLoading(true);
      await login(formData);

      const destination =
        location.state?.from?.pathname || "/dashboard";

      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="login">
      <form className="pf-login-form" onSubmit={handleSubmit}>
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
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
          required
        />

        {error && (
          <div className="pf-login-error" role="alert">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="large"
          loading={loading}
          className="pf-login-submit"
        >
          <span>{loading ? "Signing in..." : "Sign in to workspace"}</span>
          {!loading && <ArrowRight size={17} />}
        </Button>
      </form>

      <div className="pf-login-register">
        <span>New to ProofFlow?</span>
        <Link to="/register">Create an account</Link>
      </div>
    </AuthLayout>
  );
};

export default Login;
