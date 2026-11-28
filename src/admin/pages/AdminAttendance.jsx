import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock3,
  FileClock,
  Search,
  Timer,
  Users,
} from "lucide-react";
import "../AdminDashboard.css";
import "./AdminAttendance.css";
import { authFetch } from "../../services/api";

const today = new Date();
const toDateInput = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const currentMonth = toDateInput(new Date(today.getFullYear(), today.getMonth(), 1)).slice(0, 7);

async function loadEmployees() {
  const response = await authFetch("/employees");
  if (!response.ok) throw new Error("Could not load the employee directory.");
  const employees = await response.json();
  if (!Array.isArray(employees)) throw new Error("The employee response was invalid.");
  return employees.filter((employee) => employee.active !== false);
}

async function loadAttendanceRows(employees, view, date, month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const results = await Promise.allSettled(employees.map(async (employee) => {
    const url = view === "daily"
      ? `/attendance/${employee.id}/daily?date=${encodeURIComponent(date)}`
      : `/attendance/${employee.id}/monthly?year=${year}&month=${monthNumber}`;
    const response = await authFetch(url);

    if (view === "daily" && response.status === 404) {
      return { employee, attendance: null, monthlyRecords: null };
    }
    if (!response.ok) {
      throw new Error(`Employee ${employee.id}: API returned HTTP ${response.status}.`);
    }

    const data = await response.json();
    if (view === "monthly" && !Array.isArray(data)) {
      throw new Error("The monthly attendance response was invalid.");
    }
    return {
      employee,
      attendance: view === "daily" ? data : null,
      monthlyRecords: view === "monthly" ? data : null,
    };
  }));

  const rows = results.map((result, index) => result.status === "fulfilled"
    ? result.value
    : { employee: employees[index], attendance: null, monthlyRecords: null, unavailable: true });
  const failures = results
    .filter((result) => result.status === "rejected")
    .map((result) => result.reason?.message || "The attendance API could not be reached.");
  return { rows, failures };
}

function SummaryCard({ label, value, icon: Icon, tone }) {
  return (
    <article className={`admin-attendance-stat ${tone}`}>
      <span className="admin-attendance-stat-icon"><Icon size={19} aria-hidden="true" /></span>
      <div><span>{label}</span><strong>{value}</strong></div>
    </article>
  );
}

function formatTime(value) {
  return value
    ? new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : "—";
}

function formatHours(minutes) {
  return minutes == null ? "—" : `${(minutes / 60).toFixed(1)} h`;
}

function monthlySummary(records = []) {
  const completed = records.filter((record) => record.checkOutAt);
  const inProgress = records.length - completed.length;
  const totalMinutes = completed.reduce((sum, record) => sum + (record.workingMinutes || 0), 0);
  return { recorded: records.length, completed: completed.length, inProgress, totalMinutes };
}

function attendanceStatus(row) {
  if (row.unavailable) return "UNAVAILABLE";
  if (!row.attendance) return "NOT_RECORDED";
  return row.attendance.status;
}

function statusLabel(status) {
  return ({
    IN_PROGRESS: "In progress",
    COMPLETED: "Completed",
    NOT_RECORDED: "Not checked in",
    UNAVAILABLE: "Unavailable",
  })[status] || status;
}

export default function AdminAttendance() {
  const [view, setView] = useState("daily");
  const [date, setDate] = useState(toDateInput(today));
  const [month, setMonth] = useState(currentMonth);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [employees, setEmployees] = useState(null);
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    loadEmployees()
      .then((items) => { if (active) setEmployees(items); })
      .catch((loadError) => { if (active) { setError(loadError.message); setLoading(false); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (employees === null) return undefined;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) {
          setLoading(true);
          setError("");
        }
        return loadAttendanceRows(employees, view, date, month);
      })
      .then(({ rows, failures }) => {
        if (!active) return;
        setAttendanceRows(rows);
        if (failures.length) {
          setError(`Attendance could not be loaded for ${failures.length} ${failures.length === 1 ? "employee" : "employees"}. ${failures[0]}`);
        }
      })
      .catch((loadError) => { if (active) { setAttendanceRows([]); setError(loadError.message); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [employees, view, date, month]);

  const employeeCount = employees === null ? "—" : employees.length.toLocaleString();
  const periodLabel = useMemo(() => {
    if (view === "monthly") {
      const [year, monthNumber] = month.split("-").map(Number);
      return new Date(year, monthNumber - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    }
    if (!date) return "Choose a date";
    return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }, [date, month, view]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return attendanceRows.filter(({ employee }) =>
      `${employee.fullName || ""} ${employee.id} ${employee.companyEmail || ""}`.toLowerCase().includes(query))
      .filter((row) => view !== "daily" || status === "ALL" || attendanceStatus(row) === status);
  }, [attendanceRows, search, status, view]);

  const summary = useMemo(() => {
    const available = attendanceRows.filter((row) => !row.unavailable);
    if (view === "daily") {
      const recorded = available.filter((row) => row.attendance);
      return {
        recorded: recorded.length,
        secondary: available.length - recorded.length,
        inProgress: recorded.filter((row) => row.attendance.status === "IN_PROGRESS").length,
      };
    }

    const monthly = available.map((row) => monthlySummary(row.monthlyRecords));
    return {
      recorded: monthly.reduce((sum, row) => sum + row.recorded, 0),
      secondary: monthly.reduce((sum, row) => sum + row.completed, 0),
      inProgress: monthly.reduce((sum, row) => sum + row.inProgress, 0),
    };
  }, [attendanceRows, view]);

  const tableColumns = view === "daily"
    ? ["Employee", "Employee ID", "Check-in", "Check-out", "Hours", "Status"]
    : ["Employee", "Employee ID", "Days recorded", "Completed", "In progress", "Total hours"];

  return (
    <div className="admin-dashboard-page admin-attendance-page">
      <header className="admin-attendance-heading">
        <div className="admin-attendance-title-group">
          <span className="admin-attendance-title-icon"><CalendarDays size={22} aria-hidden="true" /></span>
          <div>
            <span className="dashboard-eyebrow">WORKFORCE</span>
            <h1>Attendance Details</h1>
            <p>Review daily attendance and monthly records across your team.</p>
          </div>
        </div>
        <div className="admin-attendance-period-control">
          <label htmlFor="attendance-period">{view === "daily" ? "Attendance date" : "Report month"}</label>
          {view === "daily" ? (
            <input id="attendance-period" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          ) : (
            <input id="attendance-period" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          )}
        </div>
      </header>

      <nav className="admin-attendance-tabs" aria-label="Attendance report views">
        <button type="button" className={view === "daily" ? "active" : ""} onClick={() => setView("daily")} aria-pressed={view === "daily"}>
          <Clock3 size={16} /> Daily attendance
        </button>
        <button type="button" className={view === "monthly" ? "active" : ""} onClick={() => setView("monthly")} aria-pressed={view === "monthly"}>
          <CalendarRange size={16} /> Monthly records
        </button>
      </nav>

      {error && (
        <div className="wf-toast wf-toast-error" role="alert" aria-live="assertive">
          <span className="wf-toast-icon" aria-hidden="true">!</span>
          <span className="wf-toast-message">{error}</span>
          <button type="button" className="wf-toast-close" onClick={() => setError("")} aria-label="Dismiss attendance error">×</button>
        </div>
      )}

      <section className="admin-attendance-summary" aria-label={`${view === "daily" ? "Daily" : "Monthly"} attendance summary`}>
        <SummaryCard label="Active employees" value={employeeCount} icon={Users} tone="blue" />
        <SummaryCard label={view === "daily" ? "Attendance recorded" : "Days recorded"} value={loading ? "—" : summary.recorded.toLocaleString()} icon={CheckCircle2} tone="green" />
        <SummaryCard label={view === "daily" ? "Not checked in" : "Completed days"} value={loading ? "—" : summary.secondary.toLocaleString()} icon={Users} tone="red" />
        <SummaryCard label="In progress" value={loading ? "—" : summary.inProgress.toLocaleString()} icon={Timer} tone="orange" />
      </section>

      <section className="admin-attendance-panel">
        <header className="admin-attendance-panel-heading">
          <div>
            <span className="admin-attendance-eyebrow">{view === "daily" ? "DAILY REPORT" : "MONTHLY REPORT"}</span>
            <h2>{view === "daily" ? "Daily attendance records" : "Monthly attendance records"}</h2>
            <p>{periodLabel} · {employeeCount} active employees</p>
          </div>
          <div className="admin-attendance-filters">
            <label className="admin-attendance-search">
              <Search size={16} aria-hidden="true" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees…" aria-label="Search employees" />
            </label>
            {view === "daily" && (
              <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter attendance by status">
                <option value="ALL">All statuses</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="NOT_RECORDED">Not checked in</option>
                <option value="UNAVAILABLE">Unavailable</option>
              </select>
            )}
          </div>
        </header>

        <div className="admin-attendance-data-note" role="note">
          <FileClock size={18} aria-hidden="true" />
          <span>Daily and monthly values come from saved attendance records. The attendance service does not infer late arrivals, leave, or absences.</span>
        </div>

        <div className="admin-attendance-table-wrap">
          <table className="admin-attendance-table">
            <thead><tr>{tableColumns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={tableColumns.length}><div className="admin-attendance-empty"><strong>Loading attendance records…</strong></div></td></tr>
              ) : filteredRows.length ? filteredRows.map((row) => {
                const currentStatus = attendanceStatus(row);
                const record = row.attendance;
                const stats = monthlySummary(row.monthlyRecords || []);
                return view === "daily" ? (
                  <tr className="attendance-record-row" key={row.employee.id}>
                    <td><strong>{row.employee.fullName || "Unnamed employee"}</strong><small>{row.employee.companyEmail}</small></td>
                    <td>{row.employee.id}</td>
                    <td>{formatTime(record?.checkInAt)}</td>
                    <td>{formatTime(record?.checkOutAt)}</td>
                    <td>{formatHours(record?.workingMinutes)}</td>
                    <td><span className={`attendance-status ${currentStatus.toLowerCase().replaceAll("_", "-")}`}>{statusLabel(currentStatus)}</span></td>
                  </tr>
                ) : (
                  <tr className="attendance-record-row" key={row.employee.id}>
                    <td><strong>{row.employee.fullName || "Unnamed employee"}</strong><small>{row.employee.companyEmail}</small></td>
                    <td>{row.employee.id}</td>
                    <td>{row.unavailable ? "—" : stats.recorded}</td>
                    <td>{row.unavailable ? "—" : stats.completed}</td>
                    <td>{row.unavailable ? "—" : stats.inProgress}</td>
                    <td>{row.unavailable ? "—" : formatHours(stats.totalMinutes)}</td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={tableColumns.length}>
                  <div className="admin-attendance-empty">
                    <span><Clock3 size={21} aria-hidden="true" /></span>
                    <strong>{search ? "No employees match your search" : "No attendance rows match this filter"}</strong>
                    <p>{loading ? "Loading employee records…" : "Try another status, search term, date, or month."}</p>
                  </div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="admin-attendance-panel-footer">
          <span><Timer size={14} /> {view === "daily" ? "Daily check-in and check-out overview" : "Monthly recorded days and completed hours"}</span>
          <span>{filteredRows.length} employees shown · {employeeCount} active employees</span>
        </footer>
      </section>
    </div>
  );
}
