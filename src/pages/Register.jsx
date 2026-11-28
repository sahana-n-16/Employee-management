
import { useState } from "react";
import { Link } from "react-router-dom";
import WorkfolioLogo from "../components/WorkfolioLogo";
import { activateEmployee } from "../services/authService";
import "../styles/Auth.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleActivation = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    const companyEmail = form.email.value.trim();
    const invitationCode = form.invitationCode.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    const activationData = {
      companyEmail,
      invitationCode,
      password,
    };

    try {
      setLoading(true);

      const response = await activateEmployee(activationData);

      alert(
        typeof response === "string"
          ? response
          : response?.message || "Account activated successfully!"
      );

      form.reset();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data ||
        "Account activation failed. Please check your details.";

      alert(typeof message === "string" ? message : "Account activation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card register-card">
        <div className="auth-card-header">
          <WorkfolioLogo />
          <span className="auth-kicker">EMPLOYEE MANAGEMENT SYSTEM</span>
        </div>

        <div className="auth-divider"></div>

        <div className="auth-heading-group">
          <h2 className="login-title">Activate Account</h2>
          <p className="auth-subtitle">
            Enter the invitation details shared by your company.
          </p>
        </div>

        <form onSubmit={handleActivation}>
          <div className="form-group">
            <label htmlFor="email">COMPANY EMAIL</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="invitationCode">INVITATION CODE</label>
            <input
              id="invitationCode"
              name="invitationCode"
              type="text"
              placeholder="Enter your invitation code"
              autoComplete="off"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="registerPassword">CREATE PASSWORD</label>
            <div className="password-wrapper">
              <input
                id="registerPassword"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                minLength="8"
                autoComplete="new-password"
                required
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
            <div className="password-wrapper">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                minLength="8"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "ACTIVATING ACCOUNT..." : "ACTIVATE ACCOUNT"}
            {!loading && <span className="button-arrow">→</span>}
          </button>
        </form>

        <div className="auth-bottom">
          <p className="auth-switch">
            Already activated your account?{" "}
            <Link to="/login">Sign in</Link>
          </p>
        </div>

        <div className="auth-footer">
          © 2026 Workfolio. All rights reserved.
        </div>
      </section>
    </main>
  );
}

export default Register;
