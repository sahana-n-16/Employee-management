import "../AdminDashboard.css";
import "../AdminTheme.css";
import { useEffect, useState } from "react";
import { useLocation, Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

export default function AdminLayout() {
  const location = useLocation();
  const [activeEmployeeSection, setActiveEmployeeSection] = useState("employee");

  useEffect(() => {
    if (!location.pathname.startsWith("/employee-information/")) {
      Promise.resolve().then(() => setActiveEmployeeSection("employee"));
    }
  }, [location.pathname]);

  return (
    <div className="admin-layout">
      <AdminSidebar
        activeEmployeeSection={activeEmployeeSection}
        onEmployeeSectionChange={setActiveEmployeeSection}
      />

      <div className="admin-main">
        <AdminNavbar />

        <main>
          <Outlet context={{ activeEmployeeSection, setActiveEmployeeSection }} />
        </main>
      </div>
    </div>
  );
}
