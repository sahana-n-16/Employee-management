
import { useState } from "react";
import { Link } from "react-router-dom";
import WorkfolioLogo from "../components/WorkfolioLogo";
import { forgotPassword } from "../services/authService";

function ForgotPassword() {
  const [companyEmail, setCompanyEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!companyEmail.trim()) {
      setError("Please enter your company email.");
      return;
    }

    try {
      setLoading(true);

      const response = await forgotPassword({
        companyEmail: companyEmail.trim(),
      });

      setMessage(
        typeof response === "string"
          ? response
          : response.message || "If the account exists, a password reset link will be sent."
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send reset link. Please try again."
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
          <h2 className="login-title">Forgot Password?</h2>

          <p className="auth-subtitle">
            Enter your registered company email address.
            We'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>

          <div className="form-group">
            <label htmlFor="forgotEmail">
              COMPANY EMAIL
            </label>

            <input
              id="forgotEmail"
              type="email"
              placeholder="Enter your company email"
              value={companyEmail}
              onChange={(e) => {
                setCompanyEmail(e.target.value);
                setError("");
                setMessage("");
              }}
              autoComplete="email"
            />
          </div>

          {error && (
            <p className="field-error">{error}</p>
          )}

          {message && (
            <p role="status">{message}</p>
          )}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "SENDING..." : "SEND RESET LINK"}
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

export default ForgotPassword;
