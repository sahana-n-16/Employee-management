
import { Link } from "react-router-dom";
import "../styles/Home.css";
import WorkfolioLogo from "../components/WorkfolioLogo";

function Home() {
  return (
    <div className="classic-home">

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg classic-navbar">
        <div className="container">

          <Link className="navbar-brand classic-brand" to="/">
            <WorkfolioLogo />
            <span className="brand-period">.</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#classicNav"
            aria-controls="classicNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="classicNav">
            <div className="navbar-nav ms-auto align-items-lg-center gap-lg-4">

              <a href="#home" className="nav-link">Home</a>
              <a href="#about" className="nav-link">About</a>
              <a href="#features" className="nav-link">Features</a>

              <Link to="/login" className="classic-login-btn">
                Login <span>→</span>
              </Link>

            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="classic-hero" id="home">
        <div className="container">
          <div className="row align-items-center">

            <div className="col-lg-6 classic-hero-content">

              <div className="classic-eyebrow">
                <span></span>
                EMPLOYEE MANAGEMENT SYSTEM
              </div>

              <h1>
                A Better Way to
                <br />
                <span>Work Together.</span>
              </h1>

              <p>
                Bringing people, processes and workplace
                management together in one seamless platform.
                Work smarter, stay organized and build
                stronger teams.
              </p>

              <div className="classic-actions">
                <Link to="/login" className="classic-primary-btn">
                  Get Started <span>→</span>
                </Link>

                <a href="#features" className="classic-outline-btn">
                  Discover Workfolio
                </a>
              </div>

              <div className="classic-caption">
                Designed for better workplace experiences.
              </div>

            </div>

            {/* Dashboard Illustration */}
            <div className="col-lg-6 classic-hero-visual">

              <div className="classic-dashboard">

                <div className="classic-dashboard-top">
                  <div className="classic-mini-logo">
                    <WorkfolioLogo showName={false} />
                  </div>

                  <span>WORKSPACE OVERVIEW</span>

                  <span className="dashboard-status">
                    ● Active
                  </span>
                </div>

                <div className="classic-dashboard-body">

                  <div className="dashboard-welcome">
                    <div>
                      <small>YOUR WORKSPACE</small>
                      <h3>Good to have you here.</h3>
                    </div>

                    <div className="dashboard-avatar">
                      <WorkfolioLogo showName={false} />
                    </div>
                  </div>

                  <div className="classic-dashboard-grid">

                    <div className="classic-info-card">
                      <span>Team Management</span>
                      <strong>Organized</strong>
                      <small>Employee records</small>
                    </div>

                    <div className="classic-info-card blue-card">
                      <span>Workplace</span>
                      <strong>Connected</strong>
                      <small>One unified platform</small>
                    </div>

                  </div>

                  <div className="dashboard-activity">

                    <div className="activity-heading">
                      <strong>Workplace Overview</strong>
                      <span>Management made simple</span>
                    </div>

                    <div className="activity-line">
                      <span></span>
                      <div>
                        <strong>Employee Management</strong>
                        <small>Organize employee information</small>
                      </div>
                    </div>

                    <div className="activity-line">
                      <span></span>
                      <div>
                        <strong>Attendance & Leave</strong>
                        <small>Manage everyday activities</small>
                      </div>
                    </div>

                    <div className="activity-line">
                      <span></span>
                      <div>
                        <strong>Role-Based Access</strong>
                        <small>Separate Admin and Employee access</small>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              <div className="classic-floating-note">
                <span className="floating-check">✓</span>

                <div>
                  <strong>Everything in one place</strong>
                  <small>A more organized workplace</small>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="classic-intro" id="about">
        <div className="container">
          <div className="row align-items-center g-5">

            <div className="col-lg-5">
              <div className="intro-label">ABOUT WORKFOLIO</div>

              <h2>
                Simplicity in management.
                <span> Excellence in teamwork.</span>
              </h2>
            </div>

            <div className="col-lg-7">
              <p>
                Workfolio is designed to make workplace
                administration easier and more organized.
                From employee information to everyday
                activities, it brings essential management
                functions together in one place.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section className="classic-features" id="features">
        <div className="container">

          <div className="classic-section-heading">
            <div className="intro-label">OUR CAPABILITIES</div>
            <h2>Everything Your Team Needs.</h2>

            <p>
              Essential tools to create a more connected
              and organized workplace.
            </p>
          </div>

          <div className="row g-4">

            <div className="col-md-6 col-lg-3">
              <div className="classic-feature-card">
                <div className="feature-index">01</div>
                <h4>Employee Management</h4>
                <p>
                  Maintain and organize employee information
                  through a centralized workspace.
                </p>
                <span className="feature-arrow">↗</span>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="classic-feature-card">
                <div className="feature-index">02</div>
                <h4>Attendance Tracking</h4>
                <p>
                  Keep employee attendance information
                  organized and accessible.
                </p>
                <span className="feature-arrow">↗</span>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="classic-feature-card">
                <div className="feature-index">03</div>
                <h4>Leave Management</h4>
                <p>
                  Simplify employee leave requests,
                  approvals and tracking.
                </p>
                <span className="feature-arrow">↗</span>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="classic-feature-card">
                <div className="feature-index">04</div>
                <h4>Role-Based Access</h4>
                <p>
                  Provide dedicated access for Admin
                  and Employee accounts.
                </p>
                <span className="feature-arrow">↗</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="classic-cta">
        <div className="container">
          <div className="classic-cta-inner">

            <div className="intro-label">
              YOUR WORKPLACE. YOUR WORKFOLIO.
            </div>

            <h2>Make Every Workday More Organized.</h2>

            <p>
              Sign in to access your personalized
              Workfolio workspace.
            </p>

            <Link to="/login" className="classic-cta-btn">
              Access Workfolio →
            </Link>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="classic-footer">
        <div className="container">
          <div className="row align-items-center gy-3">

            <div className="col-md-6">
              <Link to="/" className="footer-brand">
                Workfolio<span>.</span>
              </Link>

              <p>People first. Work better.</p>
            </div>

            <div className="col-md-6 text-md-end">
              <span>© 2026 Workfolio. All rights reserved.</span>
            </div>

          </div>
        </div>
      </footer>

    </div>
  );
}

export default Home;
