import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import AdminLayout from "./admin/components/AdminLayout";
import AdminAttendance from "./admin/pages/AdminAttendance";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProjects from "./admin/pages/AdminProjects";
import AdminReports from "./admin/pages/AdminReports";
import EmployeeList from "./admin/pages/EmployeeList";
import LeaveManagement from "./admin/pages/LeaveManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import EmployeeInformation from "./EmployeeInformation";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import EmployeeDashboard from "./pages/EmployeeDashboard";

function AppRoutes() {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation;

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-employees" element={<EmployeeList />} />
          <Route path="/admin-attendance" element={<AdminAttendance />} />
          <Route path="/admin-leaves" element={<LeaveManagement />} />
          <Route path="/admin-projects" element={<AdminProjects />} />
          <Route path="/admin-reports" element={<AdminReports />} />
          <Route
            path="/employee-information/:employeeId"
            element={<EmployeeInformation />}
          />
        </Route>

        <Route
          path="/employee-dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "EMPLOYEE"]}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route
            path="/employee-information/:employeeId"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <EmployeeInformation modal />
              </ProtectedRoute>
            }
          />
        </Routes>
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
