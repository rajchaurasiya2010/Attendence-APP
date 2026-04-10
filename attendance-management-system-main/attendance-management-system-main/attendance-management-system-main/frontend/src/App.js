import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import EmployeeList from "./components/EmployeeList";
import DailyAttendance from "./components/DailyAttendance";
import MonthlySummary from "./components/MonthlySummary";
import HolidayManagement from "./components/HolidayManagement";
import { hasAccess } from "./utils/permissions";
import Salary from "./components/Salary";
import EmployeeDashboard from "./components/EmployeeDashboard";
import EmployeeLoan from "./components/EmployeeLoan";

export default function App() {
  // ✅ remember login
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("accessCodes")
  );

  const [tab, setTab] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  // ✅ AUTO-SELECT FIRST ALLOWED TAB (VERY IMPORTANT)
  useEffect(() => {
    if (!isLoggedIn) return;

    const access = JSON.parse(
      localStorage.getItem("accessCodes") || "[]"
    );
     setTab("dashboard");
     

    if (access.includes("ADLA")) setTab("attendance");
    else if (access.includes("AEMPS")) setTab("summary");
    else if (access.includes("AEMP")) setTab("employees");
    else if (access.includes("AHLD")) setTab("holidays");
    else if (access.includes("ATPS")) setTab("salary");
    else if (access.includes("AELS")) setTab("loan");
  }, [isLoggedIn]);

  // ✅ logout
  const handleLogout = () => {
    const ok = window.confirm("Are you sure you want to logout?");
    if (!ok) return;

    localStorage.clear();
    setIsLoggedIn(false);
    setTab(null);
  };

  // ✅ protected navigation
  const handleProtectedTab = (tabName, code) => {
    if (!code || hasAccess(code)) {
      setTab(tabName);
    } else {
      alert("Access Denied");
    }
  };

  // 🔐 login first
  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div style={styles.app}>
      {/* HEADER */}
      <header style={styles.topHeader}>
        <div style={styles.headerLeft}>
          <span style={styles.headerTitle}>
            {collapsed ? "RP" : "RADHE PRINT"}
          </span>

          <span
            style={styles.menuIcon}
            onClick={() => setCollapsed(!collapsed)}
          >
            ☰
          </span>
        </div>

        <div style={styles.profileBox}>
          <img
            src="/ProfileIcon.png"
            alt="Profile"
            style={{ ...styles.pageAvatar, cursor: "pointer" }}
            title="Click to logout"
            onClick={handleLogout}
          />
          <span>{localStorage.getItem("username") || "User"}</span>
        </div>
      </header>

      {/* BODY */}
      <div style={styles.body}>
        <aside
          style={{
            ...styles.sidebar,
            width: collapsed ? 70 : 260,
          }}
        >
          <div style={styles.userBox}>
            <img src="/ProfileIcon.png" style={styles.userAvatar} />
            {!collapsed && (
              <div>
                <div style={{ fontWeight: "bold" }}>
                  {localStorage.getItem("username") || "User"}
                </div>
                <div style={styles.online}>● Online</div>
              </div>
            )}
          </div>

          {/* MENU */}
          <div style={styles.menu}>
            <MenuButton
              text="📊 Dashboard"
              active={tab === "dashboard"}
              collapsed={collapsed}
              onClick={() => handleProtectedTab("dashboard")}
            />
            {hasAccess("ADLA") && (
              <MenuButton
                text="Daily Attendance"
                active={tab === "attendance"}
                collapsed={collapsed}
                onClick={() =>
                  handleProtectedTab("attendance", "ADLA")
                }
              />
            )}
            {hasAccess("AELS") && (
              <MenuButton
                text="💳 Employee Loan"
                active={tab === "loan"}
                collapsed={collapsed}
                onClick={() => setTab("loan")}
              />
            )}

            {/* <MenuButton
                text="💳 Employee Loan"
                active={tab === "loan"}
                collapsed={collapsed}
                onClick={() => setTab("loan")}
              /> */}

            {hasAccess("ATPS") && (
              <MenuButton
                text="💰 Process Salary"
                active={tab === "salary"}
                collapsed={collapsed}
                onClick={() => handleProtectedTab("salary", "ATPS")}
              />
            )}

            {hasAccess("ASRA") && (
              <MenuButton
                text="🔒 Summary Report"
                active={tab === "summary"}
                collapsed={collapsed}
                onClick={() =>
                  handleProtectedTab("summary", "ASRA")
                }
              />
            )}

            {hasAccess("AEMP") && (
              <MenuButton
                text="🔒 Manage Employees"
                active={tab === "employees"}
                collapsed={collapsed}
                onClick={() =>
                  handleProtectedTab("employees", "AEMP")
                }
              />
            )}

            {hasAccess("AHLD") && (
              <MenuButton
                text="🔒 Holidays"
                active={tab === "holidays"}
                collapsed={collapsed}
                onClick={() =>
                  handleProtectedTab("holidays", "AHLD")
                }
              />
            )}
          </div>
        </aside>

        {/* CONTENT */}
        <main style={styles.content}>
          {tab === "dashboard" && <EmployeeDashboard />}
          {tab === "attendance" && hasAccess("ADLA") && (
            <DailyAttendance />
          )}
          {/* {tab === "loan" && hasAccess("AELS") && (
             <EmployeeLoan />
        )} */}
        {tab === "loan" &&  (<EmployeeLoan />)}

         {tab === "salary" && hasAccess("ATPS") && (<Salary />)}

          {tab === "summary" && hasAccess("ASRA") && (
            <MonthlySummary />
          )}

          {tab === "employees" && hasAccess("AEMP") && (
            <EmployeeList />
          )}

          {tab === "holidays" && hasAccess("AHLD") && (
            <HolidayManagement />
          )}
        </main>
      </div>
    </div>
  );
}

/* MENU BUTTON */
const MenuButton = ({ text, active, onClick, collapsed }) => (
  <div
    onClick={onClick}
    style={{
      ...styles.menuButton,
      background: active ? "#ec268f" : "transparent",
      borderLeft: active
        ? "4px solid #64b5f6"
        : "4px solid transparent",
      justifyContent: collapsed ? "center" : "flex-start",
      padding: collapsed ? "12px 0" : "12px 20px",
    }}
  >
    {!collapsed ? text : text.includes("🔒") ? "🔒" : "🏠"}
  </div>
);

const styles = {
  app: {
    height: "100vh",
    fontFamily: "Segoe UI, Arial",
    display: "flex",
    flexDirection: "column",
    background: "#eef1f4",
  },
  topHeader: {
    height: 56,
    background: "#ec268f",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 20px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 20,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: 700,
  },
  menuIcon: {
    fontSize: 26,
    cursor: "pointer",
  },
  profileBox: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  pageAvatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "2px solid #fff",
  },
  body: {
    display: "flex",
    flex: 1,
  },
  sidebar: {
    background: "linear-gradient(180deg, #1c2b33, #263842)",
    color: "#fff",
    transition: "width 0.3s ease",
  },
  userBox: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderBottom: "1px solid rgba(255,255,255,0.1)",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "2px solid #fff",
  },
  online: {
    fontSize: 12,
    color: "#8bc34a",
  },
  menu: {
    paddingTop: 10,
  },
  menuButton: {
    fontSize: 14,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  content: {
    flex: 1,
    padding: 20,
    overflowY: "auto",
  },
};