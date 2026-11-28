import { useState } from 'react';
import { addProject, updateProject } from '../projectService';

export default function ProjectForm({ employeeId, projectToEdit, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    projectCode: projectToEdit ? projectToEdit.projectCode : '',
    clientName: projectToEdit ? projectToEdit.clientName : '',
    startDate: projectToEdit ? projectToEdit.startDate : '',
    endDate: projectToEdit ? projectToEdit.endDate : '',
    employeeId: employeeId || '',
    tasks: projectToEdit ? projectToEdit.tasks : '',
    responsibilities: projectToEdit ? projectToEdit.responsibilities : ''
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setErrorMessage("");
    setFormData((current) => ({ ...current, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetEmployeeId = Number(formData.employeeId);

    if (!targetEmployeeId || targetEmployeeId <= 0) {
      setErrorMessage("Please enter a valid Employee ID.");
      return;
    }

    try {
      setLoading(true);
      if (projectToEdit) {
        await updateProject(projectToEdit.id, { ...formData, employeeId: targetEmployeeId });

      } else {
        await addProject(targetEmployeeId, formData);

      }
      onSave(projectToEdit ? "Project updated successfully." : "Project added successfully.");
    } catch (err) {
      const responseMessage = err.response?.data;
      setErrorMessage(
        typeof responseMessage === "string" && responseMessage.trim()
          ? responseMessage
          : "Could not save the project. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal fade show d-block project-form-overlay" role="dialog" aria-modal="true" aria-labelledby="projectFormTitle" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px' }}>

          <div className="modal-header project-form-header">
            <div className="project-form-heading">
              <span className="project-form-heading-icon" aria-hidden="true">▥</span>
              <div>
                <h5 className="modal-title fw-bold" id="projectFormTitle">
                  {projectToEdit ? 'Edit Project' : 'Add New Project'}
                </h5>
                <p>{projectToEdit ? 'Update this employee project assignment' : 'Add a project to this employee’s history'}</p>
              </div>
            </div>
            <button type="button" className="btn-close" onClick={onCancel} aria-label="Close project form"></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              {errorMessage && (
                <div className="wf-toast wf-toast-error project-form-notice" role="alert" aria-live="polite">
                  <span className="wf-toast-icon" aria-hidden="true">!</span>
                  <span className="wf-toast-message">{errorMessage}</span>
                </div>
              )}
              <div className="project-form-fields-panel">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Project Code *</label>
                  <input required type="text" name="projectCode" className="form-control" value={formData.projectCode} onChange={handleChange} placeholder="e.g. PRJ-001" autoComplete="off" />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Client/Project Name *</label>
                  <input required type="text" name="clientName" className="form-control" value={formData.clientName} onChange={handleChange} placeholder="e.g. Amazon" />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Start Date *</label>
                  <input required type="date" name="startDate" className="form-control" value={formData.startDate} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">End Date</label>
                  <input type="date" name="endDate" className="form-control" value={formData.endDate} onChange={handleChange} />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">Employee ID *</label>
                  <input required type="number" name="employeeId" className="form-control" value={formData.employeeId} onChange={handleChange} placeholder="e.g. 5" />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold small">Tasks</label>
                  <textarea name="tasks" className="form-control" rows="2" value={formData.tasks} onChange={handleChange} placeholder="e.g. Frontend Development"></textarea>
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">Responsibilities</label>
                  <textarea name="responsibilities" className="form-control" rows="2" value={formData.responsibilities} onChange={handleChange} placeholder="e.g. Leading the UI team"></textarea>
                </div>
              </div>
            </div>

            </div>
            <div className="modal-footer border-top-0 pt-0 pb-4 px-4">
              <button type="button" className="btn-cancel" onClick={onCancel}>Cancel</button>
              <button type="submit" className="btn-save" disabled={loading}>
                {loading ? 'Saving...' : (projectToEdit ? 'Update Project' : 'Save Project')}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}





