
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authFetch } from "../services/authService";
import {
  getEmployeeCoreInformation,
  getEmployeeEmploymentHistory,
  getEmployeeFinanceDetails,
  getEmployeeProjects,
  getEmployeeSalaryComponents,
  getEmployeeSalaryStructures,
} from "../services/employeePortalService";
import { getOwnProfessionalDetails } from "../features/professional-details/professionalService";
import AttendanceLeave from "./AttendanceLeave";

import "../styles/EmployeeDashboard.css";

const personalDetailsFieldKeys = {
  "Date of Birth": "dateOfBirth",
  Gender: "gender",
  "Mobile Number": "mobileNumber",
  "Personal Email": "personalEmail",
  "Emergency Contact Name": "emergencyContactName",
  "Emergency Contact Mobile": "emergencyContactMobile",
  "Current Address Line 1": "currentAddressLine1",
  "Current Address Line 2": "currentAddressLine2",
  "Current City": "currentCity",
  "Current PIN Code": "currentPinCode",
  "Permanent Address Line 1": "permanentAddressLine1",
  "Permanent Address Line 2": "permanentAddressLine2",
  "Permanent City": "permanentCity",
  "Permanent PIN Code": "permanentPinCode",
};

const professionalDetailsFields = [
  { label: "Company Email", key: "companyEmail" },
  { label: "Date of Joining", key: "dateOfJoining" },
  { label: "Designation", key: "designation" },
  { label: "Department", key: "department" },
  { label: "Office Phone", key: "officePhone" },
  { label: "Reporting Manager", key: "reportingManager" },
  { label: "HR Name", key: "hrName" },
  { label: "Office City", key: "city" },
  { label: "Office PIN Code", key: "pinCode" },
  { label: "Office Address", key: "officeAddress" },
];

const employeePortalLoaders = {
  "Core Information": getEmployeeCoreInformation,
  "Employment History": getEmployeeEmploymentHistory,
  "Finance Details": getEmployeeFinanceDetails,
  "Salary Structure": getEmployeeSalaryStructures,
  "Salary Components": getEmployeeSalaryComponents,
  "Project Details": getEmployeeProjects,
};

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [personalDetails, setPersonalDetails] = useState(null);
  const [personalDetailsLoading, setPersonalDetailsLoading] = useState(false);
  const [personalDetailsError, setPersonalDetailsError] = useState("");
  const [professionalDetails, setProfessionalDetails] = useState(null);
  const [professionalDetailsLoading, setProfessionalDetailsLoading] = useState(false);
  const [professionalDetailsError, setProfessionalDetailsError] = useState("");
  const [employeePortalData, setEmployeePortalData] = useState(null);
  const [employeePortalLoading, setEmployeePortalLoading] = useState(false);
  const [employeePortalError, setEmployeePortalError] = useState("");

  useEffect(() => {
    if (activeSection !== "Personal Information") return undefined;

    let cancelled = false;
    const loadPersonalDetails = async () => {
      setPersonalDetailsLoading(true);
      setPersonalDetailsError("");
      try {
        const response = await authFetch("/personal-details/me");
        if (!response.ok) {
          const body = await response.text();
          let message = `Personal details could not be loaded (status ${response.status}).`;
          try {
            const parsed = JSON.parse(body);
            message = parsed.message || message;
          } catch {
            if (body) message = body;
          }
          throw new Error(message);
        }

        const details = await response.json();
        if (!cancelled) setPersonalDetails(details);
      } catch (error) {
        if (!cancelled) {
          setPersonalDetails(null);
          setPersonalDetailsError(
            error.message || "Personal details could not be loaded."
          );
        }
      } finally {
        if (!cancelled) setPersonalDetailsLoading(false);
      }
    };

    loadPersonalDetails();
    return () => {
      cancelled = true;
    };
  }, [activeSection]);

  useEffect(() => {
    const loadSection = employeePortalLoaders[activeSection];
    if (!loadSection) return undefined;

    let cancelled = false;
    const loadEmployeeSection = async () => {
      setEmployeePortalLoading(true);
      setEmployeePortalError("");
      setEmployeePortalData(null);
      try {
        const data = await loadSection();
        if (!cancelled) setEmployeePortalData(data);
      } catch (error) {
        if (!cancelled) {
          setEmployeePortalError(
            error.message || `${activeSection} could not be loaded.`
          );
        }
      } finally {
        if (!cancelled) setEmployeePortalLoading(false);
      }
    };

    loadEmployeeSection();
    return () => {
      cancelled = true;
    };
  }, [activeSection]);

  useEffect(() => {
    if (activeSection !== "Professional Information") return undefined;

    let cancelled = false;
    const loadProfessionalDetails = async () => {
      setProfessionalDetailsLoading(true);
      setProfessionalDetailsError("");
      try {
        const details = await getOwnProfessionalDetails();
        if (!cancelled) setProfessionalDetails(details);
      } catch (error) {
        if (!cancelled) {
          setProfessionalDetails(null);
          setProfessionalDetailsError(
            error.message || "Professional information could not be loaded."
          );
        }
      } finally {
        if (!cancelled) setProfessionalDetailsLoading(false);
      }
    };

    loadProfessionalDetails();
    return () => {
      cancelled = true;
    };
  }, [activeSection]);

  const employeeDropdownOptions = [
    "Core Information",
    "Personal Information",
    "Professional Information",
    "Employment History",
    "Finance Details",
    "Salary Structure",
    "Salary Components",
    "Project Details",
  ];

  const employeeSections = {
    "Core Information": [],

    "Personal Information": [
      "Date of Birth",
      "Gender",
      "Mobile Number",
      "Personal Email",
      "Emergency Contact Name",
      "Emergency Contact Mobile",
      "Current Address Line 1",
      "Current Address Line 2",
      "Current City",
      "Current PIN Code",
      "Permanent Address Line 1",
      "Permanent Address Line 2",
      "Permanent City",
      "Permanent PIN Code",
    ],

    "Professional Information": [
      "Designation",
      "Department",
      "Office Phone",
      "Reporting Manager",
      "HR Name",
      "Office City",
      "Office PIN Code",
      "Office Address",
    ],

    "Employment History": [],
    "Finance Details": [],
    "Salary Structure": [],
    "Salary Components": [],
    "Project Details": [],
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSectionClick = (section) => {
    setActiveSection(section);
    setDropdownOpen(false);
  };

  const getFieldValue = (field) => {
    const personalDetailsKey = personalDetailsFieldKeys[field];
    if (personalDetailsKey) {
      if (personalDetailsLoading) return "Loading...";
      return personalDetails?.[personalDetailsKey] ?? "Not available yet";
    }

    if (field === "Employee Name") {
      return user?.fullName || "Not available yet";
    }

    if (field === "Company Email") {
      return user?.email || "Not available yet";
    }

    return "Not available yet";
  };

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN");
  };

  const formatCurrency = (value) => {
    if (value == null) return "—";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(value));
  };

  const renderReadOnlyFields = (fields) => (
    <div className="employee-details-card">
      <div className="employee-fields-grid">
        {fields.map(([label, value]) => (
          <div className="employee-field" key={label}>
            <label>{label}</label>
            <div className="employee-field-value">{value ?? "—"}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderEmployeePortalSection = () => {
    if (employeePortalLoading) {
      return (
        <div className="alert alert-info" role="status">
          Loading {activeSection.toLowerCase()}...
        </div>
      );
    }

    if (employeePortalError) {
      return (
        <div className="alert alert-danger" role="alert">
          {employeePortalError}
        </div>
      );
    }

    if (activeSection === "Core Information") {
      if (!employeePortalData) {
        return (
          <div className="alert alert-info" role="status">
            Employee information is not available.
          </div>
        );
      }
      return renderReadOnlyFields([
        ["Employee ID", employeePortalData.employeeId],
        ["Employee Name", employeePortalData.fullName],
        ["Company Email", employeePortalData.companyEmail],
        ["Date of Joining", formatDate(employeePortalData.dateOfJoining)],
        ["Employment Status", employeePortalData.active ? "Active" : "Inactive"],
      ]);
    }

    if (activeSection === "Employment History") {
      const current = employeePortalData?.currentEmployment;
      const previous = employeePortalData?.previousEmployment || [];
      if (!current && previous.length === 0) {
        return (
          <div className="alert alert-info" role="status">
            No employment history is available yet.
          </div>
        );
      }

      return (
        <div className="employee-portal-records">
          {current && (
            <section>
              <h3>Current Employment</h3>
              {renderReadOnlyFields([
                ["Company Email", current.companyEmail],
                ["Date of Joining", formatDate(current.dateOfJoining)],
                ["Designation", current.designation],
                ["Department", current.department],
                ["Reporting Manager", current.reportingManager],
                ["Office Phone", current.officePhone],
                ["Office City", current.city],
                ["Office PIN Code", current.pinCode],
                ["Office Address", current.officeAddress],
              ])}
            </section>
          )}
          {previous.length > 0 && (
            <section>
              <h3>Previous Employment</h3>
              {previous.map((record, index) => (
                <div key={`${record.companyName}-${record.joiningDate}-${index}`}>
                  {renderReadOnlyFields([
                    ["Company", record.companyName],
                    ["Designation", record.designation],
                    ["Start Date", formatDate(record.joiningDate)],
                    ["End Date", formatDate(record.endDate)],
                  ])}
                </div>
              ))}
            </section>
          )}
        </div>
      );
    }

    if (activeSection === "Finance Details") {
      if (!employeePortalData) {
        return (
          <div className="alert alert-info" role="status">
            Finance details have not been added yet.
          </div>
        );
      }
      return renderReadOnlyFields([
        ["PAN Number", employeePortalData.panNumber],
        ["Aadhaar Number", employeePortalData.aadhaarNumber],
        ["Bank Name", employeePortalData.bankName],
        ["Bank Branch", employeePortalData.bankBranch],
        ["Account Number", employeePortalData.accountNumber],
        ["IFSC Code", employeePortalData.ifscCode],
      ]);
    }

    if (activeSection === "Salary Structure") {
      if (!employeePortalData?.length) {
        return (
          <div className="alert alert-info" role="status">
            No salary structure is available yet.
          </div>
        );
      }
      return (
        <div className="employee-portal-records">
          {employeePortalData.map((structure) => (
            <div key={structure.id}>
              {renderReadOnlyFields([
                ["Annual CTC", formatCurrency(structure.annualCtc)],
                ["Effective From", formatDate(structure.effectiveFrom)],
                ["Effective To", formatDate(structure.effectiveTo)],
                ["Status", structure.status],
              ])}
            </div>
          ))}
        </div>
      );
    }

    if (activeSection === "Salary Components") {
      if (!employeePortalData?.length) {
        return (
          <div className="alert alert-info" role="status">
            No salary components are available yet.
          </div>
        );
      }
      return (
        <div className="employee-portal-records">
          {employeePortalData.map((component, index) => (
            <div key={`${component.salaryStructureId}-${component.componentName}-${index}`}>
              {renderReadOnlyFields([
                ["Salary Structure ID", component.salaryStructureId],
                ["Component", component.componentName],
                ["Type", component.componentType],
                ["Annual Amount", formatCurrency(component.annualAmount)],
              ])}
            </div>
          ))}
        </div>
      );
    }

    if (activeSection === "Project Details") {
      if (!employeePortalData?.length) {
        return (
          <div className="alert alert-info" role="status">
            No projects are assigned to your account yet.
          </div>
        );
      }
      return (
        <div className="employee-portal-records">
          {employeePortalData.map((project) => (
            <div key={project.id}>
              {renderReadOnlyFields([
                ["Project Code", project.projectCode],
                ["Client", project.clientName],
                ["Start Date", formatDate(project.startDate)],
                ["End Date", formatDate(project.endDate)],
                ["Progress", project.progress == null ? "—" : `${project.progress}%`],
                ["Tasks", project.tasks],
                ["Responsibilities", project.responsibilities],
              ])}
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  // DASHBOARD OVERVIEW
  const renderDashboard = () => (
    <div className="dashboard-container">

      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">EMPLOYEE PORTAL</span>
          <h1>Dashboard Overview</h1>
          <p>View your employee information and work summary.</p>
        </div>

        <div className="dashboard-date">
          <i className="bi bi-calendar3"></i>
          {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>
      </div>

      <div className="employee-welcome-banner">
        <div>
          <span>WELCOME BACK</span>
          <h2>Hello, {user?.fullName || "Employee"}!</h2>
          <p>Welcome to your Workfolio Employee Dashboard.</p>
        </div>

        <div className="welcome-banner-icon">
          <i className="bi bi-person-workspace"></i>
        </div>
      </div>

      <div className="employee-summary">

        <div className="summary-card blue">
          <div className="summary-icon">
            <i className="bi bi-calendar-check"></i>
          </div>
          <div>
            <h3>My Attendance</h3>
            <h2>--</h2>
            <p>Attendance overview</p>
          </div>
        </div>

        <div className="summary-card green">
          <div className="summary-icon">
            <i className="bi bi-briefcase"></i>
          </div>
          <div>
            <h3>My Projects</h3>
            <h2>--</h2>
            <p>Assigned projects</p>
          </div>
        </div>

        <div className="summary-card purple">
          <div className="summary-icon">
            <i className="bi bi-person-vcard"></i>
          </div>
          <div>
            <h3>My Profile</h3>
            <h2>--</h2>
            <p>Profile information</p>
          </div>
        </div>

        <div className="summary-card orange">
          <div className="summary-icon">
            <i className="bi bi-clock-history"></i>
          </div>
          <div>
            <h3>Working Hours</h3>
            <h2>--</h2>
            <p>Working hours summary</p>
          </div>
        </div>

      </div>

      <div className="employee-dashboard-grid">

        <div className="employee-panel">
          <div className="panel-heading">
            <div>
              <h2>Work Overview</h2>
              <p>Your work and activity summary</p>
            </div>
            <i className="bi bi-bar-chart-line"></i>
          </div>

          <div className="employee-chart-placeholder">
            <div className="chart-icon">
              <i className="bi bi-graph-up"></i>
            </div>
            <h3>Work activity will appear here</h3>
            <p>
              Your attendance and project activity will be displayed
              when the required information is connected.
            </p>
          </div>
        </div>

        <div className="employee-panel">
          <div className="panel-heading">
            <div>
              <h2>My Profile</h2>
              <p>Your basic employee information</p>
            </div>
            <i className="bi bi-person-circle"></i>
          </div>

          <div className="profile-overview-content">
            <div className="profile-avatar-large">
              {user?.fullName?.charAt(0)?.toUpperCase() || "E"}
            </div>

            <h3>{user?.fullName || "Employee Name"}</h3>
            <span>Employee</span>
          </div>

          <div className="profile-info-row">
            <span>Employee Name</span>
            <strong>{user?.fullName || "Not available"}</strong>
          </div>

          <div className="profile-info-row">
            <span>Email Address</span>
            <strong>{user?.email || "Not available"}</strong>
          </div>

          <button
            className="profile-details-button"
            onClick={() => handleSectionClick("Core Information")}
          >
            View Core Information
            <i className="bi bi-arrow-right"></i>
          </button>
        </div>

      </div>
    </div>
  );

  // EMPLOYEE INFORMATION PAGES
  const renderEmployeeDetails = () => {
    const fields = employeeSections[activeSection];

    if (!fields) {
      return renderDashboard();
    }

    return (
      <div className="employee-details-page">

        {/* BACK TO DASHBOARD - MAIN CONTENT */}
        <button
          className="profile-details-button"
          onClick={() => handleSectionClick("Dashboard")}
        >
          <i className="bi bi-arrow-left"></i>
          Back to Dashboard
        </button>

        <div className="details-heading">
          <span className="dashboard-eyebrow">
            EMPLOYEE INFORMATION
          </span>

          <h2>{activeSection}</h2>

          <p>
            View your {activeSection.toLowerCase()} information.
          </p>
        </div>

        {employeePortalLoaders[activeSection] ? (
          renderEmployeePortalSection()
        ) : activeSection === "Professional Information" ? (
          professionalDetailsLoading ? (
            <div className="alert alert-info" role="status">
              Loading professional information...
            </div>
          ) : professionalDetailsError ? (
            <div className="alert alert-danger" role="alert">
              {professionalDetailsError}
            </div>
          ) : !professionalDetails ? (
            <div className="alert alert-info" role="status">
              Professional information has not been added yet.
            </div>
          ) : (
            <div className="employee-details-card">
              <div className="employee-fields-grid">
                {professionalDetailsFields.map(({ label, key }) => (
                  <div className="employee-field" key={key}>
                    <label>{label}</label>
                    <div className="employee-field-value">
                      {professionalDetails[key] ?? "Not available"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <>
            {activeSection === "Personal Information" && personalDetailsError && (
              <div className="alert alert-danger" role="alert">
                {personalDetailsError}
              </div>
            )}

            <div className="employee-details-card">
              <div className="employee-fields-grid">
                {fields.map((field, index) => (
                  <div className="employee-field" key={index}>
                    <label>{field}</label>

                    <div className="employee-field-value">
                      {getFieldValue(field)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

      </div>
    );
  };

  return (
    <div className="employee-dashboard">

      {/* LEFT SIDEBAR */}
      <aside className="employee-sidebar">

        <div className="employee-navbar-brand">
          <div className="brand-logo">
            <i className="bi bi-briefcase-fill"></i>
          </div>

          <div>
            <h2>Workfolio</h2>
            <span>Employee Portal</span>
          </div>
        </div>

        <div className="sidebar-menu">

          {/* DASHBOARD */}
          <button
            className={
              activeSection === "Dashboard"
                ? "sidebar-item active"
                : "sidebar-item"
            }
            onClick={() => handleSectionClick("Dashboard")}
          >
            <i className="bi bi-grid"></i>
            <span>Dashboard</span>
          </button>

          {/* ATTENDANCE & LEAVE */}
          <button
            className={
              activeSection === "Attendance"
                ? "sidebar-item active"
                : "sidebar-item"
            }
            onClick={() => handleSectionClick("Attendance")}
          >
            <i className="bi bi-calendar-check"></i>
            <span>Attendance & Leave</span>
          </button>

          {/* EMPLOYEE DROPDOWN */}
          <button
            className="sidebar-item"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <i className="bi bi-people"></i>
            <span>Employee</span>

            <i
              className={`bi ${
                dropdownOpen
                  ? "bi-chevron-up"
                  : "bi-chevron-down"
              } sidebar-arrow`}
            ></i>
          </button>

          {dropdownOpen && (
            <div className="sidebar-submenu">

              {employeeDropdownOptions.map((section) => (
                <button
                  key={section}
                  className={
                    activeSection === section
                      ? "sidebar-subitem selected"
                      : "sidebar-subitem"
                  }
                  onClick={() => handleSectionClick(section)}
                >
                  {section}
                </button>
              ))}

            </div>
          )}

        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">

          <div className="sidebar-user">
            <div className="navbar-profile-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "E"}
            </div>

            <div>
              <strong>{user?.fullName || "Employee"}</strong>
              <span>Employee</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right"></i>
            Logout
          </button>

        </div>

      </aside>

      {/* RIGHT CONTENT AREA */}
      <div className="employee-content-area">

        <header className="employee-topbar">

          <div>
            <h2>
              {activeSection === "Dashboard"
                ? "Dashboard Overview"
                : activeSection === "Attendance"
                ? "Attendance & Leave"
                : activeSection}
            </h2>

            <p>Welcome to your Workfolio Employee Portal</p>
          </div>

          <div className="topbar-profile">
            <div className="navbar-profile-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "E"}
            </div>

            <div>
              <strong>{user?.fullName || "Employee"}</strong>
              <span>Employee</span>
            </div>
          </div>

        </header>

        {/* MAIN CONTENT */}
        <main className="employee-main-content">

          {activeSection === "Dashboard" ? (
            renderDashboard()
          ) : activeSection === "Attendance" ? (
            <AttendanceLeave />
          ) : (
            renderEmployeeDetails()
          )}

        </main>

        <footer className="employee-footer">
          © {new Date().getFullYear()} Workfolio. All rights reserved.
        </footer>

      </div>

    </div>
  );
}
