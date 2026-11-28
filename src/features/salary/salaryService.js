
import { authFetch } from "../../services/api";

const API_URL = "/salary";

async function apiRequest(url, options = {}) {
  const response = await authFetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;

    try {
      const responseText = await response.text();

      if (responseText) {
        try {
          const errorData = JSON.parse(responseText);

          errorMessage =
            errorData.message ||
            errorData.detail ||
            errorData.title ||
            errorData.error ||
            errorData.errors
              ?.map((item) =>
                item.defaultMessage || item.message || item
              )
              .join(", ") ||
            errorMessage;
        } catch {
          errorMessage = responseText;
        }
      }
    } catch {
      // Ignore read failure.
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) return null;

  return response.json();
}





export const createSalaryStructure = (employeeId, data) =>
  apiRequest(`${API_URL}/${employeeId}`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getSalaryStructures = (employeeId) =>
  apiRequest(`${API_URL}/${employeeId}`);

export const getActiveSalaryStructures = (employeeId) =>
  apiRequest(`${API_URL}/${employeeId}/active`);

export const updateSalaryStructure = (id, data) =>
  apiRequest(`${API_URL}/structure/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });





export const createSalaryComponent = (salaryStructureId, data) =>
  apiRequest(`${API_URL}/${salaryStructureId}/components`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getSalaryComponents = (salaryStructureId) =>
  apiRequest(`${API_URL}/${salaryStructureId}/components`);

export const updateSalaryComponent = (
  salaryStructureId,
  componentId,
  data
) =>
  apiRequest(
    `${API_URL}/${salaryStructureId}/components/${componentId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );

export const deleteSalaryComponent = (
  salaryStructureId,
  componentId
) =>
  apiRequest(
    `${API_URL}/${salaryStructureId}/components/${componentId}`,
    {
      method: "DELETE",
    }
  );

export const deleteAllSalaryComponents = (salaryStructureId) =>
  apiRequest(`${API_URL}/${salaryStructureId}/components`, {
    method: "DELETE",
  });






export const createMonthlySalary = (employeeId, data) =>
  apiRequest(`${API_URL}/${employeeId}/monthly`, {
    method: "POST",
    body: JSON.stringify(data),
  });


export const getMonthlySalaries = (employeeId) =>
  apiRequest(`${API_URL}/${employeeId}/monthly`);


export const getMonthlySalaryByPeriod = (
  employeeId,
  month,
  year
) =>
  apiRequest(
    `${API_URL}/${employeeId}/monthly/${month}/${year}`
  );


export const updateMonthlySalary = (
  employeeId,
  salaryId,
  data
) =>
  apiRequest(
    `${API_URL}/${employeeId}/monthly/${salaryId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );


export const markMonthlySalaryAsPaid = (
  employeeId,
  salaryId,
  paymentDate
) =>
  apiRequest(
    `${API_URL}/${employeeId}/monthly/${salaryId}/payment?paymentDate=${encodeURIComponent(paymentDate)}`,
    {
      method: "PATCH",
    }
  );


export const deleteMonthlySalary = (employeeId, salaryId) =>
  apiRequest(
    `${API_URL}/${employeeId}/monthly/${salaryId}`,
    {
      method: "DELETE",
    }
  );
