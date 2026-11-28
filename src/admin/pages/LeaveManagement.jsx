import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Clock3, Plus, X, Trash2, Palmtree } from "lucide-react";
import "../AdminDashboard.css";
import "./LeaveManagement.css";
import { authFetch } from "../../services/api";

const LEAVE_TYPES = ["CASUAL", "SICK", "EARNED", "PERSONAL", "UNPAID"];
const currentYear = new Date().getFullYear();
const HOLIDAY_STORAGE_KEY = "workfolio.admin.company-holidays";

function readSavedHolidays() {
  try {
    const saved = JSON.parse(localStorage.getItem(HOLIDAY_STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}

async function request(url, options) {
  const response = await authFetch(url, options);
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) {
    const message = data?.message || data?.error || (typeof data === "string" ? data : "Request failed");
    throw new Error(message);
  }
  return data;
}

const dateLabel = (value) => {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

function SummaryCard({ title, value, tone, icon: Icon }) {
  return <article className={`leave-stat-card ${tone}`}>
    <div className="leave-stat-heading"><span>{title}</span><Icon size={19} aria-hidden="true" /></div>
    <strong>{value}</strong>
  </article>;
}

export default function LeaveManagement() {
  const [employees, setEmployees] = useState([]);
  const [applications, setApplications] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [requestSearch, setRequestSearch] = useState("");
  const [reviewing, setReviewing] = useState(null);
  const [allocation, setAllocation] = useState({ employeeId: "", leaveType: "CASUAL", leaveYear: String(currentYear), totalAllocated: "" });
  const [holidays, setHolidays] = useState(readSavedHolidays);
  const [holidayDraft, setHolidayDraft] = useState({ name: "", date: "" });

  const employeeById = useMemo(() => new Map(employees.map((employee) => [String(employee.id), employee])), [employees]);

  const loadAdminData = useCallback(async () => {
    try {
      const [employeeRows, balanceRows] = await Promise.all([
        request("/employees"),
        request("/leaves/admin/balances"),
      ]);
      if (!Array.isArray(employeeRows) || !Array.isArray(balanceRows)) throw new Error("The leave data response was invalid.");
      setEmployees(employeeRows);
      setBalances(balanceRows);
      if (employeeRows.length) {
        const histories = await Promise.all(employeeRows.map(async (employee) => {
          try {
            const records = await request(`/leaves/${employee.id}`);
            return Array.isArray(records) ? records : [];
          } catch { return []; }
        }));
        setApplications(histories.flat().sort((a, b) => String(b.appliedAt || "").localeCompare(String(a.appliedAt || ""))));
      } else setApplications([]);
      setAllocation((previous) => ({ ...previous, employeeId: previous.employeeId || String(employeeRows.find((employee) => employee.active !== false)?.id || "") }));
    } catch (loadError) {
      setError(loadError.message || "Could not load leave management data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { Promise.resolve().then(loadAdminData); }, [loadAdminData]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  useEffect(() => {
    if (!error) return undefined;
    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  const counts = useMemo(() => ({
    total: applications.length,
    pending: applications.filter((item) => item.status === "PENDING").length,
    approved: applications.filter((item) => item.status === "APPROVED").length,
    rejected: applications.filter((item) => item.status === "REJECTED").length,
  }), [applications]);

  const filteredApplications = useMemo(() => applications.filter((item) => {
    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    const employee = employeeById.get(String(item.employeeId));
    const searchable = `${employee?.fullName || ""} ${item.employeeId} ${item.leaveType || ""} ${item.reason || ""}`.toLowerCase();
    return matchesStatus && searchable.includes(requestSearch.trim().toLowerCase());
  }), [applications, employeeById, requestSearch, statusFilter]);

  const reviewApplication = async (application, action, remarks = "") => {
    setSaving(true); setError(""); setSuccess("");
    try {
      const query = remarks.trim() ? `?remarks=${encodeURIComponent(remarks.trim())}` : "";
      await request(`/leaves/admin/${application.id}/${action}${query}`, { method: "PUT" });
      setReviewing(null);
      setSuccess(`Leave request ${action === "approve" ? "approved" : "rejected"}.`);
      setLoading(true);
      await loadAdminData();
    } catch (actionError) {
      setError(actionError.message || "The request could not be updated.");
    } finally { setSaving(false); }
  };

  const saveAllocation = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      await request("/leaves/admin/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: Number(allocation.employeeId), leaveType: allocation.leaveType, leaveYear: Number(allocation.leaveYear), totalAllocated: Number(allocation.totalAllocated) }),
      });
      setSuccess("Leave allocation saved.");
      setAllocation((previous) => ({ ...previous, totalAllocated: "" }));
      setLoading(true);
      await loadAdminData();
    } catch (saveError) {
      setError(saveError.message || "Leave allocation could not be saved.");
    } finally { setSaving(false); }
  };

  const saveHoliday = (event) => {
    event.preventDefault();
    const next = [...holidays, { id: `${Date.now()}`, name: holidayDraft.name.trim(), date: holidayDraft.date }]
      .sort((a, b) => a.date.localeCompare(b.date));
    setHolidays(next);
    localStorage.setItem(HOLIDAY_STORAGE_KEY, JSON.stringify(next));
    setHolidayDraft({ name: "", date: "" });
    setSuccess("Company holiday added.");
  };

  const removeHoliday = (id) => {
    const next = holidays.filter((holiday) => holiday.id !== id);
    setHolidays(next);
    localStorage.setItem(HOLIDAY_STORAGE_KEY, JSON.stringify(next));
    setSuccess("Company holiday removed.");
  };

  const activeEmployees = employees.filter((employee) => employee.active !== false);

  return <div className="admin-dashboard-page leave-management-page">
    <header className="leave-page-heading">
      <span className="dashboard-eyebrow">PEOPLE OPERATIONS</span>
      <h1>Leave Details</h1>
      <p>Review leave requests and manage employee allocations.</p>
    </header>

    {success && <div className="wf-toast wf-toast-success" role="status" aria-live="polite"><span className="wf-toast-icon" aria-hidden="true">✓</span><span className="wf-toast-message">{success}</span><button type="button" className="wf-toast-close" onClick={() => setSuccess("")} aria-label="Dismiss success notification">×</button></div>}
    {error && <div className="wf-toast wf-toast-error" role="alert" aria-live="assertive"><span className="wf-toast-icon" aria-hidden="true">!</span><span className="wf-toast-message">{error}</span><button type="button" className="wf-toast-close" onClick={() => setError("")} aria-label="Dismiss error notification">×</button></div>}

    <>
      <div className="leave-stats-grid">
        <SummaryCard title="Total Requests" value={loading ? "—" : counts.total} tone="blue" icon={CalendarDays} />
        <SummaryCard title="Pending" value={loading ? "—" : counts.pending} tone="orange" icon={Clock3} />
        <SummaryCard title="Approved" value={loading ? "—" : counts.approved} tone="green" icon={Check} />
        <SummaryCard title="Rejected" value={loading ? "—" : counts.rejected} tone="red" icon={X} />
      </div>

      <section className="leave-panel">
        <div className="leave-panel-heading">
          <div><h2>Employee Leave Requests</h2><p>Pending, approved and rejected leave history.</p></div>
          <div className="leave-request-filters">
            <input type="search" aria-label="Search leave requests" placeholder="Search employee, type or reason…" value={requestSearch} onChange={(event) => setRequestSearch(event.target.value)} />
            <select aria-label="Filter leave requests by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="ALL">All Requests</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
        <div className="leave-table-wrap">
          <table className="leave-table"><thead><tr><th>Employee</th><th>Leave Type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{loading ? <tr><td colSpan="7" className="leave-empty">Loading leave requests…</td></tr> : filteredApplications.length ? filteredApplications.map((application) => {
              const employee = employeeById.get(String(application.employeeId));
              return <tr key={application.id}>
                <td><strong>{employee?.fullName || `Employee #${application.employeeId}`}</strong><small>EMP-{application.employeeId}</small></td>
                <td><span className="leave-type-pill">{application.leaveType}</span></td>
                <td>{dateLabel(application.startDate)} – {dateLabel(application.endDate)}</td>
                <td>{application.totalDays ?? "—"}</td>
                <td className="leave-reason">{application.reason || "—"}{application.adminRemarks && <small>Review: {application.adminRemarks}</small>}</td>
                <td><span className={`leave-status ${String(application.status || "").toLowerCase()}`}>{application.status}</span></td>
                <td>{application.status === "PENDING" ? <div className="leave-row-actions"><button type="button" className="approve" disabled={saving} onClick={() => setReviewing({ application, action: "approve", remarks: "" })}><Check size={15} /> Approve</button><button type="button" className="reject" disabled={saving} onClick={() => setReviewing({ application, action: "reject", remarks: "" })}><X size={15} /> Reject</button></div> : <span className="leave-processed">Processed</span>}</td>
              </tr>;
            }) : <tr><td colSpan="7" className="leave-empty">No {statusFilter === "ALL" ? "leave requests" : statusFilter.toLowerCase() + " requests"} found.</td></tr>}</tbody>
          </table>
        </div>
      </section>

      <section className="leave-panel leave-balances-panel">
        <div className="leave-panel-heading"><div><h2>Leave Balances</h2><p>Allocate or update annual leave allowances.</p></div></div>
        <form className="leave-allocation-form" onSubmit={saveAllocation}>
          <label>Employee<select required value={allocation.employeeId} onChange={(event) => setAllocation({ ...allocation, employeeId: event.target.value })}><option value="">Select employee</option>{activeEmployees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName} · #{employee.id}</option>)}</select></label>
          <label>Leave type<select value={allocation.leaveType} onChange={(event) => setAllocation({ ...allocation, leaveType: event.target.value })}>{LEAVE_TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
          <label>Year<input type="number" min="2000" max="2100" required value={allocation.leaveYear} onChange={(event) => setAllocation({ ...allocation, leaveYear: event.target.value })} /></label>
          <label>Days allocated<input type="number" min="0" step="1" required value={allocation.totalAllocated} onChange={(event) => setAllocation({ ...allocation, totalAllocated: event.target.value })} placeholder="e.g. 12" /></label>
          <button type="submit" className="leave-primary-button" disabled={saving || !allocation.employeeId}><Plus size={17} /> Save allocation</button>
        </form>
        <div className="leave-table-wrap">
          <table className="leave-table"><thead><tr><th>Employee</th><th>Leave type</th><th>Year</th><th>Allocated</th><th>Used</th><th>Remaining</th></tr></thead>
            <tbody>{loading ? <tr><td colSpan="6" className="leave-empty">Loading balances…</td></tr> : balances.length ? balances.map((balance) => <tr key={balance.id}><td>{employeeById.get(String(balance.employeeId))?.fullName || `Employee #${balance.employeeId}`}</td><td>{balance.leaveType}</td><td>{balance.leaveYear}</td><td>{balance.totalAllocated ?? 0} days</td><td>{balance.used ?? 0} days</td><td><strong>{balance.remaining ?? 0} days</strong></td></tr>) : <tr><td colSpan="6" className="leave-empty">No leave allocations yet. Use the form above to add one.</td></tr>}</tbody>
          </table>
        </div>
      </section>

      <section className="leave-panel leave-holidays-panel">
        <div className="leave-panel-heading">
          <div><h2>Company Holidays</h2><p>Maintain the company holiday calendar for the admin workspace.</p></div>
          <span className="leave-holiday-count"><Palmtree size={15} /> {holidays.length} {holidays.length === 1 ? "holiday" : "holidays"}</span>
        </div>
        <form className="leave-holiday-form" onSubmit={saveHoliday}>
          <label>Holiday name<input required maxLength="80" value={holidayDraft.name} onChange={(event) => setHolidayDraft({ ...holidayDraft, name: event.target.value })} placeholder="e.g. Founders’ Day" /></label>
          <label>Date<input required type="date" value={holidayDraft.date} onChange={(event) => setHolidayDraft({ ...holidayDraft, date: event.target.value })} /></label>
          <button type="submit" className="leave-primary-button"><Plus size={17} /> Add holiday</button>
        </form>
        <div className="leave-table-wrap">
          <table className="leave-table leave-holiday-table"><thead><tr><th>Holiday</th><th>Date</th><th>Day</th><th>Action</th></tr></thead>
            <tbody>{holidays.length ? holidays.map((holiday) => <tr key={holiday.id}><td><strong>{holiday.name}</strong></td><td>{dateLabel(holiday.date)}</td><td>{new Date(`${holiday.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" })}</td><td><button type="button" className="leave-holiday-remove" onClick={() => removeHoliday(holiday.id)} aria-label={`Remove ${holiday.name}`}><Trash2 size={15} /> Remove</button></td></tr>) : <tr><td colSpan="4" className="leave-empty">No company holidays added yet.</td></tr>}</tbody>
          </table>
        </div>
        <p className="leave-holiday-note">Holiday changes are saved in this browser until a company holiday API is available.</p>
      </section>
    </>
    {reviewing && <div className="leave-review-backdrop">
      <section className="leave-review-dialog" role="dialog" aria-modal="true" aria-labelledby="leave-review-title">
        <h2 id="leave-review-title">{reviewing.action === "approve" ? "Approve leave request" : "Reject leave request"}</h2>
        <p>{employeeById.get(String(reviewing.application.employeeId))?.fullName || `Employee #${reviewing.application.employeeId}`} · {reviewing.application.leaveType} · {reviewing.application.totalDays} day(s)</p>
        <form onSubmit={(event) => { event.preventDefault(); reviewApplication(reviewing.application, reviewing.action, reviewing.remarks); }}>
          <label htmlFor="leave-review-remarks">Reviewer remarks <span>Optional</span></label>
          <textarea id="leave-review-remarks" rows="3" maxLength="500" value={reviewing.remarks} onChange={(event) => setReviewing({ ...reviewing, remarks: event.target.value })} placeholder="Add a note for the employee" />
          <div className="leave-review-actions">
            <button type="button" onClick={() => setReviewing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className={reviewing.action === "approve" ? "approve" : "reject"} disabled={saving}>{saving ? "Saving…" : reviewing.action === "approve" ? "Confirm approval" : "Confirm rejection"}</button>
          </div>
        </form>
      </section>
    </div>}
  </div>;
}
