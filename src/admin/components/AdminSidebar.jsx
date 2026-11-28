import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ArrowLeft,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CalendarCheck,
  ClipboardList,
  Crown,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  ChartNoAxesColumn,
  Settings,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";

const employeeSections = [
  { id: "employee", label: "Employee Details", icon: UserRound },
  { id: "professional", label: "Professional Details", icon: BriefcaseBusiness },
  { id: "projects", label: "Project Details", icon: ClipboardList },
  { id: "finance", label: "Finance Details", icon: WalletCards },
  { id: "salary", label: "Salary Details", icon: Banknote },
];

export default function AdminSidebar({ activeEmployeeSection, onEmployeeSectionChange }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const isEmployeeArea = location.pathname.startsWith("/employee-information/");
  const isAddingEmployee = location.pathname === "/employee-information/new";

  return (
    <aside className={`admin-sidebar ${isEmployeeArea ? "admin-sidebar-employee-mode" : ""}`}>
      <div className="admin-logo">
        <span className="admin-logo-mark"><Building2 size={22} /></span>
        <h2>Workfolio</h2>
      </div>

      {!isEmployeeArea && <div className="sidebar-portal-label"><Crown size={15} /><span>Admin Portal</span></div>}

      <p className="sidebar-heading">{isEmployeeArea ? "EMPLOYEE INFORMATION" : "MAIN MENU"}</p>

      {isEmployeeArea ? (
        <nav className="sidebar-nav sidebar-employee-nav" aria-label="Employee information navigation">
          <button type="button" className="sidebar-link sidebar-employee-back" onClick={() => navigate("/admin-employees")}>
            <ArrowLeft size={19} />
            <span>Back to Employee List</span>
          </button>

          {!isAddingEmployee && (
            <div className="sidebar-employee-section-group">
              <p className="sidebar-employee-section-heading">EMPLOYEE SECTIONS</p>
              {employeeSections.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`sidebar-link sidebar-employee-link ${activeEmployeeSection === id ? "active" : ""}`}
                  onClick={() => onEmployeeSectionChange(id)}
                  aria-current={activeEmployeeSection === id ? "page" : undefined}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </nav>
      ) : (
        <nav className="sidebar-nav">
          <NavLink to="/admin-dashboard" className="sidebar-link">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/admin-employees" className="sidebar-link">
            <Users size={20} />
            <span>Employee Details</span>
          </NavLink>

          <NavLink to="/admin-projects" className="sidebar-link">
            <FolderKanban size={20} />
            <span>Project Details</span>
          </NavLink>

          <NavLink to="/admin-attendance" className="sidebar-link">
            <CalendarCheck size={20} />
            <span>Attendance Details</span>
          </NavLink>

          <NavLink to="/admin-leaves" className="sidebar-link">
            <ClipboardList size={20} />
            <span>Leave Details</span>
          </NavLink>

          <NavLink to="/admin-reports" className="sidebar-link">
            <ChartNoAxesColumn size={20} />
            <span>Reports</span>
          </NavLink>
        </nav>
      )}

      <div className="sidebar-bottom">
        <NavLink to="/admin-settings" className="sidebar-link">
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>

        <button
          type="button"
          className="sidebar-link logout-link"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
