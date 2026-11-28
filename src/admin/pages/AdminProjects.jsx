import { useCallback, useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, CalendarDays, Plus, Search, Users } from "lucide-react";
import "../AdminDashboard.css";
import "./AdminOperationalPages.css";
import { authFetch } from "../../services/api";

const blankProject = { employeeId: "", projectCode: "", clientName: "", startDate: "", endDate: "", tasks: "", responsibilities: "", progress: "0" };

function getProject(assignment) { return assignment.project || assignment; }
function getEmployeeName(assignment) { return assignment.employee?.fullName || assignment.employeeName || `Employee #${assignment.employee?.id || assignment.employeeId || "—"}`; }

export default function AdminProjects() {
  const [employees, setEmployees] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [form, setForm] = useState(blankProject);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [employeeResponse, projectResponse] = await Promise.all([authFetch("/employees"), authFetch("/projects")]);
      if (!employeeResponse.ok || !projectResponse.ok) throw new Error("Could not load project or employee information.");
      const [employeeRows, projectRows] = await Promise.all([employeeResponse.json(), projectResponse.json()]);
      setEmployees(Array.isArray(employeeRows) ? employeeRows.filter((employee) => employee.active !== false) : []);
      setAssignments(Array.isArray(projectRows) ? projectRows : []);
    } catch (loadError) {
      setError(loadError.message || "Could not load project information.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { Promise.resolve().then(loadData); }, [loadData]);

  const projectRows = useMemo(() => assignments.map((assignment) => ({ assignment, project: getProject(assignment) }))
    .filter(({ assignment, project }) => `${project.projectCode || ""} ${project.clientName || ""} ${getEmployeeName(assignment)}`.toLowerCase().includes(search.trim().toLowerCase())), [assignments, search]);
  const projectCount = new Set(assignments.map((assignment) => getProject(assignment).id).filter(Boolean)).size;

  const handleSubmit = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const response = await authFetch(`/projects/employee/${form.employeeId}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, progress: Number(form.progress || 0) }),
      });
      if (!response.ok) throw new Error((await response.text()) || "Could not assign the project.");
      setSuccess("Project assigned successfully."); setForm(blankProject); await loadData();
    } catch (saveError) { setError(saveError.message || "Could not assign the project."); }
    finally { setSaving(false); }
  };

  return <div className="admin-dashboard-page admin-operational-page">
    <header className="admin-operational-heading"><span className="admin-operational-icon"><BriefcaseBusiness size={22} /></span><div><span className="dashboard-eyebrow">PROJECTS</span><h1>Project Details</h1><p>Review project assignments and add a project to an employee.</p></div></header>
    {success && <div className="admin-operational-alert success" role="status">{success}<button type="button" onClick={() => setSuccess("")} aria-label="Dismiss message">×</button></div>}
    {error && <div className="admin-operational-alert error" role="alert">{error}<button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
    <section className="admin-operational-stats"><article><span><BriefcaseBusiness size={19} /></span><div><small>Projects</small><strong>{loading ? "—" : projectCount}</strong></div></article><article><span><Users size={19} /></span><div><small>Active employees</small><strong>{employees.length}</strong></div></article><article><span><CalendarDays size={19} /></span><div><small>Assignments</small><strong>{loading ? "—" : assignments.length}</strong></div></article></section>
    <section className="admin-operational-panel">
      <header className="admin-operational-panel-heading"><div><h2>Assign a project</h2><p>Use the existing project service to create an employee assignment.</p></div></header>
      <form className="admin-project-form" onSubmit={handleSubmit}>
        <label>Employee<select required value={form.employeeId} onChange={(event) => setForm({ ...form, employeeId: event.target.value })}><option value="">Choose employee</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName} · #{employee.id}</option>)}</select></label>
        <label>Project code<input required maxLength="40" value={form.projectCode} onChange={(event) => setForm({ ...form, projectCode: event.target.value })} placeholder="e.g. PRJ-014" /></label>
        <label>Client name<input required maxLength="100" value={form.clientName} onChange={(event) => setForm({ ...form, clientName: event.target.value })} placeholder="Client or project name" /></label>
        <label>Start date<input required type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} /></label>
        <label>End date<input type="date" min={form.startDate || undefined} value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} /></label>
        <label>Progress (%)<input type="number" min="0" max="100" value={form.progress} onChange={(event) => setForm({ ...form, progress: event.target.value })} /></label>
        <label className="wide">Tasks<textarea rows="2" value={form.tasks} onChange={(event) => setForm({ ...form, tasks: event.target.value })} placeholder="Optional project tasks" /></label>
        <label className="wide">Responsibilities<textarea rows="2" value={form.responsibilities} onChange={(event) => setForm({ ...form, responsibilities: event.target.value })} placeholder="Optional responsibilities" /></label>
        <button type="submit" className="admin-operational-primary" disabled={saving || !employees.length}><Plus size={16} />{saving ? "Assigning…" : "Assign project"}</button>
      </form>
    </section>
    <section className="admin-operational-panel">
      <header className="admin-operational-panel-heading project-list-heading"><div><h2>Project assignments</h2><p>Projects connected to employees in the organization.</p></div><label className="admin-operational-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects or employees" aria-label="Search projects or employees" /></label></header>
      <div className="admin-operational-table-wrap"><table className="admin-operational-table"><thead><tr><th>Project</th><th>Employee</th><th>Dates</th><th>Progress</th></tr></thead><tbody>{loading ? <tr><td colSpan="4" className="admin-operational-empty">Loading project assignments…</td></tr> : projectRows.length ? projectRows.map(({ assignment, project }) => <tr key={assignment.id || `${project.id}-${getEmployeeName(assignment)}`}><td><strong>{project.projectCode || "Project"}</strong><small>{project.clientName || "—"}</small></td><td>{getEmployeeName(assignment)}</td><td>{project.startDate || "—"}{project.endDate ? ` – ${project.endDate}` : ""}</td><td><span className="admin-project-progress"><i style={{ width: `${Math.max(0, Math.min(100, Number(project.progress) || 0))}%` }} /></span><small>{Number(project.progress) || 0}%</small></td></tr>) : <tr><td colSpan="4" className="admin-operational-empty">{search ? "No matching projects." : "No project assignments yet."}</td></tr>}</tbody></table></div>
    </section>
  </div>;
}
