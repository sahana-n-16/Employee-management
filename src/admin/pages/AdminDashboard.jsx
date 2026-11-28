import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, CalendarDays, ClipboardCheck, FolderKanban, LayoutDashboard,
  UserCheck, Users, UserRoundPlus, ChartNoAxesColumn, FolderPlus, ChartPie,
} from "lucide-react";
import {
  Cell, Pie, PieChart, ResponsiveContainer, Tooltip,
} from "recharts";
import "../AdminDashboard.css";
import { authFetch } from "../../services/api";

const DEPARTMENT_COLORS = ["#2458d3", "#3779ed", "#6197f2", "#8eb5f7", "#bbd3fa", "#dce9fb"];

function overlapsToday(request) {
  if (request.status !== "APPROVED" || !request.startDate || !request.endDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(`${request.startDate}T00:00:00`);
  const end = new Date(`${request.endDate}T23:59:59`);
  return start <= today && end >= today;
}

export default function AdminDashboard() {
  const [employees, setEmployees] = useState(null);
  const [projects, setProjects] = useState(null);
  const [onLeaveCount, setOnLeaveCount] = useState(null);
  const [pendingLeaveItems, setPendingLeaveItems] = useState(null);
  const [pendingLeaveUnavailable, setPendingLeaveUnavailable] = useState(false);
  const [departmentRows, setDepartmentRows] = useState([]);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const response = await authFetch("/employees");
        if (!response.ok) throw new Error("Could not load employees");
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("Invalid employees response");
        if (!active) return;
        setEmployees(rows);

        const professionalResults = await Promise.allSettled(rows.map(async (employee) => {
          const result = await authFetch(`/professional/${employee.id}`);
          if (!result.ok) return { id: employee.id, department: "Unassigned" };
          const details = await result.json();
          return { id: employee.id, department: details.department?.trim() || "Unassigned" };
        }));
        if (active) setDepartmentRows(professionalResults.map((result, index) => result.status === "fulfilled"
          ? result.value
          : { id: rows[index].id, department: "Unassigned" }));

        const leaveEmployees = rows.filter((employee) => employee.active !== false);
        const leaveResults = await Promise.allSettled(leaveEmployees.map(async (employee) => {
          const result = await authFetch(`/leaves/${employee.id}`);
          if (!result.ok) throw new Error("Leave history unavailable");
          return result.json();
        }));
        const allLeaveLoaded = leaveResults.every((result) => result.status === "fulfilled");
        if (active) {
          setOnLeaveCount(allLeaveLoaded
            ? leaveResults.flatMap((result) => Array.isArray(result.value) ? result.value : []).filter(overlapsToday).length
            : null);
        }
      } catch (error) {
        console.error("Could not load dashboard employee data:", error);
      }
    };

    loadDashboard();
    authFetch("/projects").then((response) => {
      if (!response.ok) throw new Error("Could not load projects");
      return response.json();
    }).then((rows) => { if (active && Array.isArray(rows)) setProjects(rows); })
      .catch((error) => console.error("Could not load dashboard project total:", error));
    authFetch("/leaves/admin/pending").then((response) => {
      if (!response.ok) throw new Error("Could not load leave requests");
      return response.json();
    }).then((rows) => { if (active && Array.isArray(rows)) setPendingLeaveItems(rows); })
      .catch((error) => { console.error("Could not load pending leave requests:", error); if (active) { setPendingLeaveItems([]); setPendingLeaveUnavailable(true); } });

    return () => { active = false; };
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const activeEmployees = employees?.filter((employee) => employee.active !== false) || [];
  const distribution = useMemo(() => {
    const counts = new Map();
    departmentRows.forEach(({ id, department }) => {
      const employee = employees?.find((row) => String(row.id) === String(id));
      if (employee?.active === false) return;
      counts.set(department, (counts.get(department) || 0) + 1);
    });
    return [...counts.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [departmentRows, employees]);

  const stats = [
    { label: "Total employees", value: employees?.length ?? "—", detail: "All employee records", icon: Users, color: "blue" },
    { label: "Active employees", value: employees === null ? "—" : activeEmployees.length, detail: "Currently active", icon: UserCheck, color: "green" },
    { label: "On leave today", value: onLeaveCount ?? "—", detail: "Approved leave", icon: CalendarDays, color: "amber" },
    { label: "Total projects", value: projects?.length ?? "—", detail: "Project records", icon: FolderKanban, color: "violet" },
  ];

  return (
    <div className="admin-dashboard-page admin-home-page">
      <header className="admin-home-welcome">
        <span className="admin-home-welcome-icon"><LayoutDashboard size={24} /></span>
        <div><span className="dashboard-eyebrow">ADMIN OVERVIEW</span><h1>Welcome, Admin <span aria-hidden="true">👋</span></h1><p>Manage your team, attendance and leave from one place.</p></div>
        <div className="admin-home-hero-art" aria-hidden="true"><span className="admin-home-plant">🌿</span><span className="admin-home-laptop"><i /><b /></span></div>
      </header>

      <section className="admin-home-stats" aria-label="Organization summary">
        {stats.map(({ label, value, detail, icon: Icon, color }) => <article className={`admin-home-stat ${color}`} key={label}>
          <span className="admin-home-stat-icon"><Icon size={21} /></span><div className="admin-home-stat-copy"><span>{label}</span><strong>{typeof value === "number" ? value.toLocaleString() : value}</strong><small>{detail}</small></div>
        </article>)}
      </section>

      <section className="admin-home-insights">
        <article className="admin-home-panel department-panel">
          <div className="admin-home-panel-heading"><div><span className="dashboard-eyebrow">TEAM OVERVIEW</span><h2>Employees by department</h2></div><ChartNoAxesColumn size={19} /></div>
          {distribution.length ? <div className="admin-home-department-content">
            <div className="admin-home-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribution} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="94%" paddingAngle={2} stroke="none">{distribution.map((row, index) => <Cell key={row.name} fill={DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length]} />)}</Pie><Tooltip formatter={(value, name) => [`${value} ${value === 1 ? "employee" : "employees"}`, name]} /></PieChart></ResponsiveContainer><div className="admin-home-donut-total"><strong>{activeEmployees.length}</strong><span>Employees</span></div></div>
            <ul className="admin-home-department-legend">{distribution.slice(0, 6).map((row, index) => <li key={row.name}><span><i style={{ background: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length] }} />{row.name}</span><strong>{activeEmployees.length ? Math.round(row.value / activeEmployees.length * 100) : 0}%</strong></li>)}</ul>
          </div> : <div className="admin-home-empty"><Users size={22} /><strong>Department overview unavailable</strong><span>Department information will show once employee profiles include it.</span></div>}
        </article>

        <article className="admin-home-panel admin-home-pending-panel">
          <div className="admin-home-panel-heading"><div><span className="dashboard-eyebrow">ACTION REQUIRED</span><h2>Pending requests</h2></div><Link to="/admin-leaves">View all <ArrowRight size={15} /></Link></div>
          <div className="admin-home-pending-list">
            <Link to="/admin-leaves" className="admin-home-pending-row"><span className="admin-home-pending-icon"><CalendarDays size={17} /></span><span className="admin-home-pending-copy"><strong>Leave requests</strong><small>{pendingLeaveUnavailable ? "Request queue unavailable" : pendingLeaveItems === null ? "Checking request queue" : pendingLeaveItems.length ? "Needs administrator review" : "No requests need review"}</small></span><b>{pendingLeaveUnavailable ? "—" : pendingLeaveItems?.length ?? "—"}</b><ArrowRight size={15} /></Link>
            <div className="admin-home-pending-row unavailable"><span className="admin-home-pending-icon"><ClipboardCheck size={17} /></span><span className="admin-home-pending-copy"><strong>Attendance corrections</strong><small>Attendance service is not connected</small></span><b>—</b></div>
            <Link to="/admin-projects" className="admin-home-pending-row"><span className="admin-home-pending-icon"><FolderKanban size={17} /></span><span className="admin-home-pending-copy"><strong>Project assignments</strong><small>Current assignments</small></span><b>{projects?.length ?? "—"}</b><ArrowRight size={15} /></Link>
          </div>
        </article>
      </section>

      <section className="admin-home-quick-actions">
        <div className="admin-home-section-title"><div><span className="dashboard-eyebrow">SHORTCUTS</span><h2>Quick actions</h2></div></div>
        <div className="admin-home-action-grid">
          <Link to="/employee-information/new" className="admin-home-action"><span className="blue"><UserRoundPlus size={20} /></span><strong>Add employee</strong><small>Create an employee profile</small><ArrowRight size={15} /></Link>
          <Link to="/admin-projects" className="admin-home-action"><span className="green"><FolderPlus size={20} /></span><strong>Assign project</strong><small>Connect a project to an employee</small><ArrowRight size={15} /></Link>
          <Link to="/admin-leaves" className="admin-home-action"><span className="violet"><CalendarDays size={20} /></span><strong>Approve leave</strong><small>{pendingLeaveUnavailable ? "Queue unavailable" : `${pendingLeaveItems?.length ?? "—"} pending requests`}</small><ArrowRight size={15} /></Link>
          <Link to="/admin-reports#reports" className="admin-home-action"><span className="blue"><ChartPie size={20} /></span><strong>View reports</strong><small>Download current team metrics</small><ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
  );
}
