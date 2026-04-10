import React, { useEffect, useState } from "react";
import { getMyAttendance, getEmployees, accessMaster } from "../utils/api";

export default function EmployeeDashboard() {

  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);

  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [empId, setEmpId] = useState(localStorage.getItem("us_id"));

  const [summary, setSummary] = useState({
    present: 0,
    absent: 0,
    night: 0,
    holiday: 0,
    late: 0,
    ot: 0,
    sunday: 0,
    totalPresent: 0
    
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (empId) loadAttendance();
  }, [month, year, empId]);

  
const loadEmployees = async () => {
  try {
    const role = localStorage.getItem("user");

    const empRes = await getEmployees();
    const employeesData = empRes.data || [];

    // ✅ ADMIN → show all
    if (role === "Admin") {
      const mapped = employeesData.map(e => ({
        employee_id: e.Employee_Id,
        name: e.name
      }));

      setEmployees(mapped);
      return;
    }

    // ✅ NORMAL USER
    const userId = localStorage.getItem("us_id");

    const accessRes = await accessMaster(userId);
    const accessData = accessRes.data || [];

    const allowedIds = accessData.map(x =>
      String(x.Employee_Id ?? x.employeeId ?? "")
    );

    const filtered = employeesData.filter(emp =>
      allowedIds.includes(String(emp.Employee_Id))
    );

    const mapped = filtered.map(e => ({
      employee_id: e.Employee_Id,
      name: e.Name
    }));

    setEmployees(mapped);

  } catch (err) {
    console.error("Employee Load Error:", err);
  }
};
  const formatDate = (d) => {
    if (!d) return "-";
    const [y, m, day] = d.split("T")[0].split("-");
    return `${day}/${m}/${y}`;
  };

  const loadAttendance = async () => {
    try {
      const { data } = await getMyAttendance(empId, month, year);

      if (data?.summary) {
        setSummary({
          present: data.summary.presentDays || 0,
          absent: data.summary.absentDays || 0,
          night: data.summary.night || 0,
          holiday: data.summary.holiday || 0,
          late: data.summary.totalLate || 0,
          ot: data.summary.totalOT || 0,
          sunday: data.summary.sunday || 0,
          totalPresent: data.summary.totalPresent || 0
        });
      }

      const mapped = (data?.attendance || []).map(a => ({
        employeeId: a.employeeId || "",
        date: a.date || "",
        status: a.status || "",
        late: Number(a.lateHours ?? 0),
        ot: Number(a.otHours ?? 0),
        presentCount: Number(a.presentCount ?? 0)
      }));

      setAttendance(mapped);

      // const sundayCount = mapped.filter(x => x.status.includes("Sunday")).length;

      // setSummary(prev => ({ ...prev, sunday: sundayCount }));

    } catch (err) {
      console.error(err);
    }
  };

  // ✅ OLD DESIGN STYLES (RESTORED)
  const styles = {
    container: { padding: "20px" },

    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
      gap: "20px"
    },

    card: {
      padding: "20px",
      borderRadius: "10px",
      color: "white",
      textAlign: "center",
      fontWeight: "bold",
      boxShadow: "0 3px 8px rgba(0,0,0,0.2)"
    },

    filterBox: {
      display: "flex",
      gap: "10px",
      marginTop: "15px"
    },

    select: {
      padding: "6px",
      borderRadius: "6px"
    },

    table: {
      width: "100%",
      marginTop: "15px",
      borderCollapse: "collapse",
      background: "#fff",
      borderRadius: "10px",
      overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
    },

    th: {
      padding: "14px",
      background: "#f3f3f3",
      borderBottom: "1px solid #ddd",
      textAlign: "center", 
    },

    td: {
      padding: "12px",
      borderBottom: "1px solid #eee",
      verticalAlign: "middle",
      textAlign: "center"
    },

    status: {
      padding: "5px 12px",
      borderRadius: "15px",
      color: "white",
      fontSize: "11px",
      display: "inline-block"
    }
  };

  return (
    <div style={styles.container}>

      {/* SUMMARY */}
      <div style={styles.grid}>
        <div style={{ ...styles.card, background: "#4caf50" }}>Present<br></br> {summary.present}</div>
        <div style={{ ...styles.card, background: "#f44336" }}>Absent<br></br> {summary.absent}</div>
        <div style={{ ...styles.card, background: "#9c27b0" }}>Night<br></br> {summary.night}</div>
        <div style={{ ...styles.card, background: "#795548" }}>Holiday<br></br> {summary.holiday}</div>
        <div style={{ ...styles.card, background: "#607d8b" }}>Sunday<br></br> {summary.sunday}</div>
        <div style={{ ...styles.card, background: "#3f51b5" }}> Total Present<br></br> {summary.totalPresent}
</div>
      </div>

     
      <div style={styles.filterBox}>

        {/* Employee */}
        {/* <select value={empId} onChange={e => setEmpId(e.target.value)}>
  <option value="">Select Employee</option>

  {employees.map(emp => (
    <option key={emp.employee_id} value={emp.employee_id}>
      {emp.employee_id} - {emp.name}
    </option>
  ))}
</select> */}

        {/* Month */}
        <select style={styles.select} value={month} onChange={e => setMonth(Number(e.target.value))}>
          {[...Array(12)].map((_, i) => (
            <option key={i} value={i + 1}>
              {new Date(0, i).toLocaleString("default", { month: "long" })}
            </option>
          ))}
        </select>

        {/* Year */}
        <select style={styles.select} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
        </select>

      </div>

      {/* TABLE */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Emp Id</th>
            <th style={styles.th}>Date</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Late</th>
            <th style={styles.th}>OT</th>
            <th style={styles.th}>Present</th>
          </tr>
        </thead>

        <tbody>
          {attendance.map((a, i) => (
            <tr key={i}>
              <td style={styles.td}>{a.employeeId}</td>
              <td style={styles.td}>{formatDate(a.date)}</td>

             <td style={styles.td}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "5px",
                    flexWrap: "wrap"
                  }}
                >
    {(a.status || "").split("+").map((s, index) => {
      const st = s.trim();

      let color = "#e57373";
      if (st === "Present") color = "#8bc34a";
      else if (st === "Sunday") color = "#607d8b";
      else if (st === "Night") color = "#9c27b0";
      else if (st === "Holiday") color = "#f44336";

      return (
        <React.Fragment key={index}>
          
          {/* ✅ ADD + SIGN HERE */}
          {index !== 0 && (
            <span style={{ fontWeight: "bold", margin: "0 6px" }}>+</span>
          )}

          <span style={{ ...styles.status, background: color }}>
            {st}
          </span>

        </React.Fragment>
      );
    })}
  </div>
</td>

              <td style={styles.td}>{a.late}h</td>
              <td style={styles.td}>{a.ot}h</td>
              <td style={styles.td}>{a.presentCount}</td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}