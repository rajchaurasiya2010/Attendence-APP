import React, { useState, useEffect } from "react";
import {
  getEmployees,
  addEmployeeLoan,
  getEmployeesLoans,
  getEmployeeLoans,
  deleteEmployeeLoan,
  getLoanInstallments 
} from "../utils/api";

export default function EmployeeLoan() {
  const [employees, setEmployees] = useState([]);
  const [empId, setEmpId] = useState(0);
  const [loanDate, setLoanDate] = useState("");
  const [amount, setAmount] = useState("");

  const [showModal, setShowModal] = useState(false);
const [installmentData, setInstallmentData] = useState([]);
const [selectedLoanId, setSelectedLoanId] = useState(null);

  const [loanSummary, setLoanSummary] = useState([]);
  const [expandedRow, setExpandedRow] = useState(null);
  const [childData, setChildData] = useState({});


  const handleView = async (loanId) => {
  try {
    setSelectedLoanId(loanId);

    const res = await getLoanInstallments(loanId);

    setInstallmentData(res.data || []);
    setShowModal(true);

  } catch (err) {
    console.error("Installment API error:", err);
  }
};

const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete?")) return;

  try {
    const res = await deleteEmployeeLoan(id);

    alert(res.data.message);

    // ✅ Refresh child + parent grid
    loadSummary();

    // reload child data
    const { data } = await getEmployeeLoans(empId);
    setChildData(prev => ({
      ...prev,
      [empId]: data
    }));

  } catch (err) {
    console.error(err);
    
  }
};

  useEffect(() => {
    loadEmployees();
    loadSummary();

    const today = new Date().toISOString().split("T")[0];
    setLoanDate(today);
  }, []);

  const loadEmployees = async () => {
    const { data } = await getEmployees();
    const mapped = data.map(e => ({
      id: e.Employee_Id || e.employee_id || e.Id,
      name: e.Name || e.name
    }));
    setEmployees(mapped);
  };

  const loadSummary = async () => {
    const { data } = await getEmployeesLoans();
    setLoanSummary(data || []);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const username =
      sessionStorage.getItem("Username") ||
      localStorage.getItem("username");

    const payload = {
      Employee_Id: empId,
      Date: loanDate,
      Amount: Number(amount),
      Balance: Number(amount),
      UserId: username
    };

    const res = await addEmployeeLoan(payload);

    if (res.data.success) {
      alert("Loan added ✅");
      setEmpId(0);
      setAmount("");
      loadSummary();
    }
  };

  // 🔥 FIXED TOGGLE FUNCTION
  const toggleRow = async (id) => {
    if (expandedRow === id) {
      setExpandedRow(null);
      return;
    }

    // Load data first
    if (!childData[id]) {
      try {
        const res = await getEmployeeLoans(id);
        console.log("API DATA:", res.data); // DEBUG

        setChildData(prev => ({
          ...prev,
          [id]: res.data || []
        }));
      } catch (err) {
        console.error("Child API error:", err);
      }
    }

    setExpandedRow(id);
  };

  const styles = {
  container: {
    padding: "20px",
    maxWidth: "95%",
    margin: "0 auto"
  },

  header: {
    background: "#fff",
    padding: "18px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "20px"
  },

  input: {
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px"
  },

  button: {
    padding: "10px 18px",
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "500"
  },

  tableWrap: {
    background: "#fff",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
    overflow: "hidden"
  },

  table: {
    width: "100%",
    borderCollapse: "collapse"
  },

    th: {
    padding: "16px",
    background: "rgb(247, 248, 243)",
    borderBottom: "1px solid #e5e5e5",
    fontWeight: "700",
    fontSize: "16px",
    textAlign: "center"
  },
  thc: {
    padding: "16px",
    background: "#f345ad",
    borderBottom: "1px solid #e5e5e5",
    fontWeight: "700",
    fontSize: "16px",
    textAlign: "center"
  },
  td: {
    padding: "14px 10px",
    borderBottom: "1px solid #f0f0f0",
    fontSize: "14px",
    textAlign: "center"
  },

  row: {
    transition: "0.2s",
    cursor: "pointer"
  },

  expandBtn: {
    width: "26px",
    height: "26px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    background: "#f5f5f5",
    cursor: "pointer"
  },

  amount: {
    color: "green",
    fontWeight: "600"
  },

  balance: {
    color: "#1565c0",
    fontWeight: "600"
  },

  childRow: {
    background: "#aee3ef",   // light clean background
  borderBottom: "1px solid #e5e5e5"
  },

  viewBtn: {
    padding: "6px 12px",
    background: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px"
  }
};
const modalStyles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
  },
  modal: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    width: "60%",
    maxHeight: "80%",
    overflowY: "auto"
  }
};

  return (
    <div style={styles.container}>
      <h2>Employee Loan</h2>

      {/* FORM */}
      <div style={styles.header}>
        <select value={empId} onChange={(e) => setEmpId(Number(e.target.value))} style={styles.input}>
          <option value={0}>Select Employee</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>

        <input type="date" value={loanDate} onChange={(e) => setLoanDate(e.target.value)} style={styles.input} />

        <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} style={styles.input} />

        <button onClick={handleSubmit} style={styles.button}>Add Loan</button>
      </div>

      {/* TABLE */}
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
  <tr>
    <th style={styles.th}></th>
    <th style={styles.th}>Employee ID</th>
    <th style={styles.th}>Employee</th>
    <th style={styles.th}>Total Amount</th>
    <th style={styles.th}>Total Balance</th>
  </tr>
</thead>

          <tbody>
            {loanSummary.map((row) => (
              <React.Fragment key={row.Employee_Id}>
                    <tr
                        style={styles.row}
                        onMouseEnter={e => e.currentTarget.style.background = "#fafafa"}
                        onMouseLeave={e => e.currentTarget.style.background = "white"}
                    >
                        <td style={styles.td}>
                            <button
                                style={styles.expandBtn}
                                onClick={() => toggleRow(row.Employee_Id)}
                            >
                                {expandedRow === row.Employee_Id ? "−" : "+"}
                            </button>
                        </td>

                        <td style={styles.td}>{row.Employee_Id}</td>
                        <td style={styles.td}>{row.Name}</td>

                        <td style={{ ...styles.td, ...styles.amount }}>
                            {row.TotalAmount}
                        </td>

                        <td style={{ ...styles.td, ...styles.balance }}>
                            {row.TotalBalance}
                        </td>
                    </tr>

                {/* CHILD GRID */}
                {expandedRow === row.Employee_Id && (
                        <tr>
                            <td colSpan="5" style={{ padding: "0" }}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.thc}>Date</th>
                                            <th style={styles.thc}>Amount</th>
                                            <th style={styles.thc}>Balance</th>
                                            <th style={styles.thc}>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody >
                                        {(childData[row.Employee_Id] || []).map((child, i) => (
                                            <tr key={i} style={styles.childRow}>
                                                <td style={styles.td}>{child.date}</td>

                                                <td style={{ ...styles.td, color: "#01080e" }}>
                                                    {child.amount}
                                                </td>

                                                <td style={{ ...styles.td, color: "#01080e" }}>
                                                    {child.balance}
                                                </td>

                                                <td style={styles.td}>
                                              <button
                                                style={styles.viewBtn}
                                                onClick={() => handleView(child.id)}
                                              >
                                                View
                                              </button>

                                              <button
                                                style={{
                                                  ...styles.viewBtn,
                                                  background: "#d32f2f",
                                                  marginLeft: "8px"
                                                }}
                                                onClick={() => handleDelete(child.id)}
                                              >
                                                Delete
                                              </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {showModal && (
  <div style={modalStyles.overlay}>
    <div style={modalStyles.modal}>
      
      <h3>Loan Installments (Loan ID: {selectedLoanId})</h3>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Id</th>
            <th style={styles.th}>Employee Id</th>
             <th style={styles.th}>Loan Id</th>
            <th style={styles.th}>Paid On</th>
            <th style={styles.th}>Amount</th>
          </tr>
        </thead>

        <tbody>
          {installmentData.map((item, i) => (
            <tr key={i}>
              <td style={styles.td}>{item.id}</td>
              <td style={styles.td}>{item.employee_Id}</td>
              <td style={styles.td}>{item.loanId}</td>
              <td style={styles.td}>{item.paidOn}</td>
              <td style={styles.td}>{item.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={() => setShowModal(false)}
        style={{ ...styles.viewBtn, marginTop: "15px" }}
      >
        Close
      </button>

    </div>
  </div>
)}
      </div>
    </div>
  );
}