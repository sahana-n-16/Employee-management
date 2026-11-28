
import { useState, useEffect } from "react";
import { getAllProjects, deleteProject } from "../projectService";
import ProjectForm from "./ProjectForm";
import "./ProjectStyles.css";

export default function ProjectHistory({ employeeId = null }) {
  const isEmployeeScoped = employeeId !== null && employeeId !== undefined && String(employeeId).trim() !== "";
  const [allProjects, setAllProjects] = useState([]);
  const [filterEmployeeId, setFilterEmployeeId] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [viewingProject, setViewingProject] = useState(null);
  const [notification, setNotification] = useState(null);

  const loadAllProjects = async () => {
    try {
      setLoading(true);
      const data = await getAllProjects();
      setAllProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setAllProjects([]);
      setNotification({ type: "error", message: "Could not load project history. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllProjects();
  }, []);

  useEffect(() => {
    if (!notification) return undefined;

    const timeout = setTimeout(() => setNotification(null), 4000);
    return () => clearTimeout(timeout);
  }, [notification]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilterEmployeeId(searchInput.trim());
  };

  const handleResetFilter = () => {
    setSearchInput("");
    setFilterEmployeeId("");
  };

  const handleProjectSaved = (message) => {
    setShowModal(false);
    setEditingProject(null);
    setNotification({ type: "success", message });
    loadAllProjects();
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await deleteProject(projectId);
      setNotification({ type: "success", message: "Project deleted successfully." });
      loadAllProjects();
    } catch (err) {
      console.error(err);
      setNotification({ type: "error", message: "Could not delete the project. Please try again." });
    }
  };

  const isCurrentProject = (endDate) => {
    if (!endDate) return true;

    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    return endDate >= today;
  };

  const formatDate = (date) => {
    if (!date) return "Ongoing";

    const [year, month, day] = date.split("-");
    if (!year || !month || !day) return date;

    return `${day}/${month}/${year}`;
  };



  const displayedProjects = isEmployeeScoped
    ? allProjects.filter(
        (proj) => String(proj.employeeId) === String(employeeId)
      )
    : filterEmployeeId
    ? allProjects.filter(
        (proj) => String(proj.employeeId) === filterEmployeeId
      )
    : allProjects;

  const closeDetails = () => setViewingProject(null);

  return (
    <div
      className="card p-4 shadow-sm mb-4 project-history-card"
      style={{
        border: "1px solid #dce3ed",
        borderLeft: "5px solid #4966d1",
        borderRadius: "12px",
      }}
    >
      {notification && (
        <div
          className={`wf-toast ${notification.type === "success" ? "wf-toast-success" : "wf-toast-error"}`}
          role="status"
          aria-live="polite"
        >
          <span className="wf-toast-icon" aria-hidden="true">
            {notification.type === "success" ? "✓" : "!"}
          </span>
          <span className="wf-toast-message">{notification.message}</span>
          <button
            type="button"
            className="wf-toast-close"
            onClick={() => setNotification(null)}
            aria-label="Dismiss project notification"
          >
            ×
          </button>
        </div>
      )}

      {            }
      <div className="project-history-actions">

        <button
          type="button"
          className="btn btn-primary fw-semibold px-4 py-2"
          onClick={() => {
            setEditingProject(null);
            setShowModal(true);
          }}
        >
          + Add Project
        </button>
      </div>

      {                                                    }
      {!isEmployeeScoped && (
        <form
          onSubmit={handleSearch}
          className="d-flex flex-wrap align-items-end gap-2 mb-4"
        >
          <div>
            <label
              htmlFor="projectEmployeeFilter"
              className="form-label small fw-semibold"
            >
              Filter by Employee ID
            </label>

            <input
              id="projectEmployeeFilter"
              type="number"
              min="1"
              className="form-control"
              style={{ width: "170px" }}
              placeholder="e.g. 5"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-outline-primary">
            Filter
          </button>

          {filterEmployeeId && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleResetFilter}
            >
              Show All
            </button>
          )}
        </form>
      )}

      {                   }
      <div className="table-responsive border rounded-3">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th className="py-3 px-3">Status</th>
              {!isEmployeeScoped && <th className="py-3 px-3">Employee</th>}
              <th className="py-3 px-3">Project Details</th>
              <th className="py-3 px-3">Duration</th>
              <th className="py-3 px-3">Work Details</th>
              <th className="py-3 px-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={isEmployeeScoped ? 5 : 6}
                  className="text-center py-5 text-muted"
                >
                  Loading projects...
                </td>
              </tr>
            ) : displayedProjects.length === 0 ? (
              <tr>
                <td
                  colSpan={isEmployeeScoped ? 5 : 6}
                  className="text-center py-5 text-muted"
                >
                  {isEmployeeScoped
                    ? "No projects assigned to this employee yet."
                    : filterEmployeeId
                    ? `No projects found for Employee ID ${filterEmployeeId}.`
                    : 'No projects assigned yet. Click "+ Add Project" to create one.'}
                </td>
              </tr>
            ) : (
              displayedProjects.map((proj) => {
                const current = isCurrentProject(proj.endDate);

                return (
                  <tr key={proj.id}>
                    <td className="px-3 py-3">
                      <span
                        className={`badge rounded-pill ${
                          current ? "project-status-current" : "project-status-previous"
                        }`}
                      >
                        {current ? "Current" : "Previous"}
                      </span>
                    </td>

                    {!isEmployeeScoped && (
                      <td className="px-3 py-3">
                        <div className="fw-semibold text-dark">
                          {proj.employeeName ||
                            `Employee #${proj.employeeId}`}
                        </div>
                        <small className="text-muted">
                          ID: {proj.employeeId}
                        </small>
                      </td>
                    )}

                    <td className="px-3 py-3">
                      <div className="project-code-text fw-bold">
                        {proj.projectCode}
                      </div>
                      <small className="text-muted">
                        {proj.clientName || "-"}
                      </small>
                    </td>

                    <td className="px-3 py-3">
                      <div className="small fw-semibold project-date-start">
                        {formatDate(proj.startDate)}
                      </div>
                      <small className="text-muted">
                        to {formatDate(proj.endDate)}
                      </small>
                    </td>

                                        <td className="px-3 py-3">
                      <button
                        type="button"
                        className="btn btn-sm text-nowrap project-view-button"
                        onClick={() => setViewingProject(proj)}
                      >
                        View Details
                      </button>
                    </td>

                    <td className="px-3 py-3">
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm project-edit-button"
                          onClick={() => {
                            setEditingProject(proj);
                            setShowModal(true);
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(proj.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {                     }
      {showModal && (
        <ProjectForm
          employeeId={
            (isEmployeeScoped ? employeeId : null) ||
            (editingProject
              ? editingProject.employeeId
              : filterEmployeeId)
          }
          projectToEdit={editingProject}
          onSave={handleProjectSaved}
          onCancel={() => {
            setShowModal(false);
            setEditingProject(null);
          }}
        />
      )}

      {                        }
      {viewingProject && (
        <div
          className="modal fade show d-block project-details-overlay"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="projectDetailsTitle"
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            zIndex: 1055,
          }}
          onClick={closeDetails}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="modal-content shadow-lg overflow-hidden"
              style={{
                border: "1px solid #e2e8f0",
                borderLeft: "5px solid #4966d1",
                borderRadius: "14px",
              }}
            >
              <div
                className="modal-header px-4 py-3"
                style={{
                  backgroundColor: "#f8faff",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <div>
                  <small
                    className="fw-semibold text-uppercase"
                    style={{
                      color: "#64748b",
                      letterSpacing: "1px",
                      fontSize: "11px",
                    }}
                  >
                    Project Information
                  </small>

                  <h5
                    className="modal-title fw-bold mt-1"
                    id="projectDetailsTitle"
                    style={{ color: "#172E50" }}
                  >
                    {viewingProject.projectCode} -{" "}
                    {viewingProject.clientName || "Unnamed Project"}
                  </h5>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={closeDetails}
                />
              </div>

              <div className="modal-body p-4">
                <div className="mb-4">
                  <h6 className="fw-bold mb-3" style={{ color: "#172E50" }}>
                    Tasks
                  </h6>

                  <div
                    className="p-3 rounded-3"
                    style={{
                      backgroundColor: "#f2f4ff",
                      borderLeft: "4px solid #6685e8",
                      color: "#334155",
                      lineHeight: "1.7",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {viewingProject.tasks || "No tasks specified"}
                  </div>
                </div>

                <div>
                  <h6 className="fw-bold mb-3" style={{ color: "#172E50" }}>
                    Responsibilities
                  </h6>

                  <div
                    className="p-3 rounded-3"
                    style={{
                      backgroundColor: "#f2f4ff",
                      borderLeft: "4px solid #6685e8",
                      color: "#334155",
                      lineHeight: "1.7",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {viewingProject.responsibilities ||
                      "No responsibilities specified"}
                  </div>
                </div>
              </div>

              <div
                className="modal-footer px-4 py-3"
                style={{
                  backgroundColor: "#f8faff",
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary px-4 fw-semibold"
                  onClick={closeDetails}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}









