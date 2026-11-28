
import { useState } from "react";
import WorkfolioLogo from "../components/WorkfolioLogo";
import { loginEmployee } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.identifier.trim()) {
      newErrors.identifier =
        "Please enter your company email or employment ID.";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Please enter your password.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await loginEmployee({
        identifier: formData.identifier.trim(),
        password: formData.password,
      });

      const userData = {
        id: response.id,
        fullName: response.fullName,
        companyEmail: response.companyEmail,
        employmentId: response.employmentId,
        role: response.role,
      };

      if (!["ADMIN", "EMPLOYEE"].includes(response.role)) {
        alert("Invalid user role. Please contact the administrator.");
        return;
      }

      login(userData, response.token);

      if (response.role === "ADMIN") {
        navigate("/admin-dashboard");
      } else {
        navigate("/employee-dashboard");
      }

      alert(`Welcome to Workfolio, ${response.fullName}!`);

    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data ||
        "Invalid email, employment ID or password.";

      alert(
        typeof message === "string"
          ? message
          : "Login failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card login-card">

        <div className="auth-card-header">
          <WorkfolioLogo />

          <span className="auth-kicker">
            EMPLOYEE MANAGEMENT SYSTEM
          </span>
        </div>

        <div className="auth-divider"></div>

        <div className="auth-heading-group">
          <h2 className="login-title">Welcome Back</h2>

          <p className="auth-subtitle">
            Sign in to access your Workfolio workspace.
          </p>
        </div>

        <form onSubmit={handleLogin} noValidate>

          <div className="form-group">
            <label htmlFor="loginIdentifier">
              COMPANY EMAIL / EMPLOYMENT ID
            </label>

            <input
              id="loginIdentifier"
              type="text"
              name="identifier"
              placeholder="Enter your email or employment ID"
              value={formData.identifier}
              onChange={handleChange}
              autoComplete="username"
              className={errors.identifier ? "input-error" : ""}
            />

            {errors.identifier && (
              <span className="field-error">
                {errors.identifier}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="loginPassword">
              PASSWORD
            </label>

            <div className="password-wrapper">
              <input
                id="loginPassword"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                className={errors.password ? "input-error" : ""}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <span className="field-error">
                {errors.password}
              </span>
            )}
          </div>

          {/* Forgot Password */}
          <div className="forgot-password-row">
            <Link to="/forgot-password">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "SIGN IN TO WORKFOLIO"}
            {!loading && <span className="button-arrow">→</span>}
          </button>

        </form>

        <div className="auth-bottom">
          <p className="auth-switch">
            New to Workfolio?{" "}
            <Link to="/register">Create an account</Link>
          </p>

          <div className="auth-security-note">
            <span className="security-dot"></span>
            Secure employee access
          </div>
        </div>

        <div className="auth-footer">
          © 2026 Workfolio. All rights reserved.
        </div>

      </section>
    </main>
  );
}

export default Login;
