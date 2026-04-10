import React, { useState, useEffect } from 'react';
import { getEmployees, getKarchiData, saveKarchiData } from '../utils/api';
import axios from 'axios';

export default function KarchiManagement({ onClose }) {
  const [employees, setEmployees] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [karchiData, setKarchiData] = useState({});

  useEffect(() => {
    loadEmployees();
    loadKarchiData();
  }, [selectedMonth]);

 const API_BASE = "http://103.193.74.39:83/api";

/* ================= LOAD EMPLOYEES ================= */
const loadEmployees = async () => {
  try {
    const { data } = await axios.get(`${API_BASE}/employees`);
    setEmployees(data);
  } catch (err) {
    console.error("Load employees failed:", err);
  }
};

/* ================= LOAD KARCHI ================= */
const loadKarchiData = async () => {
  try {
    const { data } = await getKarchiData(selectedMonth);

    const karchiMap = {};
    data.forEach(k => {
      karchiMap[k.Employee_Id] = k.Amount;
    });

    setKarchiData(karchiMap);
  } catch (err) {
    console.error("Failed to load karchi:", err);
  }
};

/* ================= SAVE KARCHI ================= */
const handleKarchiChange = async (employeeId, amount) => {
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount)) return;

  try {
    await saveKarchiData({
      employee_Id: String(employeeId),
      month: selectedMonth,
      amount: parsedAmount
    });

    setKarchiData(prev => ({
      ...prev,
      [employeeId]: parsedAmount
    }));
  } catch (err) {
    console.error("Karchi save failed:", err);
  }
};


  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modal: {
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      maxWidth: '800px',
      width: '90%',
      maxHeight: '80vh',
      overflow: 'auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px'
    },
    closeBtn: {
      background: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      padding: '8px 16px',
      cursor: 'pointer'
    },
    monthInput: {
      padding: '10px',
      border: '2px solid #ddd',
      borderRadius: '8px',
      fontSize: '16px',
      marginBottom: '20px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      padding: '12px',
      background: '#f5f5f5',
      borderBottom: '2px solid #ddd',
      textAlign: 'left'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid #eee'
    },
    input: {
      padding: '8px',
      border: '2px solid #ddd',
      borderRadius: '6px',
      width: '100px',
      fontSize: '14px'
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <h2>Karchi Management</h2>
          <button onClick={onClose} style={styles.closeBtn}>Close</button>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
          style={styles.monthInput}
        />

        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Employee ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Department</th>
              <th style={styles.th}>Karchi Amount</th>
            </tr>
          </thead>
          <tbody>
  {employees.map(emp => (
    <tr key={emp.Employee_Id}>
      <td>{emp.Employee_Id}</td>
      <td>{emp.Name}</td>
      <td>{emp.Department}</td>
      <td>
        <input
  type="number"
  defaultValue={karchiData[emp.Employee_Id] || ''}
  onBlur={e => handleKarchiChange(emp.Employee_Id, e.target.value)}
/>

      </td>
    </tr>
  ))}
</tbody>


        </table>
      </div>
    </div>
  );
}
