import ProjectHistory from "./ProjectHistory";

function EmployeeProjectDetails({ employeeId }) {
  const hasEmployeeId = employeeId !== null && employeeId !== undefined && String(employeeId).trim() !== "";

  if (!hasEmployeeId) {
    return (
      <div className="employee-info-alert" role="status">
        Employee ID is missing. Reload the employee record to view project history.
      </div>
    );
  }

  return <ProjectHistory employeeId={employeeId} />;
}

export default EmployeeProjectDetails;
