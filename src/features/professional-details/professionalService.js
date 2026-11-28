
import { authFetch } from "../../services/api";

const API_BASE_URL = "/professional";


export const getProfessionalDetails = async (employeeId) => {
  const response = await authFetch(`${API_BASE_URL}/${employeeId}`);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch professional details. Status: ${response.status}`
    );
  }

  return response.json();
};

export const getOwnProfessionalDetails = async () => {
  const response = await authFetch(`${API_BASE_URL}/me`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const body = await response.text();
    let message = `Failed to fetch professional details. Status: ${response.status}`;
    try {
      const parsed = JSON.parse(body);
      message = parsed.message || message;
    } catch {
      if (body) message = body;
    }
    throw new Error(message);
  }

  return response.json();
};


export const createProfessionalDetails = async (employeeId, data) => {
  const response = await authFetch(`${API_BASE_URL}/${employeeId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to create professional details. Status: ${response.status}`
    );
  }

  return response.json();
};


export const updateProfessionalDetails = async (employeeId, data) => {
  const response = await authFetch(`${API_BASE_URL}/${employeeId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to update professional details. Status: ${response.status}`
    );
  }

  return response.json();
};


export const addEmploymentHistory = async (employeeId, data) => {
  const response = await authFetch(
    `${API_BASE_URL}/${employeeId}/employment-history`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to add employment history. Status: ${response.status}`
    );
  }

  return response.json();
};


export const getEmploymentHistory = async (employeeId) => {
  const response = await authFetch(
    `${API_BASE_URL}/${employeeId}/employment-history`
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch employment history. Status: ${response.status}`
    );
  }

  return response.json();
};


export const updateEmploymentHistoryDesignation = async (employeeId, historyId, designation) => {
  const response = await authFetch(
    `${API_BASE_URL}/${employeeId}/employment-history/${historyId}/designation?designation=${encodeURIComponent(designation)}`,
    { method: "PUT" }
  );

  if (!response.ok) {
    throw new Error(`Failed to update previous designation. Status: ${response.status}`);
  }

  return response.json();
};


export const deleteEmploymentHistory = async (employeeId, historyId) => {
  const response = await authFetch(
    `${API_BASE_URL}/${employeeId}/employment-history/${historyId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to delete employment record. Status: ${response.status}`
    );
  }


  return true;
};
