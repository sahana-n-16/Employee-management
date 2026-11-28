
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <h2>Welcome, {user?.fullName}!</h2>
      <p>Welcome to the Workfolio Admin Panel.</p>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default AdminDashboard;
