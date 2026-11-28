
import { useEffect, useState } from "react";

import "../styles/AttendanceLeave.css";
import { authFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialAttendance = [];

const initialHolidays = [];

function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function formatAttendanceTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function mapAttendanceRecord(record) {
  return {
    id: record.id,
    date: record.attendanceDate,
    checkIn: formatAttendanceTime(record.checkInAt),
    checkOut: formatAttendanceTime(record.checkOutAt),
    status: "Present",
  };
}

const leaveTypeValues = {
  "Casual Leave": "CASUAL",
  "Sick Leave": "SICK",
  "Earned Leave": "EARNED",
  "Personal Leave": "PERSONAL",
  "Unpaid Leave": "UNPAID",
};

function mapLeaveApplication(application) {
  const leaveType = String(application.leaveType || "").toUpperCase();
  const leaveStatus = String(application.status || "PENDING").toUpperCase();
  const leaveLabels = {
    CASUAL: "Casual Leave",
    SICK: "Sick Leave",
    EARNED: "Earned Leave",
    PERSONAL: "Personal Leave",
    UNPAID: "Unpaid Leave",
  };
  const statusLabels = {
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  };

  return {
    id: application.id,
    type: leaveLabels[leaveType] || application.leaveType,
    from: application.startDate,
    to: application.endDate,
    reason: application.reason,
    appliedOn: application.appliedAt ? application.appliedAt.slice(0, 10) : "",
    status: statusLabels[leaveStatus] || application.status,
  };
}

async function readApiResponse(response, fallbackMessage) {
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new Error(data?.message || data?.error || (typeof data === "string" && data) || fallbackMessage);
  }
  return data;
}

export default function AttendanceLeave() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("attendance");

  const [attendance, setAttendance] = useState(initialAttendance);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");

  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");

  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [leaveLoading, setLeaveLoading] = useState(true);
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);
  const [leaveError, setLeaveError] = useState("");

  const employeeId = Number(user?.employmentId);
  const today = dateKey();
  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const checkIn = todayAttendance?.checkIn || "";
  const checkOut = todayAttendance?.checkOut || "";

  useEffect(() => {
    let cancelled = false;

    const loadAttendance = async () => {
      try {
        if (!Number.isSafeInteger(employeeId) || employeeId <= 0) {
          throw new Error("Your employee ID is unavailable. Please sign in again.");
        }

        const [dailyResponse, monthlyResponse] = await Promise.all([
          authFetch(`/attendance/${employeeId}/daily?date=${encodeURIComponent(today)}`),
          authFetch(`/attendance/${employeeId}/monthly?year=${today.slice(0, 4)}&month=${Number(today.slice(5, 7))}`),
        ]);
        const dailyData = dailyResponse.status === 404
          ? null
          : await readApiResponse(dailyResponse, "Today's attendance could not be loaded.");
        const monthlyData = await readApiResponse(monthlyResponse, "Monthly attendance could not be loaded.");

        if (!Array.isArray(monthlyData)) {
          throw new Error("The attendance service returned an unexpected monthly response.");
        }

        if (!cancelled) {
          const records = monthlyData.map(mapAttendanceRecord);
          setAttendance(records);
          setTodayAttendance(dailyData ? mapAttendanceRecord(dailyData) : null);
          setAttendanceError("");
        }
      } catch (error) {
        if (!cancelled) setAttendanceError(error.message || "Attendance information could not be loaded.");
      } finally {
        if (!cancelled) setAttendanceLoading(false);
      }
    };

    loadAttendance();
    return () => { cancelled = true; };
  }, [employeeId, today]);

  useEffect(() => {
    let cancelled = false;

    const loadLeaveData = async () => {
      try {
        if (!Number.isSafeInteger(employeeId) || employeeId <= 0) {
          throw new Error("Your employee ID is unavailable. Please sign in again.");
        }

        const [historyResponse, balanceResponse] = await Promise.all([
          authFetch(`/leaves/${employeeId}`),
          authFetch(`/leaves/balance/${employeeId}`),
        ]);
        const [history, balances] = await Promise.all([
          readApiResponse(historyResponse, "Leave history could not be loaded."),
          readApiResponse(balanceResponse, "Leave balances could not be loaded."),
        ]);

        if (!Array.isArray(history) || !Array.isArray(balances)) {
          throw new Error("The leave service returned an unexpected response.");
        }

        if (!cancelled) {
          setLeaveRequests(
            history
              .map(mapLeaveApplication)
              .sort((left, right) => right.appliedOn.localeCompare(left.appliedOn))
          );
          setLeaveBalances(balances);
          setLeaveError("");
        }
      } catch (error) {
        if (!cancelled) setLeaveError(error.message || "Leave information could not be loaded.");
      } finally {
        if (!cancelled) setLeaveLoading(false);
      }
    };

    loadLeaveData();
    return () => { cancelled = true; };
  }, [employeeId]);

  const saveAttendanceRecord = (serverRecord) => {
    const record = mapAttendanceRecord(serverRecord);
    setTodayAttendance(record);
    setAttendance((previous) => [
      record,
      ...previous.filter((item) => item.date !== record.date),
    ].sort((left, right) => right.date.localeCompare(left.date)));
  };

  const handleCheckIn = async () => {
    if (checkIn || attendanceSubmitting) return;

    setAttendanceSubmitting(true);
    setAttendanceError("");
    try {
      const response = await authFetch(`/attendance/${employeeId}/check-in`, { method: "POST" });
      const savedRecord = await readApiResponse(response, "Check-in could not be saved.");
      saveAttendanceRecord(savedRecord);
    } catch (error) {
      setAttendanceError(error.message || "Could not connect to the attendance service.");
    } finally {
      setAttendanceSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!checkIn || checkOut || attendanceSubmitting) return;

    setAttendanceSubmitting(true);
    setAttendanceError("");
    try {
      const response = await authFetch(`/attendance/${employeeId}/check-out`, { method: "POST" });
      const savedRecord = await readApiResponse(response, "Check-out could not be saved.");
      saveAttendanceRecord(savedRecord);
    } catch (error) {
      setAttendanceError(error.message || "Could not connect to the attendance service.");
    } finally {
      setAttendanceSubmitting(false);
    }
  };

  const handleLeaveSubmit = async (event) => {
    event.preventDefault();

    if (!fromDate || !toDate || !reason.trim()) {
      alert("Please complete all leave application fields.");
      return;
    }

    if (toDate < fromDate) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    setLeaveSubmitting(true);
    setLeaveError("");
    try {
      const response = await authFetch("/leaves/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaveType: leaveTypeValues[leaveType],
          startDate: fromDate,
          endDate: toDate,
          reason: reason.trim(),
        }),
      });
      const savedApplication = await readApiResponse(response, "Leave application could not be saved.");
      const savedRequest = mapLeaveApplication(savedApplication);

      setLeaveRequests((previous) => [savedRequest, ...previous.filter((item) => item.id !== savedRequest.id)]);
      setFromDate("");
      setToDate("");
      setReason("");
      alert("Leave application submitted successfully.");
      setActiveTab("history");
    } catch (error) {
      setLeaveError(error.message || "Could not connect to the leave service.");
    } finally {
      setLeaveSubmitting(false);
    }
  };

  const presentDays = attendance.length;
  const absentDays = 0;
  const lateDays = 0;

  const pendingLeaves = leaveRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  const approvedLeaves = leaveRequests.filter(
    (request) => request.status === "Approved"
  ).length;

  const rejectedLeaves = leaveRequests.filter(
    (request) => request.status === "Rejected"
  ).length;

  const tabs = [
    { id: "attendance", label: "Daily Attendance", icon: "◷" },
    { id: "monthly", label: "Monthly Records", icon: "▦" },
    { id: "apply", label: "Apply Leave", icon: "＋" },
    { id: "balance", label: "Leave Balance", icon: "◉" },
    { id: "history", label: "Leave History", icon: "▤" },
    { id: "holidays", label: "Holidays", icon: "☆" },
  ];

  const renderAttendance = () => (
    <>
      <div className="attendance-welcome">
        <div>
          <span>ATTENDANCE MANAGEMENT</span>
          <h2>Daily Attendance</h2>
          <p>Record and monitor your daily working hours.</p>
        </div>

        <div className="attendance-date">
          <span>Today's Date</span>
          <strong>{today}</strong>
        </div>
      </div>

      <div className="attendance-summary-grid">
        <div className="attendance-summary-card">
          <span className="summary-icon present-icon">✓</span>
          <p>Present Days</p>
          <h2>{presentDays}</h2>
        </div>

        <div className="attendance-summary-card">
          <span className="summary-icon absent-icon">✕</span>
          <p>Absent Days</p>
          <h2>{absentDays}</h2>
        </div>

        <div className="attendance-summary-card">
          <span className="summary-icon late-icon">◷</span>
          <p>Late Days</p>
          <h2>{lateDays}</h2>
        </div>
      </div>

      <div className="attendance-action-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Today's Work Session</h3>
            <p>Check in when you start work and check out when you finish.</p>
          </div>

          <span className="attendance-live-status">
            {checkIn
              ? checkOut
                ? "Completed"
                : "In Progress"
              : "Not Started"}
          </span>
        </div>

        <div className="attendance-clock-grid">
          <div className="attendance-clock-card">
            <span>CHECK IN TIME</span>
            <h2>{checkIn || "--:--"}</h2>
            <small>Work starting time</small>
          </div>

          <div className="attendance-clock-card">
            <span>CHECK OUT TIME</span>
            <h2>{checkOut || "--:--"}</h2>
            <small>Work ending time</small>
          </div>
        </div>

        <div className="attendance-buttons">
          <button
            type="button"
            className="checkin-button"
            onClick={handleCheckIn}
            disabled={attendanceLoading || attendanceSubmitting || Boolean(checkIn)}
          >
            {attendanceSubmitting && !checkIn ? "Checking in…" : "✓ Check In"}
          </button>

          <button
            type="button"
            className="checkout-button"
            onClick={handleCheckOut}
            disabled={attendanceLoading || attendanceSubmitting || !checkIn || Boolean(checkOut)}
          >
            {attendanceSubmitting && checkIn ? "Checking out…" : "⇥ Check Out"}
          </button>
        </div>

        <p className="attendance-note">
          Check-in and check-out times are saved to your attendance record.
        </p>
      </div>

      <div className="attendance-table-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Today's Attendance Record</h3>
            <p>Your recorded check-in and check-out details.</p>
          </div>
        </div>

        <AttendanceTable records={todayAttendance ? [todayAttendance] : []} loading={attendanceLoading} />
      </div>
    </>
  );

  const renderMonthly = () => (
    <div className="attendance-table-panel">
      <div className="attendance-page-heading">
        <span>ATTENDANCE REPORT</span>
        <h2>Monthly Attendance Records</h2>
        <p>Review your daily attendance throughout the month.</p>
      </div>

      <div className="monthly-attendance-info">
        <div>
          <span>Selected Month</span>
          <strong>{currentMonth}</strong>
        </div>

        <div>
          <span>Present</span>
          <strong>{presentDays}</strong>
        </div>

        <div>
          <span>Absent</span>
          <strong>{absentDays}</strong>
        </div>

        <div>
          <span>Late</span>
          <strong>{lateDays}</strong>
        </div>
      </div>

      <AttendanceTable records={attendance} loading={attendanceLoading} />
    </div>
  );

  const renderApplyLeave = () => (
    <div className="leave-form-panel">
      <div className="attendance-page-heading">
        <span>LEAVE MANAGEMENT</span>
        <h2>Apply for Leave</h2>
        <p>Submit your leave request for manager approval.</p>
      </div>

      <form onSubmit={handleLeaveSubmit}>
        <div className="leave-form-grid">
          <div className="leave-form-field">
            <label>Leave Type</label>
            <select
              value={leaveType}
              onChange={(event) => setLeaveType(event.target.value)}
            >
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Earned Leave</option>
              <option>Personal Leave</option>
              <option>Unpaid Leave</option>
            </select>
          </div>

          <div className="leave-form-field">
            <label>From Date</label>
            <input
              type="date"
              value={fromDate}
              min={today}
              onChange={(event) => setFromDate(event.target.value)}
              required
            />
          </div>

          <div className="leave-form-field">
            <label>To Date</label>
            <input
              type="date"
              value={toDate}
              min={fromDate || today}
              onChange={(event) => setToDate(event.target.value)}
              required
            />
          </div>

          <div className="leave-form-field leave-full-width">
            <label>Reason for Leave</label>
            <textarea
              rows="5"
              placeholder="Enter your reason for requesting leave..."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="leave-form-footer">
          <p>Your request will remain pending until reviewed.</p>

          <button type="submit" className="submit-leave-button" disabled={leaveSubmitting}>
            {leaveSubmitting ? "Submitting…" : "Submit Leave Application →"}
          </button>
        </div>
      </form>
    </div>
  );

  const renderBalance = () => (
    <>
      <div className="attendance-page-heading">
        <span>LEAVE MANAGEMENT</span>
        <h2>My Leave Balance</h2>
        <p>View your available and utilized leave entitlement.</p>
      </div>

      <div className="leave-balance-grid">
        {[
          { title: "Total Allocated", value: leaveLoading ? "—" : leaveBalances.reduce((sum, balance) => sum + (balance.totalAllocated || 0), 0), icon: "▦" },
          { title: "Used Leaves", value: leaveLoading ? "—" : leaveBalances.reduce((sum, balance) => sum + (balance.used || 0), 0), icon: "✓" },
          { title: "Remaining Leaves", value: leaveLoading ? "—" : leaveBalances.reduce((sum, balance) => sum + (balance.remaining || 0), 0), icon: "◉" },
          { title: "Pending Requests", value: pendingLeaves, icon: "◷" },
        ].map((item) => (
          <div className="leave-balance-card" key={item.title}>
            <span>{item.icon}</span>
            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="attendance-empty-panel">
        <span>◉</span>
        <h3>{leaveBalances.length ? "Your leave balances" : "No leave balance allocated"}</h3>
        <p>{leaveBalances.length
          ? leaveBalances.map((balance) => `${balance.leaveType}: ${balance.remaining ?? 0} remaining`).join(" · ")
          : "Your manager can add your leave allocation from Leave Details."}</p>
      </div>
    </>
  );

  const renderHistory = () => (
    <div className="attendance-table-panel">
      <div className="attendance-page-heading">
        <span>LEAVE MANAGEMENT</span>
        <h2>Leave Application History</h2>
        <p>Track your submitted leave requests and their status.</p>
      </div>

      <div className="leave-status-summary">
        <div>
          <span>Pending</span>
          <strong>{pendingLeaves}</strong>
        </div>

        <div>
          <span>Approved</span>
          <strong>{approvedLeaves}</strong>
        </div>

        <div>
          <span>Rejected</span>
          <strong>{rejectedLeaves}</strong>
        </div>
      </div>

      <div className="attendance-table-scroll">
        <table className="attendance-data-table">
          <thead>
            <tr>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Applied On</th>
              <th>Reason</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {leaveLoading ? (
              <tr><td colSpan="6" className="attendance-no-data">Loading leave history…</td></tr>
            ) : leaveRequests.length === 0 ? (
              <tr>
                <td colSpan="6" className="attendance-no-data">
                  No leave applications submitted yet.
                </td>
              </tr>
            ) : (
              leaveRequests.map((request) => (
                <tr key={request.id}>
                  <td>{request.type}</td>
                  <td>{request.from}</td>
                  <td>{request.to}</td>
                  <td>{request.appliedOn}</td>
                  <td>{request.reason}</td>
                  <td>
                    <span className={`leave-status ${request.status.toLowerCase()}`}>
                      {request.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="attendance-note">
        Approval and rejection will be updated by the authorized manager
        through the backend.
      </p>
    </div>
  );

  const renderHolidays = () => (
    <div className="attendance-table-panel">
      <div className="attendance-page-heading">
        <span>COMPANY CALENDAR</span>
        <h2>Company Holidays</h2>
        <p>View upcoming company holidays and important dates.</p>
      </div>

      <div className="attendance-table-scroll">
        <table className="attendance-data-table">
          <thead>
            <tr>
              <th>Holiday Name</th>
              <th>Date</th>
              <th>Day</th>
            </tr>
          </thead>

          <tbody>
            {initialHolidays.length === 0 ? (
              <tr>
                <td colSpan="3" className="attendance-no-data">
                  Company holiday information is not available yet.
                </td>
              </tr>
            ) : (
              initialHolidays.map((holiday, index) => (
                <tr key={index}>
                  <td>{holiday.name}</td>
                  <td>{holiday.date}</td>
                  <td>{holiday.day}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "monthly":
        return renderMonthly();
      case "apply":
        return renderApplyLeave();
      case "balance":
        return renderBalance();
      case "history":
        return renderHistory();
      case "holidays":
        return renderHolidays();
      default:
        return renderAttendance();
    }
  };

  return (
    <div className="attendance-leave-page">
      <div className="attendance-top-heading">
        <div>
          <span>EMPLOYEE SELF SERVICE</span>
          <h1>Attendance & Leave Management</h1>
          <p>Manage your working hours and leave applications.</p>
        </div>

        <div className="attendance-top-icon">◷</div>
      </div>

      <div className="attendance-tabs">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={activeTab === tab.id ? "active" : ""}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="attendance-content">
        {attendanceError && <p className="attendance-note" role="alert">{attendanceError}</p>}
        {leaveError && <p className="attendance-note" role="alert">{leaveError}</p>}
        {renderContent()}
      </div>
    </div>
  );
}

function AttendanceTable({ records, loading = false }) {
  return (
    <div className="attendance-table-scroll">
      <table className="attendance-data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr><td colSpan="4" className="attendance-no-data">Loading attendance records…</td></tr>
          ) : records.length === 0 ? (
            <tr>
              <td colSpan="4" className="attendance-no-data">
                No attendance records available yet.
              </td>
            </tr>
          ) : (
            records.map((record, index) => (
              <tr key={`${record.date}-${index}`}>
                <td>{record.date}</td>
                <td>{record.checkIn || "--"}</td>
                <td>{record.checkOut || "--"}</td>
                <td>
                  <span className={`attendance-status ${record.status.toLowerCase()}`}>
                    {record.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
