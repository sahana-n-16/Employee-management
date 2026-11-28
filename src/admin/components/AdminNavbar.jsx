import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Search, UserRound, Users, FolderKanban, ClipboardCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { authFetch } from "../../services/api";

export default function AdminNavbar() {
  const [query, setQuery] = useState("");
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pendingCount, setPendingCount] = useState(null);
  const [openMenu, setOpenMenu] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const adminName = user?.fullName || user?.name || "Admin";
  const adminInitial = adminName.trim().charAt(0).toUpperCase() || "A";

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      authFetch("/employees").then((response) => response.ok ? response.json() : []),
      authFetch("/projects").then((response) => response.ok ? response.json() : []),
      authFetch("/leaves/admin/pending").then((response) => response.ok ? response.json() : []),
    ]).then(([employeeResult, projectResult, leaveResult]) => {
      if (!active) return;
      if (employeeResult.status === "fulfilled" && Array.isArray(employeeResult.value)) setEmployees(employeeResult.value);
      if (projectResult.status === "fulfilled" && Array.isArray(projectResult.value)) setProjects(projectResult.value);
      if (leaveResult.status === "fulfilled" && Array.isArray(leaveResult.value)) setPendingCount(leaveResult.value.length);
    });
    return () => { active = false; };
  }, []);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const employeeResults = employees.filter((employee) => `${employee.fullName || ""} ${employee.companyEmail || ""} ${employee.id}`.toLowerCase().includes(needle))
      .slice(0, 4).map((employee) => ({ id: employee.id, title: employee.fullName, subtitle: employee.companyEmail || `Employee #${employee.id}`, icon: Users, to: `/employee-information/${employee.id}` }));
    const projectResults = projects.map((assignment) => assignment.project || assignment)
      .filter((project) => `${project.projectCode || ""} ${project.clientName || ""}`.toLowerCase().includes(needle))
      .slice(0, 3).map((project) => ({ id: project.id || project.projectCode, title: project.projectCode || "Project", subtitle: project.clientName || "Project record", icon: FolderKanban, to: "/admin-projects" }));
    return [...employeeResults, ...projectResults].slice(0, 6);
  }, [employees, projects, query]);

  const closeMenu = () => setOpenMenu("");

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!event.target.closest(".admin-navbar")) setOpenMenu("");
    };
    const closeOnEscape = (event) => { if (event.key === "Escape") setOpenMenu(""); };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <header className="admin-navbar">
      <div className="navbar-welcome">
        <div><h2>Admin Dashboard</h2></div>
      </div>
      <div className="admin-navbar-search-wrap">
        <label className="admin-navbar-search">
          <Search size={17} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setOpenMenu("search")} placeholder="Search employees, projects..." aria-label="Search employees and projects" />
        </label>
        {openMenu === "search" && query.trim() && <div className="admin-navbar-popover admin-search-results" role="listbox" aria-label="Search results">
          {results.length ? results.map(({ id, title, subtitle, icon: Icon, to }) => <button type="button" className="admin-search-result" key={`${to}-${id}`} onClick={() => { navigate(to); setQuery(""); closeMenu(); }}><span><Icon size={16} /></span><span><strong>{title}</strong><small>{subtitle}</small></span></button>) : <p className="admin-search-no-results">No employee or project matches.</p>}
        </div>}
      </div>
      <div className="navbar-actions">
        <div className="admin-navbar-menu-wrap">
          <button type="button" className={`notification-button ${openMenu === "notifications" ? "selected" : ""}`} aria-label="Notifications" aria-expanded={openMenu === "notifications"} onClick={() => setOpenMenu(openMenu === "notifications" ? "" : "notifications")}>
            <Bell size={18} />{pendingCount > 0 && <span className="notification-dot" aria-hidden="true"></span>}
          </button>
          {openMenu === "notifications" && <div className="admin-navbar-popover admin-notification-popover"><strong>Notifications</strong><p>{pendingCount === null ? "Checking pending requests…" : pendingCount ? `${pendingCount} leave ${pendingCount === 1 ? "request needs" : "requests need"} your review.` : "You’re all caught up."}</p><Link to="/admin-leaves" onClick={closeMenu}><ClipboardCheck size={15} /> Review leave requests</Link></div>}
        </div>
        <div className="admin-navbar-menu-wrap">
          <button type="button" className="admin-user admin-user-trigger" aria-expanded={openMenu === "profile"} onClick={() => setOpenMenu(openMenu === "profile" ? "" : "profile")}>
            <span className="admin-user-icon" aria-hidden="true">{adminInitial}</span><span className="admin-user-copy"><strong>{adminName}</strong><small>Administrator</small></span><ChevronDown size={14} />
          </button>
          {openMenu === "profile" && <div className="admin-navbar-popover admin-profile-popover"><div className="admin-profile-summary"><span className="admin-user-icon">{adminInitial}</span><span><strong>{adminName}</strong><small>Administrator</small></span></div><Link to="/admin-dashboard" onClick={closeMenu}><UserRound size={15} /> Dashboard</Link><Link to="/admin-employees" onClick={closeMenu}><Users size={15} /> Employee Details</Link></div>}
        </div>
      </div>
    </header>
  );
}
