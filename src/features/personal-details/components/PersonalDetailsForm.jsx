import { useEffect, useState } from "react";
import { authFetch } from "../../../services/api";

const emptyDetails = {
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
};

const fields = [
  { name: "dateOfBirth", label: "Date of Birth", type: "date", section: "Personal Information" },
  { name: "gender", label: "Gender", type: "select", section: "Personal Information" },
  { name: "mobileNumber", label: "Mobile Number", type: "tel", pattern: "[0-9]{10}", maxLength: 10, section: "Personal Information" },
  { name: "personalEmail", label: "Personal Email", type: "email", section: "Personal Information" },
  { name: "emergencyContactName", label: "Emergency Contact Name", section: "Emergency Contact" },
  { name: "emergencyContactMobile", label: "Emergency Contact Mobile", type: "tel", pattern: "[0-9]{10}", maxLength: 10, section: "Emergency Contact" },
  { name: "currentAddressLine1", label: "Address Line 1", section: "Current Address" },
  { name: "currentAddressLine2", label: "Address Line 2", required: false, section: "Current Address" },
  { name: "currentCity", label: "City", section: "Current Address" },
  { name: "currentPinCode", label: "PIN Code", pattern: "[0-9]{6}", maxLength: 6, section: "Current Address" },
  { name: "permanentAddressLine1", label: "Address Line 1", section: "Permanent Address" },
  { name: "permanentAddressLine2", label: "Address Line 2", required: false, section: "Permanent Address" },
  { name: "permanentCity", label: "City", section: "Permanent Address" },
  { name: "permanentPinCode", label: "PIN Code", pattern: "[0-9]{6}", maxLength: 6, section: "Permanent Address" },
];

function PersonalDetailsForm({ employeeId }) {
  const [formData, setFormData] = useState(emptyDetails);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 4000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    let cancelled = false;
    const loadDetails = async () => {
      setLoading(true);
      try {
        const response = await authFetch(`/personal-details/${employeeId}`);
        if (response.status === 404) {
          if (!cancelled) setFormData(emptyDetails);
          return;
        }
        if (!response.ok) {
          const body = await response.text();
          let details = `Personal details could not be loaded (status ${response.status}).`;
          try {
            const parsed = JSON.parse(body);
            details = parsed.message || details;
          } catch {
            if (body) details = body;
          }
          throw new Error(details);
        }
        const data = await response.json();
        if (!cancelled) {
          setFormData(Object.fromEntries(Object.keys(emptyDetails).map((key) => [key, data[key] ?? ""])));
        }
      } catch (err) {
        if (!cancelled) {
          setMessageType("error");
          setMessage(err instanceof TypeError
            ? "Could not connect to the Personal Details service. Make sure the backend is running, then reload this page."
            : err.message || "Personal details could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadDetails();
    return () => { cancelled = true; };
  }, [employeeId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setMessageType("");
    try {
      const response = await authFetch("/personal-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, employeeId: Number(employeeId) }),
      });
      if (!response.ok) {
        const body = await response.text();
        let description = body || `Personal details could not be saved (status ${response.status}).`;
        try {
          const parsed = JSON.parse(body);
          description = parsed.message || Object.values(parsed.errors || {})[0] || description;
        } catch {

        }
        throw new Error(description);
      }
      const saved = await response.json();
      setFormData(Object.fromEntries(Object.keys(emptyDetails).map((key) => [key, saved[key] ?? ""])));
      setMessageType("success");
      setMessage("Personal details saved.");
    } catch (err) {
      setMessageType("error");
      setMessage(err instanceof TypeError
        ? "Could not connect to the Personal Details service. Make sure the backend is running."
        : err.message || "Personal details could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="alert alert-info">Loading personal details...</div>;

  return (
    <>
      {message && (
        <div className={`wf-toast ${messageType === "success" ? "wf-toast-success" : "wf-toast-error"}`} role="status" aria-live="polite">
          <span className="wf-toast-icon" aria-hidden="true">{messageType === "success" ? "✓" : "!"}</span>
          <span className="wf-toast-message">{message}</span>
          <button type="button" className="wf-toast-close" onClick={() => { setMessage(""); setMessageType(""); }} aria-label="Dismiss notification">×</button>
        </div>
      )}
      <section className="professional-card personal-details-card">
        <div className="card-body p-3">
          <header className="professional-card-heading">
            <span className="professional-card-icon">ID</span>
            <div>
              <h3>Personal & Contact Details</h3>
              <p>Personal information, emergency contact, and addresses</p>
            </div>
          </header>
          <form className="professional-form" onSubmit={handleSubmit}>
            <div className="personal-details-layout">
              {["Personal Information", "Emergency Contact", "Current Address", "Permanent Address"].map((section) => (
                <section className="personal-details-group" key={section}>
                  <h4 className="employee-create-section-title">{section}</h4>
                  <div className="row g-2">
                    {fields.filter((field) => field.section === section).map((field) => (
                <div className="col-md-6" key={field.name}>
                  <label className="professional-label" htmlFor={`personal-${field.name}`}>{field.label}</label>
                  {field.type === "select" ? (
                    <select id={`personal-${field.name}`} className="form-select professional-input" name={field.name} value={formData[field.name]} onChange={handleChange} required>
                      <option value="">Select gender</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  ) : (
                    <input
                      id={`personal-${field.name}`}
                      className="form-control professional-input"
                      type={field.type || "text"}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      required={field.required !== false}
                      pattern={field.pattern}
                      maxLength={field.maxLength}
                      inputMode={field.pattern ? "numeric" : undefined}
                      autoComplete="off"
                    />
                  )}
                </div>
              ))}
                  </div>
                </section>
              ))}
            </div>
            <div className="professional-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save Personal Details"}</button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

export default PersonalDetailsForm;
