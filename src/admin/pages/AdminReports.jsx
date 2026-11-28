import { useEffect, useMemo, useState } from "react";
import { Download, ChartNoAxesColumn, Users, CalendarDays, BriefcaseBusiness } from "lucide-react";
import "../AdminDashboard.css";
import "./AdminOperationalPages.css";
import { authFetch } from "../../services/api";

function downloadCsv(rows) {
  const csv = ["Metric,Value", ...rows.map(([label, value]) => `"${label}","${String(value).replaceAll('"', '""')}"`)].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = "workfolio-admin-report.csv"; link.click(); URL.revokeObjectURL(url);
}

export default function AdminReports() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      authFetch("/employees").then((response) => response.ok ? response.json() : Promise.reject(new Error("employees"))),
      authFetch("/projects").then((response) => response.ok ? response.json() : Promise.reject(new Error("projects"))),
      authFetch("/leaves/admin/pending").then((response) => response.ok ? response.json() : Promise.reject(new Error("leave"))),
    ]).then(([employeeResult, projectResult, leaveResult]) => {
      if (!active) return;
      const employees = employeeResult.status === "fulfilled" && Array.isArray(employeeResult.value) ? employeeResult.value : null;
      const projects = projectResult.status === "fulfilled" && Array.isArray(projectResult.value) ? projectResult.value : null;
      const leave = leaveResult.status === "fulfilled" && Array.isArray(leaveResult.value) ? leaveResult.value : null;
      setReport({ total: employees?.length ?? null, active: employees?.filter((employee) => employee.active !== false).length ?? null, assignments: projects?.length ?? null, pendingLeave: leave?.length ?? null });
    });
    return () => { active = false; };
  }, []);

  const reportRows = useMemo(() => [
    ["Total employees", report?.total ?? "Unavailable"],
    ["Active employees", report?.active ?? "Unavailable"],
    ["Project assignments", report?.assignments ?? "Unavailable"],
    ["Pending leave requests", report?.pendingLeave ?? "Unavailable"],
    ["Attendance records", "Unavailable — no attendance API"],
  ], [report]);

  return <div className="admin-dashboard-page admin-operational-page admin-reports-page">
    <header className="admin-operational-heading"><span className="admin-operational-icon"><ChartNoAxesColumn size={22} /></span><div><span className="dashboard-eyebrow">ORGANIZATION INSIGHTS</span><h1>Reports</h1><p>Review and export available organization metrics.</p></div></header>
    <section className="admin-operational-stats admin-report-stats"><article><span><Users size={19} /></span><div><small>Total employees</small><strong>{report?.total ?? "—"}</strong></div></article><article><span><Users size={19} /></span><div><small>Active employees</small><strong>{report?.active ?? "—"}</strong></div></article><article><span><BriefcaseBusiness size={19} /></span><div><small>Project assignments</small><strong>{report?.assignments ?? "—"}</strong></div></article><article><span><CalendarDays size={19} /></span><div><small>Pending leave</small><strong>{report?.pendingLeave ?? "—"}</strong></div></article></section>
    <section className="admin-operational-panel" id="reports">
      <header className="admin-operational-panel-heading"><div><h2>Organization report</h2><p>Export currently available totals as a CSV file.</p></div><button type="button" className="admin-operational-secondary" onClick={() => downloadCsv(reportRows)}><Download size={16} /> Export CSV</button></header>
      <div className="admin-operational-table-wrap"><table className="admin-operational-table"><thead><tr><th>Metric</th><th>Value</th><th>Data</th></tr></thead><tbody>{reportRows.map(([label, value]) => <tr key={label}><td><strong>{label}</strong></td><td>{value}</td><td>{label === "Attendance records" ? "Not connected" : value === "Unavailable" ? "Unavailable" : "Live"}</td></tr>)}</tbody></table></div>
    </section>
  </div>;
}
