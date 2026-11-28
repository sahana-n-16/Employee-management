import { authFetch } from "./api";

const API_BASE_URL = "/employee/portal";

async function getEmployeePortalData(path, options = {}) {
  const response = await authFetch(`${API_BASE_URL}${path}`);

  if (
    response.status === 404 &&
    Object.prototype.hasOwnProperty.call(options, "notFoundValue")
  ) {
    return options.notFoundValue;
  }

  if (!response.ok) {
    const body = await response.text();
    let message = `Unable to load employee information (status ${response.status}).`;
    try {
      const parsed = JSON.parse(body);
      message = parsed.message || parsed.detail || message;
    } catch {
      if (body) message = body;
    }
    throw new Error(message);
  }

  return response.json();
}

export const getEmployeeCoreInformation = () =>
  getEmployeePortalData("/core");

export const getEmployeeEmploymentHistory = () =>
  getEmployeePortalData("/employment-history");

export const getEmployeeFinanceDetails = () =>
  getEmployeePortalData("/finance", { notFoundValue: null });

export const getEmployeeSalaryStructures = () =>
  getEmployeePortalData("/salary-structures");

export const getEmployeeSalaryComponents = () =>
  getEmployeePortalData("/salary-components");

export const getEmployeeProjects = () =>
  getEmployeePortalData("/projects");
