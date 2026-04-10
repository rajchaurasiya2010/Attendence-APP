import React, { useState, useEffect } from "react";
import { getEmployees ,AddProcessSalary,UpdateSalaryProcess,getProcessSalary,deleteSalaryProcess} from "../utils/api";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Salary() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [empId, setEmpId] = useState(0);

  const [salaryData, setSalaryData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showGrid, setShowGrid] = useState(false);
    const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState({});
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlighted, setHighlighted] = useState({});
const handleDelete = async (id, empId) => {
  if (!window.confirm("Are you sure you want to delete this record?")) return;

  try {
    // call API
    await deleteSalaryProcess(id);

    // remove from UI instantly
    setSalaryData(prev => prev.filter(e => e.id !== id));

    alert("Deleted successfully");
  } catch (err) {
    console.error(err);
    alert("Error deleting record");
  }
};
  
  const cleanName = (name) => {
  if (!name) return "";

  return name
    .replace(/[^a-zA-Z\s]/g, "")   // remove special chars
    .trim();
};

  const exportSelectedToPDF = () => {
  const selectedRows = filtered.filter(emp => selected[emp.employee_id]);

  if (!selectedRows.length) {
    alert("Please select employees");
    return;
  }

  const doc = new jsPDF();

  const tableData = selectedRows.map(emp => ([
  emp.name,
  emp.department,
  emp.salary,
  emp.totalPresent, //  correct
  emp.absent,
  emp.kharchi,
  emp.loanAmount || 0, //  correct
  (emp.grossSalary - (emp.loanAmount || 0)).toFixed(2) // ✅ correct Net Salary
]));

  doc.text("Selected Salary Report", 14, 15);

  autoTable(doc, {
    head: [["Name", "Dept", "Salary", "Paid Days", "Absent", "Kharchi","Loan Deduction", "Net Salary"]],
    body: tableData,
    startY: 20
  });

  doc.save(`Salary_Report_${month}_${year}.pdf`);
};

const handleSelectAll = (checked) => {
  setSelectAll(checked);

  const newSelected = {};
  if (checked) {
    filtered.forEach(emp => {
      newSelected[emp.employee_id] = true;
    });
  }
  setSelected(newSelected);
};

const saveSelected = async () => {
  const rowsToSave = salaryData.filter(e => selected[e.employee_id]);

  if (!rowsToSave.length) {
    alert("Please select employees");
    return;
  }
  const updatedRows = {};

  try {
    for (const emp of rowsToSave) {
      const payload = {
        employee_Id: emp.employee_id,
        empName: emp.name,
        department: emp.department,
        salary_Date: `${year}-${String(month).padStart(2, "0")}-01`,
        salary_Amount: emp.salary,
        perday_Salary: emp.perDaySal,
        present: emp.present,
        absent: emp.absent,
        night: emp.night,
        late_Hours: emp.late,
        ot_Hours: emp.ot,
        total_Present: emp.totalPresent,
        total_Ot: emp.otHours,
        calculated_Salart: emp.salaryCalc,
        calculated_Ot: emp.otSalary,
        kharchi_Amount: emp.kharchi,
        gross_Salary: emp.grossSalary,
        loan_deduction: emp.loanAmount || 0,
        net_Salary: emp.grossSalary - (emp.loanAmount || 0),
        nashta: emp.nashta || 0,
        createdBy: ""
      };

      // 👉 If record already saved before → UPDATE
      if (emp.id && emp.id > 0) {
        await UpdateSalaryProcess(emp.id, payload);
      } 
      // 👉 New record → INSERT
      else {
        await AddProcessSalary(payload);
      }
      updatedRows[emp.employee_id] = true;
    }
    //  setHighlighted(updatedRows);
    //  localStorage.setItem("highlightedRows", JSON.stringify(updatedRows));

    alert("Salary saved successfully");
    await loadSalary();
  } catch (err) {
    console.error(err);
    alert("Error saving salary");
  }
};

  const toggleSelect = (empId) => {
  setSelected(prev => {
    const updated = {
      ...prev,
      [empId]: !prev[empId]
    };

    // ✅ check if all rows selected
    const allSelected = filtered.every(e => updated[e.employee_id]);
    setSelectAll(allSelected);

    return updated;
  });
};
const exportToExcel = () => {
  if (!salaryData.length) return alert("No data to export");

  const exportData = filtered.map(emp => ({
    "Employee ID": emp.employee_id,
    "Name": emp.name,
    "Department": emp.department,
    "Salary": emp.salary,
    "Per Day Salary": emp.perDaySal,
    "Present": emp.present,
    "Absent": emp.absent,
    "Night": emp.night,
    "Late Hours": emp.late,
    "OT Hours": emp.ot,
    "Total Present": emp.totalPresent,
    "OT Hours Calc": emp.otHours,
    "Salary Calc": emp.salaryCalc,
    "OT Salary": emp.otSalary,
    "Kharchi": emp.kharchi,
    "Nashta": emp.nashta || 0,
    "Gross Salary": emp.grossSalary,
    "Loan Amount": emp.loanAmount || 0,
    "Net Salary": (emp.grossSalary - (emp.loanAmount || 0)).toFixed(2)
   
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Salary");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array"
  });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });

  saveAs(blob, `Salary_${month}_${year}.xlsx`);
};

useEffect(() => {
  const saved = localStorage.getItem("highlightedRows");
  if (saved) {
    setHighlighted(JSON.parse(saved));
  }
}, []);

useEffect(() => {
  loadEmployees();
}, []);

const loadEmployees = async () => {
  try {
    const { data } = await getEmployees();

    const mapped = data.map(e => ({
      id: e.Employee_Id || e.employee_id || e.Id,
      name: e.Name || e.name
    }));

    setEmployees(mapped);
  } catch (err) {
    console.error(err);
  }
};


  
const loadSalary = async () => {
  try {
    setLoading(true);

    // 1️⃣ Try getting already processed salary

    setSalaryData([]);
    const processedRes = await getProcessSalary(month, year, empId);
    const processedData = processedRes.data || [];

    if (processedData.length > 0) {
      // ✅ Use processed salary
     const mapped = processedData.map(r => ({
  id: r.Id || 0,
  employee_id: r.Employee_Id,
  name: r.EmpName || r.Name,
  department: r.Department,
  salary: r.Salary,
  perDaySal: r.Perday_Salary || r.PerDaySal,

  present: r.Present || 0,
  absent: r.Absent || 0,
  night: r.Night || 0,
  late: r.Late_Hours || r.Total_Late_Hours || 0,
  ot: r.Ot_Hours || r.Total_OT_Hours || 0,

  totalPresent: r.Total_Present || r.TotalPresent || 0,
  otHours: r.Total_Ot || r.OTHours || 0,

  salaryCalc: r.Calculated_Salart || r.SalaryCalc || 0,
  otSalary: r.Calculated_Ot || r.OTSalary || 0,

  kharchi: r.Kharchi_Amount || r.Kharchi || 0,
  nashta: r.Nashta || 0,

  grossSalary: r.Gross_Salary || r.GrossSalary || 0,
  loanAmount: r.Loan_deduction || 0
}));
const uniqueData = Object.values(
        mapped.reduce((acc, curr) => {
          acc[curr.employee_id] = curr;
          return acc;
        }, {})
      );

      setSalaryData(uniqueData);

      setSalaryData(mapped);
      setShowGrid(true);
      setLoading(false);
      return; // ⛔ STOP — don't call second API
    }

    // 2️⃣ If no processed data → calculate fresh salary
    // const freshRes = await getProcessSalary(month, year, empId);
    // const freshData = freshRes.data || [];

    // const mapped = freshData.map(r => ({
    //   employee_id: r.Employee_Id,
    //   name: r.Name,
    //   department: r.Department,
    //   salary: r.Salary,
    //   perDaySal: r.PerDaySal,
    //   present: r.Present,
    //   absent: r.Absent,
    //   night: r.Night,
    //   late: r.Total_Late_Hours,
    //   ot: r.Total_OT_Hours,
    //   totalPresent: r.TotalPresent,
    //   otHours: r.OTHours,
    //   salaryCalc: r.SalaryCalc,
    //   otSalary: r.OTSalary,
    //   kharchi: r.Kharchi,
    //   grossSalary: r.GrossSalary,
    //   loanAmount: 0,
    //   nashta: r.Nashta
    // }));

    // setSalaryData(mapped);
    // setShowGrid(true);

  } catch (err) {
    console.error(err);
    alert("Error loading salary");
  } finally {
    setLoading(false);
  }
};
  const filtered = salaryData.filter(e =>
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(e.employee_id).includes(searchTerm) ||
    e.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const updateLoanAmount = (id, value) => {
  const num = Number(value) || 0;

  setSalaryData(prev =>
    prev.map(e =>
      e.employee_id === id
        ? { ...e, loanAmount: num }
        : e
    )
  );
};

const totals = filtered.reduce((acc, emp) => {
  acc.salary += Number(emp.salary) || 0;
  acc.perDay += Number(emp.perDaySal) || 0;

  acc.present += Number(emp.present) || 0;
  acc.absent += Number(emp.absent) || 0;
  acc.night += Number(emp.night) || 0;

  acc.late += Number(emp.late) || 0;
  acc.ot += Number(emp.ot) || 0;

  acc.totalPresent += Number(emp.totalPresent) || 0;
  acc.otHours += Number(emp.otHours) || 0;

  acc.salaryCalc += Number(emp.salaryCalc) || 0;
  acc.otSalary += Number(emp.otSalary) || 0;

  acc.kharchi += Number(emp.kharchi) || 0;
  acc.nashta += Number(emp.nashta) || 0;

  acc.grossSalary += Number(emp.grossSalary) || 0;
  acc.loan += Number(emp.loanAmount) || 0;

  acc.netSalary += (Number(emp.grossSalary) - (Number(emp.loanAmount) || 0));

  return acc;
}, {
  salary: 0,
  perDay: 0,
  present: 0,
  absent: 0,
  night: 0,
  late: 0,
  ot: 0,
  totalPresent: 0,
  otHours: 0,
  salaryCalc: 0,
  otSalary: 0,
  kharchi: 0,
  nashta: 0,
  grossSalary: 0,
  loan: 0,
  netSalary: 0
});

  const styles = {
    container: {
      padding: 20,
      maxWidth: "95vw",
      margin: "0 auto"
    },
    header: { 
      display: "flex",
      gap: 12,
      alignItems: "center",
      marginBottom: 20,
      flexWrap: "wrap",
       rowGap: "10px" 
    },
    input: {
      padding: 10,
      border: "2px solid #ddd",
      borderRadius: 8,
      fontSize: 14
    },
    button: {
      padding: "10px 16px",
      background: "#ec268f",
      color: "white",
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      fontWeight: 600
    },

    savebutton: {
      padding: "10px 16px",
      background: "rgb(0, 179, 0)",
      color: "white",
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      fontWeight: 600
    },
    tableWrap: { overflowX: "auto" },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      background: "white",
      borderRadius: 8,
      overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    },
    th: {
      padding: 12,
      background: "#f5f5f5",
      borderBottom: "2px solid #ddd",
      fontSize: 13,
      whiteSpace: "nowrap"
    },
    td: {
      padding: 10,
      borderBottom: "1px solid #eee",
      textAlign: "center",
      fontSize: 13
    },
    textBox: {
      padding: 6,
      width: 120,
      borderRadius: 6,
      border: "1px solid #ccc"
    }
  };

  return (
    <div style={styles.container}>
      <h2>Salary Process</h2>

      <div style={styles.header}>
              <select
                  value={empId}
                  onChange={e => setEmpId(Number(e.target.value))}
                  style={styles.input}
              >
                  <option value={0}>All Employees</option>
                  {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                          {emp.name}
                      </option>
                  ))}
              </select>

        <select value={month} onChange={e => setMonth(Number(e.target.value))} style={styles.input}>
          {[...Array(12)].map((_, i) => (
            <option key={i+1} value={i+1}>
              {new Date(0, i).toLocaleString('default', { month: 'long' })}
            </option>
          ))}
        </select>

              <select
                  value={year}
                  onChange={e => setYear(Number(e.target.value))}
                  style={styles.input}
              >
                  {Array.from({ length: 6 }, (_, i) => {
                      const currentYear = new Date().getFullYear();
                      const y = currentYear - 5 + i; // last 10 years including current
                      return (
                          <option key={y} value={y}>
                              {y}
                          </option>
                      );
                  })}
              </select>

              <button style={styles.button} onClick={loadSalary}>
                       Process Salary
               </button>


              <button style={styles.savebutton} onClick={saveSelected}>
                    Save Salary
                   </button>

              <button
  style={{ ...styles.button, background: "#1976d2" }}
  onClick={exportToExcel}
>
  Export Excel
</button>
        <button
          style={{ ...styles.button, background: "#6a1b9a" }}
          onClick={exportSelectedToPDF}
        >
          Export PDF
        </button>
      </div>

      <div style={{ marginBottom: 15 }}>
        <input
          type="text"
          placeholder="Search by Name / ID / Dept"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ ...styles.input, width: 300 }}
        />
      </div>

      {showGrid && (
  <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
                              <th style={styles.th}>
                                  <input
                                      type="checkbox"
                                      checked={selectAll}
                                      onChange={e => handleSelectAll(e.target.checked)}
                                  />
                              </th>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Dept</th>
              <th style={styles.th}>Salary</th>
              <th style={styles.th}>PerDay</th>
              <th style={styles.th}>Present</th>
              <th style={styles.th}>Absent</th>
              <th style={styles.th}>Night</th>
              <th style={styles.th}>Late Hrs</th>
              <th style={styles.th}>OT Hrs</th>
              <th style={styles.th}>Total Present</th>
              <th style={styles.th}>OT Hrs Calc</th>
              <th style={styles.th}>Salary Calc</th>
              <th style={styles.th}>OT Salary</th>
              <th style={styles.th}>Kharchi</th>
               <th style={styles.th}>Nashta</th>
              <th style={styles.th}>Gross Salary</th>
              <th style={styles.th}>Loan Amount</th>
              <th style={styles.th}>Net Salary</th>
              <th style={styles.th}>Action</th>
             
            </tr>
          </thead>
          <tbody>
           
            {filtered.map(emp => (
              <tr
  key={emp.employee_id}
  style={{
    backgroundColor: emp.id > 0 ? "#d4edda" : "white"
  }}
>
                 <td style={styles.td}>
            <input type="checkbox"
            checked={!!selected[emp.employee_id]}
             onChange={() => toggleSelect(emp.employee_id)}
             />
                          </td>
                <td style={styles.td}>{emp.employee_id}</td>
                <td style={styles.td}>{emp.name}</td>
                <td style={styles.td}>{emp.department}</td>
                <td style={styles.td}>{emp.salary}</td>
                <td style={styles.td}>{emp.perDaySal}</td>
                <td style={styles.td}>{emp.present}</td>
                <td style={styles.td}>{emp.absent}</td>
                <td style={styles.td}>{emp.night}</td>
                <td style={styles.td}>{emp.late}</td>
                <td style={styles.td}>{emp.ot}</td>
                <td style={styles.td}>{emp.totalPresent}</td>
                <td style={styles.td}>{emp.otHours}</td>
                <td style={styles.td}>{emp.salaryCalc}</td>
                <td style={styles.td}>{emp.otSalary}</td>
                <td style={styles.td}>{emp.kharchi}</td>
                 <td style={styles.td}>{emp.nashta}</td>

                <td style={{ ...styles.td, fontWeight: "bold", color: "#2e7d32" }}>
                   {emp.grossSalary}
                </td>
                <td style={styles.td}>
                  <input
                    type="text"
                    placeholder="Loan Amount"
                    value={emp.loanAmount}
                    onChange={e => updateLoanAmount(emp.employee_id, e.target.value)}
                    style={styles.textBox}
                  />
                </td>
                    <td style={{ ...styles.td, fontWeight: "bold", color: "#1565c0" }}>
                         {(emp.grossSalary - (Number(emp.loanAmount) || 0)).toFixed(2)}
                    </td>
                    <td style={styles.td}>
  {emp.id > 0 && (   // ✅ condition
    <button
      style={{
        background: "#e53935",
        color: "white",
        border: "none",
        padding: "6px 10px",
        borderRadius: "5px",
        cursor: "pointer"
      }}
      onClick={() => handleDelete(emp.id, emp.employee_id)}
    >
      Delete
    </button>
  )}
</td>
              </tr>
            ))}
          </tbody>
        <tr style={{ background: "#ffe082", fontWeight: "bold" }}>
  <td></td> {/* checkbox */}
  <td></td> {/* ID */}
  <td>TOTAL</td>
  <td></td> {/* Dept */}

  <td>{totals.salary.toFixed(2)}</td> {/* Salary */}
  <td></td> {/* PerDay (skip) */}

  <td>{totals.present}</td>
  <td>{totals.absent}</td>
  <td>{totals.night}</td>

  <td>{totals.late.toFixed(2)}</td>
  <td>{totals.ot.toFixed(2)}</td>

  <td>{totals.totalPresent}</td>
  <td>{totals.otHours.toFixed(2)}</td>

  <td>{totals.salaryCalc.toFixed(2)}</td>
  <td>{totals.otSalary.toFixed(2)}</td>

  <td>{totals.kharchi.toFixed(2)}</td>
  <td>{totals.nashta.toFixed(2)}</td>

  <td>{totals.grossSalary.toFixed(2)}</td>
  <td>{totals.loan.toFixed(2)}</td>
  <td>{totals.netSalary.toFixed(2)}</td>
</tr>
        </table>
      </div>
        )}
    </div>
  );
}