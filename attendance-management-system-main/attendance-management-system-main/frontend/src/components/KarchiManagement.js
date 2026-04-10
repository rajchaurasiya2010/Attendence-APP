import React, { useState, useEffect } from 'react';
import { getEmployees, getKarchiData, saveKarchiData } from '../utils/api';

export default function KarchiManagement({ onClose }) {

  const [employees, setEmployees] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [karchiData, setKarchiData] = useState({});

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    loadKarchiData();
  }, [selectedMonth]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedDept]);

  /* ================= LOAD EMPLOYEES ================= */
  const loadEmployees = async () => {
    try {
      const { data } = await getEmployees();

      const mapped = data.map(e => ({
        employee_id: e.employee_id || e.Employee_Id,
        name: e.name || e.Name,
        department: e.department || e.Department
      }));

      setEmployees(mapped);
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= LOAD KARCHI ================= */
  const loadKarchiData = async () => {
    try {
      const { data } = await getKarchiData(selectedMonth);

      const map = {};
      data.forEach(k => {
        map[k.Employee_Id] = k.Amount;
      });

      setKarchiData(map);
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= SAVE ================= */
  const handleKarchiChange = async (employeeId, amount) => {
    const parsed = parseFloat(amount);
    if (isNaN(parsed)) return;

    try {
      await saveKarchiData({
        employee_Id: String(employeeId),
        month: selectedMonth,
        amount: parsed
      });

      setKarchiData(prev => ({
        ...prev,
        [employeeId]: parsed
      }));
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= FILTER ================= */
  const filteredEmployees = employees.filter(emp => {
    const matchSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(emp.employee_id).includes(searchTerm);

    const matchDept =
      selectedDept ? emp.department === selectedDept : true;

    return matchSearch && matchDept;
  });

  /* ================= PAGINATION ================= */
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredEmployees.length / rowsPerPage);

  /* ================= DEPARTMENTS ================= */
  const departments = [...new Set(employees.map(e => e.department))];

  /* ================= STYLES ================= */
  const styles = {
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000
    },

    modal: {
      background: "#fff",
      padding: "20px",
      borderRadius: "12px",
      width: "90%",
      maxWidth: "1000px",
      boxShadow: "0 10px 25px rgba(0,0,0,0.2)"
    },

    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "15px"
    },

    closeBtn: {
      background: "#e53935",
      color: "#fff",
      border: "none",
      padding: "6px 12px",
      borderRadius: "6px",
      cursor: "pointer"
    },

    topBar: {
      display: "flex",
      gap: "10px",
      marginBottom: "15px",
      flexWrap: "wrap"
    },

    input: {
      padding: "8px",
      border: "1px solid #ccc",
      borderRadius: "6px"
    },

    resetBtn: {
      background: "#eee",
      border: "1px solid #ccc",
      padding: "8px 12px",
      borderRadius: "6px",
      cursor: "pointer"
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      textAlign: "center"
    },

    th: {
      background: "#f5f5f5",
      padding: "10px",
      borderBottom: "2px solid #ddd"
    },

    td: {
      padding: "8px",
      borderBottom: "1px solid #eee"
    },

    karchiInput: {
      width: "100px",
      padding: "6px",
      border: "1px solid #ccc",
      borderRadius: "5px"
    },

    pagination: {
      marginTop: "15px",
      display: "flex",
      justifyContent: "center",
      gap: "10px",
      alignItems: "center"
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        {/* HEADER */}
        <div style={styles.header}>
          <h2>Karchi Management</h2>
          <button onClick={onClose} style={styles.closeBtn}>✖</button>
        </div>

        {/* FILTERS */}
        <div style={styles.topBar}>

          <input
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            style={styles.input}
          />

          <input
            placeholder="Search Name / ID"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={styles.input}
          />

          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            style={styles.input}
          >
            <option value="">All Dept</option>
            {departments.map((d, i) => (
              <option key={i}>{d}</option>
            ))}
          </select>

          <button
            style={styles.resetBtn}
            onClick={() => {
              setSearchTerm("");
              setSelectedDept("");
            }}
          >
            Reset
          </button>

        </div>

        {/* TABLE */}
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Department</th>
              <th style={styles.th}>Karchi</th>
            </tr>
          </thead>

          <tbody>
            {currentEmployees.map(emp => (
              <tr key={emp.employee_id}>
                <td style={styles.td}>{emp.employee_id}</td>
                <td style={styles.td}>{emp.name}</td>
                <td style={styles.td}>{emp.department}</td>
                <td style={styles.td}>
                  <input
                    type="number"
                    value={karchiData[emp.employee_id] || ""}
                    onChange={e =>
                      handleKarchiChange(emp.employee_id, e.target.value)
                    }
                    style={styles.karchiInput}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION */}
        <div style={styles.pagination}>
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Prev
          </button>

          <span>Page {currentPage} of {totalPages}</span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </button>
        </div>

      </div>
    </div>
  );
}