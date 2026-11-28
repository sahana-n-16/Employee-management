
import { useState, useEffect } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";

import ProfessionalDetailsForm from "./features/professional-details/components/ProfessionalDetailsForm";
import EmploymentHistory from "./features/professional-details/components/EmploymentHistory";
import FinanceDetailsForm from "./features/finance-details/components/FinanceDetailsForm";
import SalaryManagement from "./features/salary/components/SalaryManagement";
import EmployeeProjectDetails from "./features/projects/components/EmployeeProjectDetails";
import PersonalDetailsForm from "./features/personal-details/components/PersonalDetailsForm";
import { authFetch } from "./services/authService";

import "./App.css";

const createInitialEmployeeForm = () => ({
  fullName: "",
  companyEmail: "",
  dateOfJoining: "",
  personalDetails: {
    dateOfBirth: "",
    gender: "",
    mobileNumber: "",
    personalEmail: "",
    emergencyContactName: "",
    emergencyContactMobile: "",
    currentAddressLine1: "",
    currentAddressLine2: "",
    currentCity: "",
    currentPinCode: "",
    permanentAddressLine1: "",
    permanentAddressLine2: "",
    permanentCity: "",
    permanentPinCode: "",
  },
  professionalDetails: {
    officePhone: "",
    city: "",
    pinCode: "",
    officeAddress: "",
    reportingManager: "",
    hrName: "",
    designation: "",
    department: "",
  },
});

function EmployeeInformation({ modal = false }) {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const isCreatingEmployee = employeeId === "new";

  const outletContext = useOutletContext() || {};
  const activeTab = outletContext.activeEmployeeSection || "employee";
  const setActiveTab = outletContext.setActiveEmployeeSection || (() => {});
  const [employee, setEmployee] = useState(null);
  const isArchived = employee?.active === false;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    companyEmail: "",
    dateOfJoining: "",
  });
  const [newEmployeeData, setNewEmployeeData] = useState(createInitialEmployeeForm);

  useEffect(() => {
    if (!modal) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape" && !saving) navigate("/admin-employees", { replace: true });
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [modal, saving, navigate]);

  const handleCreateFieldChange = (event) => {
    const { name, value, dataset } = event.target;
    const section = dataset.section;

    if (section === "core") {
      setNewEmployeeData((previous) => ({ ...previous, [name]: value }));
      return;
    }

    setNewEmployeeData((previous) => ({
      ...previous,
      [section]: { ...previous[section], [name]: value },
    }));
  };


  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await authFetch(
        `/employees/${employeeId}`
      );

      if (!response.ok) {
        throw new Error("Employee details could not be loaded.");
      }

      const data = await response.json();
      setEmployee(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isCreatingEmployee) {
      setEmployee(null);
      setLoading(false);
      setError("");
      return;
    }
    fetchEmployee();
  }, [employeeId, isCreatingEmployee]);

  useEffect(() => {
    if (activeTab === "personal") setActiveTab("employee");
  }, [activeTab, setActiveTab]);

  useEffect(() => {
    if (isArchived) setActiveTab("employee");
  }, [isArchived, setActiveTab]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab, employeeId]);

  useEffect(() => {
    setIsEditing(false);
  }, [employeeId]);

  useEffect(() => {
    if (!successMessage) return undefined;

    const timer = setTimeout(() => setSuccessMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);


  const handleEditClick = () => {
    setFormData({
      fullName: employee?.fullName || "",
      companyEmail: employee?.companyEmail || "",
      dateOfJoining: employee?.dateOfJoining || "",
    });

    setEditError("");
    setSuccessMessage("");
    setIsEditing(true);
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleSaveEmployee = async (e) => {
    e.preventDefault();

    setEditError("");
    setSuccessMessage("");

    if (
      !formData.fullName.trim() ||
      !formData.companyEmail.trim() ||
      !formData.dateOfJoining
    ) {
      setEditError("Please fill in all fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await authFetch(
        `/employees/${employeeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to update employee.");
      }

      const updatedEmployee = await response.json();

      setEmployee(updatedEmployee);
      setIsEditing(false);
      setSuccessMessage("Employee details updated successfully!");
    } catch (err) {
      setEditError(err.message || "Failed to update employee.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateEmployee = async (event) => {
    event.preventDefault();
    setEditError("");
    setSuccessMessage("");

    const payload = {
      ...newEmployeeData,
      personalDetails: { ...newEmployeeData.personalDetails },
      professionalDetails: {
        ...newEmployeeData.professionalDetails,
        companyEmail: newEmployeeData.companyEmail,
        dateOfJoining: newEmployeeData.dateOfJoining,
      },
    };

    try {
      setSaving(true);
      const response = await authFetch("/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const responseText = await response.text();
        let message = responseText || "Failed to add employee.";
        try {
          const parsed = JSON.parse(responseText);
          message = parsed.message || message;
        } catch {

        }
        throw new Error(message);
      }

      const result = await response.text();
      const createdId = result.match(/Employee ID:\s*(\d+)/i)?.[1];
      if (!createdId) {
        throw new Error("Employee was created, but its new ID could not be read.");
      }

      sessionStorage.setItem("employeeCreateSuccess", result);
      navigate("/admin-employees", { replace: true });
    } catch (err) {
      setEditError(err.message || "Failed to add employee.");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "employee",
      label: "Employee",
      icon: "◉",
      description: "Core employee information",
    },
    {
      id: "professional",
      label: "Professional",
      icon: "▤",
      description: "Employment history",
    },
    {
      id: "projects",
      label: "Projects",
      icon: "▥",
      description: "Projects and responsibilities",
    },
    {
      id: "finance",
      label: "Finance",
      icon: "₹",
      description: "Banking and finance",
    },
    {
      id: "salary",
      label: "Salary",
      icon: "▣",
      description: "Salary and payments",
    },
  ];

  const selectedTab = isCreatingEmployee ? "employee" : activeTab;
  const activeTabDetails = tabs.find((tab) => tab.id === selectedTab) || tabs[0];

  const renderCreateField = (section, name, label, type = "text", options = {}) => (
    <div className="col-md-6" key={`${section}-${name}`}>
      <label className="form-label" htmlFor={`new-${section}-${name}`}>{label}</label>
      <input
        id={`new-${section}-${name}`}
        className="form-control employee-edit-input"
        type={type}
        name={name}
        data-section={section}
        value={section === "core" ? newEmployeeData[name] : newEmployeeData[section][name]}
        onChange={handleCreateFieldChange}
        required={options.required !== false}
        pattern={options.pattern}
        maxLength={options.maxLength}
        inputMode={options.inputMode}
        autoComplete="off"
      />
    </div>
  );

  return (
    <main
      className={`professional-page container-fluid employee-information-view${modal ? " employee-create-modal-backdrop" : ""}`}
      role={modal ? "dialog" : undefined}
      aria-modal={modal ? "true" : undefined}
      aria-labelledby={modal ? "employee-create-title" : undefined}
      onMouseDown={modal ? (event) => { if (event.target === event.currentTarget) navigate("/admin-employees", { replace: true }); } : undefined}
    >
      <div className="professional-page-content">
        <div className="professional-shell">

          {                  }
          {!modal && <header className="employee-page-heading">
            <h1>{selectedTab === "employee" ? "Employee Details" : activeTabDetails.label}</h1>
            <p>
              {selectedTab === "employee"
                ? "View and update this employee's core, contact, and work information."
                : activeTabDetails.description}
            </p>
          </header>}

          {             }
          {loading && (
            <div className="alert alert-info">
              Loading employee details...
            </div>
          )}

          {           }
          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {                     }
          {successMessage && (
            <div
              className="wf-toast wf-toast-success"
              role="status"
              aria-live="polite"
            >
              <span className="wf-toast-icon" aria-hidden="true">✓</span>
              <span className="wf-toast-message">{successMessage}</span>
              <button
                type="button"
                className="wf-toast-close"
                onClick={() => setSuccessMessage("")}
                aria-label="Dismiss employee update notification"
              >
                ×
              </button>
            </div>
          )}
          {                        }
          <div className="employee-workspace employee-selected-workspace">
            {                                   }
            <section className={`employee-module-content ${selectedTab === "employee" ? "employee-details-content employee-overview-content" : ""}`}>
              {isArchived && <div className="employee-readonly-note" role="note">This employee is in history. Details are available to view only.</div>}
              <fieldset className="employee-readonly-fieldset" disabled={isArchived}>
              {!isCreatingEmployee && employee && (
                <>
                  <div className="employee-details-toolbar">
                    <div className="employee-details-identity">
                      <div className="employee-avatar">
                        {employee.fullName?.split(" ").map((name) => name[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="employee-profile-title">
                        <h3>{employee.fullName}</h3>
                        <span className="employee-profile-badge">Employee Profile</span>
                      </div>
                    </div>
                    <div className="employee-details-summary">
                      <div><span>Employee ID</span><strong>{employee.id}</strong></div>
                      <div><span>Company Email</span><strong>{employee.companyEmail}</strong></div>
                      <div><span>Date of Joining</span><strong>{employee.dateOfJoining}</strong></div>
                    </div>
                    {!isEditing && !isArchived && (
                      <button type="button" className="btn btn-primary employee-edit-button" onClick={() => { setActiveTab("employee"); handleEditClick(); }}>✎ Edit</button>
                    )}
                  </div>
                {selectedTab === "employee" && <div className="employee-details-overview-grid">
                {isEditing && (
                <section className="employee-profile-card employee-management-card">
                  {isEditing && (
                    <div className="employee-edit-card employee-edit-inline" aria-labelledby="employee-edit-title">
                      <header className="employee-edit-header">
                        <span className="employee-edit-icon" aria-hidden="true">✎</span>
                        <div><h4 id="employee-edit-title">Edit Core Information</h4><p>Update this employee's name, company email, and joining date</p></div>
                      </header>
                      {editError && <div className="alert alert-danger">{editError}</div>}
                      <form onSubmit={handleSaveEmployee}>
                        <div className="row g-3">
                          <div className="col-md-4"><label className="form-label" htmlFor="employee-name">Full Name</label><input id="employee-name" type="text" name="fullName" className="form-control employee-edit-input" value={formData.fullName} onChange={handleInputChange} required /></div>
                          <div className="col-md-4"><label className="form-label" htmlFor="employee-email">Company Email</label><input id="employee-email" type="email" name="companyEmail" className="form-control employee-edit-input" value={formData.companyEmail} onChange={handleInputChange} required /></div>
                          <div className="col-md-4"><label className="form-label" htmlFor="employee-joining-date">Date of Joining</label><input id="employee-joining-date" type="date" name="dateOfJoining" className="form-control employee-edit-input" value={formData.dateOfJoining || ""} onChange={handleInputChange} required /></div>
                        </div>
                        <div className="employee-edit-actions">
                          <button type="submit" className="btn btn-primary employee-edit-save" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
                          <button type="button" className="btn btn-secondary employee-edit-cancel" disabled={saving} onClick={() => { setIsEditing(false); setEditError(""); }}>Cancel</button>
                        </div>
                      </form>
                    </div>
                  )}
                </section>
                )}
                <PersonalDetailsForm employeeId={employeeId} />
                </div>
                }
                </>
              )}

              {selectedTab === "employee" && isCreatingEmployee && (
                <section className="employee-edit-card employee-create-card">
                  <header className="employee-edit-header">
                    <span className="employee-edit-icon" aria-hidden="true">＋</span>
                    <div>
                      <h4 id="employee-create-title">Add Employee</h4>
                      <p>Enter core, personal, and professional information.</p>
                    </div>
                    {modal && <button type="button" className="employee-create-modal-close" aria-label="Close add employee dialog" onClick={() => navigate("/admin-employees", { replace: true })}>×</button>}
                  </header>
                  {editError && <div className="alert alert-danger">{editError}</div>}
                  <form onSubmit={handleCreateEmployee}>
                    <h5 className="employee-create-section-title">Core Information</h5>
                    <div className="row g-3 employee-create-core-fields">
                      {renderCreateField("core", "fullName", "Full Name")}
                      {renderCreateField("core", "companyEmail", "Company Email", "email")}
                      {renderCreateField("core", "dateOfJoining", "Date of Joining", "date")}
                    </div>

                    <h5 className="employee-create-section-title">Personal Information</h5>
                    <div className="row g-3">
                      {renderCreateField("personalDetails", "dateOfBirth", "Date of Birth", "date")}
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="new-personal-gender">Gender</label>
                        <select id="new-personal-gender" className="form-select employee-edit-input" name="gender" data-section="personalDetails" value={newEmployeeData.personalDetails.gender} onChange={handleCreateFieldChange} required>
                          <option value="">Select gender</option>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      {renderCreateField("personalDetails", "mobileNumber", "Mobile Number", "tel", { pattern: "[0-9]{10}", maxLength: 10, inputMode: "numeric" })}
                      {renderCreateField("personalDetails", "personalEmail", "Personal Email", "email")}
                      {renderCreateField("personalDetails", "emergencyContactName", "Emergency Contact Name")}
                      {renderCreateField("personalDetails", "emergencyContactMobile", "Emergency Contact Mobile", "tel", { pattern: "[0-9]{10}", maxLength: 10, inputMode: "numeric" })}
                      {renderCreateField("personalDetails", "currentAddressLine1", "Current Address Line 1")}
                      {renderCreateField("personalDetails", "currentAddressLine2", "Current Address Line 2", "text", { required: false })}
                      {renderCreateField("personalDetails", "currentCity", "Current City")}
                      {renderCreateField("personalDetails", "currentPinCode", "Current PIN Code", "text", { pattern: "[0-9]{6}", maxLength: 6, inputMode: "numeric" })}
                      {renderCreateField("personalDetails", "permanentAddressLine1", "Permanent Address Line 1")}
                      {renderCreateField("personalDetails", "permanentAddressLine2", "Permanent Address Line 2", "text", { required: false })}
                      {renderCreateField("personalDetails", "permanentCity", "Permanent City")}
                      {renderCreateField("personalDetails", "permanentPinCode", "Permanent PIN Code", "text", { pattern: "[0-9]{6}", maxLength: 6, inputMode: "numeric" })}
                    </div>

                    <h5 className="employee-create-section-title">Professional Information</h5>
                    <div className="row g-3">
                      {renderCreateField("professionalDetails", "designation", "Designation")}
                      {renderCreateField("professionalDetails", "department", "Department")}
                      {renderCreateField("professionalDetails", "officePhone", "Office Phone", "tel", { pattern: "[0-9]{8,12}", maxLength: 12, inputMode: "numeric" })}
                      {renderCreateField("professionalDetails", "reportingManager", "Reporting Manager")}
                      {renderCreateField("professionalDetails", "hrName", "HR Name")}
                      {renderCreateField("professionalDetails", "city", "Office City")}
                      {renderCreateField("professionalDetails", "pinCode", "Office PIN Code", "text", { pattern: "[0-9]{6}", maxLength: 6, inputMode: "numeric" })}
                      {renderCreateField("professionalDetails", "officeAddress", "Office Address")}
                    </div>
                    <div className="employee-edit-actions">
                      <button type="submit" className="btn btn-primary employee-edit-save" disabled={saving}>{saving ? "Adding..." : "Add Employee"}</button>
                      <button type="button" className="btn btn-secondary employee-edit-cancel" disabled={saving} onClick={() => navigate("/admin-employees")}>Cancel</button>
                    </div>
                  </form>
                </section>
              )}

              {isCreatingEmployee && selectedTab !== "employee" && (
                <div className="alert alert-info">Save the employee details first to open the other modules.</div>
              )}

              {                          }
              {selectedTab === "professional" && (
                <>
                  <ProfessionalDetailsForm employeeId={employeeId} />
                  <EmploymentHistory employeeId={employeeId} />
                </>
              )}

              {                     }
              {selectedTab === "projects" && (
                  <EmployeeProjectDetails employeeId={employeeId} />
              )}

              {                     }
              {selectedTab === "finance" && (
                <FinanceDetailsForm employeeId={employeeId} />
              )}

              {                       }
              {selectedTab === "salary" && (
                <SalaryManagement employeeId={employeeId} />
              )}
              </fieldset>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export default EmployeeInformation;


