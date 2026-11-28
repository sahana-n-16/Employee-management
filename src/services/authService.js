
import api, { authFetch } from "./api";

export { authFetch };

// Employee account activation using company invitation
export const activateEmployee = async (activationData) => {
  const response = await api.post("/auth/activate", activationData);
  return response.data;
};

// Employee and Admin login
export const loginEmployee = async (loginData) => {
  const response = await api.post("/auth/login", loginData);
  return response.data;
};

// Forgot password
export const forgotPassword = async (emailData) => {
  const response = await api.post("/auth/forgot-password", emailData);
  return response.data;
};

// Reset password
export const resetPassword = async (passwordData) => {
  const response = await api.post("/auth/reset-password", passwordData);
  return response.data;
};

export default api;
