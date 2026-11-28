
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import WorkfolioLogo from "../components/WorkfolioLogo";
import { resetPassword } from "../services/authService";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError("Invalid or missing password reset token.");
      return;
    }

    if (formData.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await resetPassword({
        token,
        newPassword: formData.newPassword,
      });

      setMessage(
        typeof response === "string"
          ? response
          : response.message || "Password reset successfully."
      );

      setFormData({
        newPassword: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Password reset failed. The link may be invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">

        <div className="auth-card-header">
          <WorkfolioLogo />

          <span className="auth-kicker">
            EMPLOYEE MANAGEMENT SYSTEM
          </span>
        </div>

        <div className="auth-divider"></div>

        <div className="auth-heading-group">
          <h2 className="login-title">Reset Password</h2>

          <p className="auth-subtitle">
            Create a new password for your Workfolio account.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>

          <div className="form-group">
            <label htmlFor="newPassword">NEW PASSWORD</label>

            <div className="password-wrapper">
              <input
                id="newPassword"
                type={showPassword ? "text" : "password"}
                name="newPassword"
                placeholder="Enter your new password"
                value={formData.newPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">CONFIRM PASSWORD</label>

            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              placeholder="Confirm your new password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "RESETTING..." : "RESET PASSWORD"}
            {!loading && <span className="button-arrow">→</span>}
          </button>

        </form>

        <div className="auth-bottom">
          <p className="auth-switch">
            Remember your password?{" "}
            <Link to="/login">Back to Login</Link>
          </p>
        </div>

        <div className="auth-footer">
          © 2026 Workfolio. All rights reserved.
        </div>

      </section>
    </main>
  );
}

export default ResetPassword;
