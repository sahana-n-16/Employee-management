import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Search, Eye, Users, Plus, Trash2, RotateCcw, History } from "lucide-react";
import { authFetch } from "../../services/api";

const getLocalDate = () => {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

const getRestoreDaysLeft = (employee) => {
  if (employee.active !== false || !employee.removedAt) return null;
  const expiresAt = new Date(employee.removedAt).getTime() + 30 * 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000)));
};

const addCurrentProjects = (employees, assignments) => {
  const currentByEmployee = new Map();
  const today = getLocalDate();

  assignments.forEach((assignment) => {
    const project = assignment?.project ?? assignment;
    const employee = assignment?.employee ?? project?.employee;
    const employeeId = employee?.id ?? assignment?.employeeId ?? project?.employeeId;
    if (employeeId == null) return;

    const endDate = project?.endDate;
    if (endDate && endDate < today) return;

    const managerName =
      project?.reportingManager?.fullName ??
      project?.reportingManagerName ??
      assignment?.reportingManager?.fullName ??
      assignment?.manager?.fullName ??
      null;
    const currentAssignment = currentByEmployee.get(String(employeeId));

    if (!currentAssignment || String(project?.startDate ?? "") > String(currentAssignment.project?.startDate ?? "")) {
      currentByEmployee.set(String(employeeId), { project, managerName });
    }
  });

  return employees.map((employee) => {
    const current = currentByEmployee.get(String(employee.id));
    return {
      ...employee,
      currentProject: current?.project ?? null,
      managerName:
        current?.managerName ?? employee.manager?.fullName ?? employee.managerName ?? null,
    };
  });
};

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [updatingEmployeeId, setUpdatingEmployeeId] = useState(null);
  const [directoryView, setDirectoryView] = useState("active");

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let active = true;

    const loadEmployees = async () => {
      const [employeeResult, assignmentResult] = await Promise.allSettled([
        authFetch("/employees").then((response) => {
          if (!response.ok) throw new Error("Failed to fetch employees");
          return response.json();
        }),
        authFetch("/projects").then((response) => {
          if (!response.ok) throw new Error("Failed to fetch project assignments");
          return response.json();
        }),
      ]);

      if (!active) return;

      if (employeeResult.status === "fulfilled" && Array.isArray(employeeResult.value)) {
        const employeeRows = employeeResult.value;
        const assignments = assignmentResult.status === "fulfilled" && Array.isArray(assignmentResult.value)
          ? assignmentResult.value
          : [];
        const employeesWithProjects = addCurrentProjects(employeeRows, assignments);
        const professionalResults = await Promise.allSettled(
          employeeRows.map(async (employee) => {
            const response = await authFetch(`/professional/${employee.id}`);
            if (!response.ok) return { id: employee.id, managerName: null };
            const details = await response.json();
            return {
              id: employee.id,
              managerName: details.reportingManager?.trim() || null,
            };
          })
        );
        const managerByEmployee = new Map(
          professionalResults
            .filter((result) => result.status === "fulfilled" && result.value.managerName)
            .map((result) => [String(result.value.id), result.value.managerName])
        );

        setEmployees(
          employeesWithProjects.map((employee) => ({
            ...employee,
            managerName: managerByEmployee.get(String(employee.id)) || employee.managerName,
          }))
        );

        if (assignmentResult.status === "rejected") {
          console.error("Could not load employee project assignments:", assignmentResult.reason);
        }
      } else {
        console.error(
          "Could not load employees:",
          employeeResult.status === "rejected" ? employeeResult.reason : "Invalid employee response"
        );
        setEmployees([]);
      }

      setLoading(false);
    };

    loadEmployees();
    return () => {
      active = false;
    };
  }, [location.key]);

  useEffect(() => {
    const message = sessionStorage.getItem("employeeCreateSuccess");
    if (!message) return;

    const timer = window.setTimeout(() => {
      sessionStorage.removeItem("employeeCreateSuccess");
      setSuccessMessage(message);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [location.key]);

  useEffect(() => {
    if (!successMessage) return undefined;
    const timer = setTimeout(() => setSuccessMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    if (!errorMessage) return undefined;
    const timer = setTimeout(() => setErrorMessage(""), 5000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  const changeEmployeeStatus = async (employee) => {
    const isActive = employee.active !== false;
    const action = isActive ? "remove" : "restore";
    if (isActive && !window.confirm(`Remove ${employee.fullName} from the active directory? Their employee records will be kept in history.`)) {
      return;
    }

    setUpdatingEmployeeId(employee.id);
    setErrorMessage("");
    try {
      const response = await authFetch(`/employees/${employee.id}/${action}`, { method: "PATCH" });
      if (!response.ok) {
        const details = await response.text();
        throw new Error(details || `Could not ${action} this employee.`);
      }
      setEmployees((current) => current.map((row) => row.id === employee.id ? { ...row, active: !isActive } : row));
      setSuccessMessage(isActive ? `${employee.fullName} was moved to history. You can restore them for 30 days.` : `${employee.fullName} was restored to the active directory.`);
    } catch (error) {
      setErrorMessage(error.message || `Could not ${action} this employee.`);
    } finally {
      setUpdatingEmployeeId(null);
    }
  };

  const filteredEmployees = employees.filter((employee) =>
    `${employee.id} ${employee.fullName} ${employee.companyEmail} ${employee.managerName ?? ""} ${employee.currentProject?.projectCode ?? ""} ${employee.currentProject?.clientName ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );
  const activeEmployees = filteredEmployees.filter((employee) => employee.active !== false);
  const historyEmployees = filteredEmployees.filter((employee) => employee.active === false);
  const displayedEmployees = directoryView === "history" ? historyEmployees : activeEmployees;

  return (
    <div className="employee-list-page">
      {successMessage && (
        <div className="wf-toast wf-toast-success" role="status" aria-live="polite">
          <span className="wf-toast-icon" aria-hidden="true">✓</span>
          <span className="wf-toast-message">{successMessage}</span>
          <button type="button" className="wf-toast-close" onClick={() => setSuccessMessage("")} aria-label="Dismiss success notification">×</button>
        </div>
      )}
      {errorMessage && (
        <div className="wf-toast wf-toast-error" role="alert" aria-live="assertive">
          <span className="wf-toast-icon" aria-hidden="true">!</span>
          <span className="wf-toast-message">{errorMessage}</span>
          <button type="button" className="wf-toast-close" onClick={() => setErrorMessage("")} aria-label="Dismiss error notification">×</button>
        </div>
      )}
      <div className="employee-list-heading">
        <div className="employee-list-title-group">
          <span className="employee-list-title-icon" aria-hidden="true"><Users size={22} /></span>
          <div>
            <span className="employee-list-eyebrow">TEAM DIRECTORY</span>
            <h1>Employee Details</h1>
            <p>View and manage all employees in your organization.</p>
          </div>
        </div>

        <div className="employee-list-actions">
          <button type="button" className="employee-add-button" onClick={() => navigate("/employee-information/new", { state: { backgroundLocation: location } })}>
            <Plus size={18} />
            <span>Add Employee</span>
          </button>
          <div className="employee-count">
            <Users size={20} />
            <span>{employees.filter((employee) => employee.active !== false).length} Active</span>
          </div>
        </div>
      </div>

      <div className={`employee-table-card ${directoryView === "history" ? "employee-directory-history-card" : ""}`}>
        <div className="employee-table-toolbar">
          <div className="employee-table-title">
            <h2>{directoryView === "history" ? "Employee History" : "Active Employees"}</h2>
            <p>{directoryView === "history" ? "Removed employees and their retained records." : "Browse active employee records and open a profile to view details."}</p>
          </div>

          <div className="employee-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="employee-directory-tabs" role="tablist" aria-label="Employee directory views">
          <button type="button" role="tab" aria-selected={directoryView === "active"} className={directoryView === "active" ? "active" : ""} onClick={() => setDirectoryView("active")}>
            <Users size={16} /> Active Employees <span>{employees.filter((employee) => employee.active !== false).length}</span>
          </button>
          <button type="button" role="tab" aria-selected={directoryView === "history"} className={directoryView === "history" ? "active" : ""} onClick={() => setDirectoryView("history")}>
            <History size={16} /> Employee History <span>{employees.filter((employee) => employee.active === false).length}</span>
          </button>
        </div>
        {directoryView === "history" && (
          <div className="employee-history-retention-note" role="note">
            <History size={16} />
            <span>Employee records stay in this history. Restore is available for 30 days after removal; afterward, records remain archived.</span>
          </div>
        )}
        <div className="table-responsive">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Company Email</th>
                <th>Manager Name</th>
                <th>Current Project</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="no-employees">Loading employees...</td>
                </tr>
              ) : displayedEmployees.length > 0 ? (
                displayedEmployees.map((employee) => (
                  <tr key={employee.id} className={employee.active === false ? "employee-archived-row" : undefined}>
                    <td>
                      <div className="employee-name-cell">
                        <span className="employee-initials" aria-hidden="true">
                          {employee.fullName?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                        </span>
                        <span className="employee-row-name">{employee.fullName}</span>
                        {employee.active === false && <span className="employee-history-badge">Removed</span>}
                      </div>
                    </td>
                    <td>{employee.companyEmail}</td>
                    <td>{employee.managerName || <span className="employee-table-empty">—</span>}</td>
                    <td>
                      {employee.currentProject ? (
                        <div className="employee-project-cell">
                          <strong>{employee.currentProject.projectCode || "Project"}</strong>
                          <small>{employee.currentProject.clientName || "Current assignment"}</small>
                        </div>
                      ) : (
                        <span className="employee-no-current-project">No active project</span>
                      )}
                    </td>
                    <td>
                      <div className="employee-row-actions">
                        <button
                          type="button"
                          className="view-employee-button"
                          title="View employee"
                          aria-label={`View ${employee.fullName}'s profile`}
                          onClick={() => navigate(`/employee-information/${employee.id}`)}
                        >
                          <Eye size={18} />
                        </button>
                        {employee.active !== false || getRestoreDaysLeft(employee) !== 0 ? (
                          <button
                            type="button"
                            className={`employee-status-button ${employee.active === false ? "restore" : "remove"}`}
                            title={employee.active === false ? "Restore available for 30 days after removal" : "Remove employee"}
                            aria-label={`${employee.active === false ? "Restore" : "Remove"} ${employee.fullName}`}
                            disabled={updatingEmployeeId === employee.id}
                            onClick={() => changeEmployeeStatus(employee)}
                          >
                            {employee.active === false ? <RotateCcw size={15} /> : <Trash2 size={15} />}
                            <span>{employee.active === false ? "Restore" : "Remove"}</span>
                          </button>
                        ) : <span className="employee-history-expired">Archived</span>}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-employees">{directoryView === "history" ? "No employee history yet." : "No active employees found."}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}



