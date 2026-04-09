import React, { useState } from 'react';
import { getMonthlySummary, getDailyReport } from '../utils/api';

export default function MonthlySummary() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [summary, setSummary] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [dailyReport, setDailyReport] = useState([]);
  const isMobile = window.innerWidth < 768;

  const loadSummary = async () => {
  if (!startDate || !endDate)
    return alert('Please select both start and end dates');

  const { data } = await getMonthlySummary(startDate, endDate);

  
  const mapped = data.map(emp => ({
    employee_id: emp.employee_id || emp.Employee_Id || '',
    name: emp.name || emp.Name || '',
    department: emp.department || emp.Department || '',
    present: emp.present ?? emp.Present ?? 0,
    absent: emp.absent ?? emp.Absent ?? 0,
    night: emp.night ?? emp.Night ?? 0,
    total_late_hours: emp.total_late_hours ?? emp.Total_Late_Hours ?? 0,
    total_ot_hours: emp.total_ot_hours ?? emp.Total_OT_Hours ?? 0
  }));

  setSummary(mapped);
  setSelectedEmployee(null);
};


  const loadDailyReport = async (employeeId) => {
  if (!startDate || !endDate) return;

  const { data } = await getDailyReport(employeeId, startDate, endDate);

  const mapped = data.map(d => ({
    date: d.date || d.Date,
    status: d.status || d.Status,
    late_hours: d.late_hours ?? d.Late_Hours ?? 0,
    ot_hours: d.ot_hours ?? d.OT_Hours ?? 0,
    holiday_name: d.holiday_name || d.Holiday_Name || ''
  }));

  setDailyReport(mapped);
  setSelectedEmployee(employeeId);
};


  const exportCSV = () => {
  const csv = [
    ['Name', 'Employee ID', 'Department', 'Present', 'Absent', 'Night', 'Total Late Hours', 'Total OT Hours'],
    ...summary.map(s => [
      s.name,
      s.employee_id,
      s.department,
      s.present,
      s.absent,
      s.night,
      s.total_late_hours || 0,
      s.total_ot_hours || 0
    ])
  ].map(row => row.join(',')).join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `attendance_${startDate}_${endDate}.csv`;
  a.click();
};


  const styles = {
    container: {
      padding: isMobile ? '15px' : '20px',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    title: {
      margin: '0 0 20px 0',
      color: '#333',
      fontSize: isMobile ? '1.3rem' : '1.5rem'
    },
    filterCard: {
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      marginBottom: '20px'
    },
    filterRow: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      gap: '15px',
      alignItems: isMobile ? 'stretch' : 'flex-end',
      marginBottom: '15px'
    },
    inputGroup: {
      flex: '1',
      display: 'flex',
      flexDirection: 'column',
      gap: '5px'
    },
    label: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#333'
    },
    input: {
      padding: '12px',
      border: '2px solid #ddd',
      borderRadius: '8px',
      fontSize: '16px',
      outline: 'none'
    },
    buttonGroup: {
      display: 'flex',
      gap: '10px',
      flexDirection: isMobile ? 'column' : 'row'
    },
    button: {
      padding: '12px 24px',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background 0.2s'
    },
    primaryBtn: {
      background: '#1976d2',
      color: 'white'
    },
    secondaryBtn: {
      background: '#4caf50',
      color: 'white'
    },
    card: {
      background: 'white',
      borderRadius: '12px',
      padding: '15px',
      marginBottom: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: '1px solid #e0e0e0'
    },
    employeeName: {
      fontSize: '1.1rem',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '8px'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
      gap: '10px',
      marginTop: '10px'
    },
    statItem: {
      textAlign: 'center',
      padding: '8px',
      borderRadius: '6px',
      fontSize: '0.9rem'
    },
    presentStat: { background: '#e8f5e8', color: '#2e7d32' },
    absentStat: { background: '#ffebee', color: '#c62828' },
    nightStat: { background: '#f3e5f5', color: '#7b1fa2' },
    lateStat: { background: '#fff3e0', color: '#f57c00' },
    otStat: { background: '#e3f2fd', color: '#1976d2' }
  };

  if (selectedEmployee && dailyReport.length > 0) {
    const employee = summary.find(s => s.employee_id === selectedEmployee);
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>Daily Report - {employee?.name}</h2>
        <button onClick={() => setSelectedEmployee(null)} style={{...styles.button, ...styles.secondaryBtn, marginBottom: '20px'}}>Back to Summary</button>
        
        {isMobile ? (
          dailyReport.map(day => {
            const dayName = new Date(day.date ).toLocaleDateString('en-US', { weekday: 'long' });
            return (
            <div key={day.date} style={styles.card}>
              <div style={{fontWeight: 'bold', marginBottom: '8px'}}>
                {day.date} ({dayName})
                {day.holiday_name && <span style={{color: '#f44336', marginLeft: '10px'}}>🎉 {day.holiday_name}</span>}
              </div>
              <div style={styles.statsGrid}>
                <div style={{...styles.statItem, ...styles[day.status === 'Present' ? 'presentStat' : day.status === 'Absent' ? 'absentStat' : 'nightStat']}}>
                  <div>{day.status || 'Not Marked'}</div>
                </div>
                <div style={{...styles.statItem, ...styles.lateStat}}>
                  <div>{day.late_hours || 0}h Late</div>
                </div>
                <div style={{...styles.statItem, ...styles.otStat}}>
                  <div>{day.ot_hours || 0}h OT</div>
                </div>
              </div>
            </div>
            );
          })
        ) : (
          <table style={{width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
            <thead>
              <tr style={{background: '#f5f5f5'}}>
                <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Date</th>
                <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Day</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Status</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Late Hours</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>OT Hours</th>
                <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Holiday</th>
              </tr>
            </thead>
            <tbody>
              {dailyReport.map(day => {
                const dayName = new Date(day.date ).toLocaleDateString('en-US', { weekday: 'long' });
                return (
                <tr key={day.date} style={{borderBottom: '1px solid #eee'}}>
                  <td style={{padding: '15px'}}>{day.date}</td>
                  <td style={{padding: '15px'}}>{dayName}</td>
                  <td style={{padding: '15px', textAlign: 'center', fontWeight: 'bold', color: day.status === 'Present' ? '#2e7d32' : day.status === 'Absent' ? '#c62828' : '#7b1fa2'}}>{day.status || 'Not Marked'}</td>
                  <td style={{padding: '15px', textAlign: 'center'}}>{day.late_hours || 0}</td>
                  <td style={{padding: '15px', textAlign: 'center'}}>{day.ot_hours || 0}</td>
                  <td style={{padding: '15px', color: '#f44336', fontWeight: 'bold'}}>{day.holiday_name || '-'}</td>
                </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  if (isMobile && summary.length > 0) {
    return (
      <div style={styles.container}>
        <h2 style={styles.title}>Attendance Summary</h2>
        
        <div style={styles.filterCard}>
          <div style={styles.filterRow}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Start Date</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>End Date</label>
              <input 
                type="date" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>
          <div style={styles.buttonGroup}>
            <button 
              onClick={loadSummary} 
              style={{...styles.button, ...styles.primaryBtn}}
            >
              Generate Report
            </button>
            {summary.length > 0 && (
              <button 
                onClick={exportCSV} 
                style={{...styles.button, ...styles.secondaryBtn}}
              >
                Export CSV
              </button>
            )}
          </div>
        </div>

        {summary.map(s => (
          <div key={s.employee_id} style={styles.card} onClick={() => loadDailyReport(s.employee_id)}>
            <div style={styles.employeeName}>{s.name}</div>
            <div style={{fontSize: '0.9rem', color: '#666', marginBottom: '10px'}}>
              ID: {s.employee_id} • {s.department}
            </div>
            <div style={styles.statsGrid}>
              <div style={{...styles.statItem, ...styles.presentStat}}>
                <div style={{fontWeight: 'bold'}}>{s.present}</div>
                <div>Present</div>
              </div>
              <div style={{...styles.statItem, ...styles.absentStat}}>
                <div style={{fontWeight: 'bold'}}>{s.absent}</div>
                <div>Absent</div>
              </div>
              <div style={{...styles.statItem, ...styles.nightStat}}>
                <div style={{fontWeight: 'bold'}}>{s.night || 0}</div>
                <div>Night</div>
              </div>
              <div style={{...styles.statItem, ...styles.lateStat}}>
                <div style={{fontWeight: 'bold'}}>{s.total_late_hours || 0}h</div>
                <div>Late</div>
              </div>
              <div style={{...styles.statItem, ...styles.otStat}}>
                <div style={{fontWeight: 'bold'}}>{s.total_ot_hours || 0}h</div>
                <div>OT</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Attendance Summary</h2>
      
      <div style={styles.filterCard}>
        <div style={styles.filterRow}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Start Date</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={e => setStartDate(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>End Date</label>
            <input 
              type="date" 
              value={endDate} 
              onChange={e => setEndDate(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.buttonGroup}>
            <button 
              onClick={loadSummary} 
              style={{...styles.button, ...styles.primaryBtn}}
            >
              Generate Report
            </button>
            {summary.length > 0 && (
              <button 
                onClick={exportCSV} 
                style={{...styles.button, ...styles.secondaryBtn}}
              >
                Export CSV
              </button>
            )}
          </div>
        </div>
      </div>

      {summary.length > 0 && (
        <div style={{overflowX: 'auto'}}>
          <table style={{width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
            <thead>
              <tr style={{background: '#f5f5f5'}}>
                <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Name</th>
                <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>ID</th>
                <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Department</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Present</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Absent</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Night</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Late Hours</th>
                <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>OT Hours</th>
              </tr>
            </thead>
            <tbody>
              {summary.map(s => (
                <tr key={s.employee_id} style={{borderBottom: '1px solid #eee', cursor: 'pointer'}} onClick={() => loadDailyReport(s.employee_id)}>
                  <td style={{padding: '15px'}}>{s.name}</td>
                  <td style={{padding: '15px'}}>{s.employee_id}</td>
                  <td style={{padding: '15px'}}>{s.department}</td>
                  <td style={{padding: '15px', textAlign: 'center', color: '#2e7d32', fontWeight: 'bold'}}>{s.present}</td>
                  <td style={{padding: '15px', textAlign: 'center', color: '#c62828', fontWeight: 'bold'}}>{s.absent}</td>
                  <td style={{padding: '15px', textAlign: 'center', color: '#7b1fa2', fontWeight: 'bold'}}>{s.night || 0}</td>
                  <td style={{padding: '15px', textAlign: 'center', color: '#f57c00', fontWeight: 'bold'}}>{s.total_late_hours || 0}</td>
                  <td style={{padding: '15px', textAlign: 'center', color: '#1976d2', fontWeight: 'bold'}}>{s.total_ot_hours || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
