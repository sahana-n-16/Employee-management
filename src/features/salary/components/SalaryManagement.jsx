import { useEffect, useState } from "react";
import { CalendarDays, Layers3, WalletCards } from "lucide-react";

import SalaryStructureForm from "./SalaryStructureForm";
import SalaryComponentForm from "./SalaryComponentForm";
import MonthlySalaryForm from "./MonthlySalaryForm";

function SalaryManagement({ employeeId = 1 }) {
  const [activeSection, setActiveSection] = useState("structure");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeSection]);

  const tabs = [
    {
      id: "structure",
      title: "Salary Structure",
      description: "Annual CTC and effective dates",
      icon: WalletCards,
    },
    {
      id: "components",
      title: "Salary Components",
      description: "Earnings and deductions",
      icon: Layers3,
    },
    {
      id: "monthly",
      title: "Monthly Salary",
      description: "Monthly pay and history",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="salary-workspace">
      <nav className="salary-subnav" aria-label="Salary sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              className={`salary-subnav-link ${isActive ? "active" : ""}`}
              onClick={() => setActiveSection(tab.id)}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="salary-subnav-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={2} />
              </span>
              <span className="salary-subnav-copy">
                <strong>{tab.title}</strong>
                <small>{tab.description}</small>
              </span>

            </button>
          );
        })}
      </nav>

      {activeSection === "structure" && (
        <section className="salary-workspace-panel" aria-label="Salary structure">
          <SalaryStructureForm employeeId={employeeId} />
        </section>
      )}

      {activeSection === "components" && (
        <section className="salary-workspace-panel" aria-label="Salary components">
          <SalaryComponentForm employeeId={employeeId} />
        </section>
      )}

      {activeSection === "monthly" && (
        <section className="salary-workspace-panel" aria-label="Monthly salary">
          <MonthlySalaryForm employeeId={employeeId} />
        </section>
      )}
    </div>
  );
}

export default SalaryManagement;
