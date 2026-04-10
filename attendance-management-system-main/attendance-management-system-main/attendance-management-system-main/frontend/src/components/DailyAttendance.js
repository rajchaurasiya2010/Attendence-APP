import React, { useState, useEffect } from 'react';
//import { getAttendanceByDate, punchAttendance } from '../utils/api';
import KarchiManagement from './KarchiManagement';
import { hasAccess } from "../utils/permissions";
import { getAttendanceByDate, punchAttendance, getHolidays,deleteAttendance } from '../utils/api';

export default function DailyAttendance() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showKarchi, setShowKarchi] = useState(false);
  const [holidays, setHolidays] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const isSunday = new Date(date).getDay() === 0;
  const role = localStorage.getItem("role");
  const canDeleteAttendance  = role === "ADMIN" || hasAccess("ADTS");
useEffect(() => {
  const handleResize = () => setIsMobile(window.innerWidth <= 768);
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);

useEffect(() => {
  loadHolidays();
}, []);

const handleDelete = async (employee_id) => {

  if (!canDeleteAttendance) {
    alert("You don't have permission to delete attendance.");
    return;
  }

  if (!window.confirm("Are you sure you want to delete this attendance?")) return;

  try {
    await deleteAttendance(employee_id, date);

    setAttendance(prev =>
      prev.map(e =>
        e.employee_id === employee_id
          ? { ...e, status: "Not Marked", late_hours: 0, ot_hours: 0 }
          : e
      )
    );

    alert("Attendance deleted successfully");

  } catch (error) {
    console.error(error);
    alert("Error deleting attendance");
  }
};
const loadHolidays = async () => {
  const { data } = await getHolidays();
  setHolidays(data || []);
};

const dt=new Date(date).toLocaleDateString('en-GB', {
  timeZone: 'Asia/Kolkata'
})

const isHoliday = holidays.some(
  h => h.Date.toString().split('T')[0] === dt
);
// const isHoliday = holidays.some(
//   h => new Date(h.Date).toString().split('T')[0] === dt
// );


const isOffDay = isSunday || isHoliday;
  useEffect(() => { loadAttendance(); }, [date]);

  const filteredAttendance = attendance.filter(emp => {
  const name = emp.name || '';
  const empId = emp.employee_id || '';

  return (
    name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empId.toLowerCase().includes(searchTerm.toLowerCase()) || (emp.department || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (emp.subDepartment || '').toLowerCase().includes(searchTerm.toLowerCase())
  );
}).sort((a, b) => {
  const aMarked = a.status && a.status !== 'Not Marked';
  const bMarked = b.status && b.status !== 'Not Marked';
  if (!aMarked && bMarked) return -1;
  if (aMarked && !bMarked) return 1;
  return 0;
});
// .sort((a, b) => {
//     const aMarked = a.status && a.status !== 'Not Marked';
//     const bMarked = b.status && b.status !== 'Not Marked';
//     if (!aMarked && bMarked) return -1;
//     if (aMarked && !bMarked) return 1;
//     return 0;
//   });

  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice search not supported in this browser');
      return;
    }
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      setSearchTerm(event.results[0][0].transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const loadAttendance = async () => {
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("us_id");

  const managerId = role === "ADMIN" ? null : userId;

  const { data } = await getAttendanceByDate(date, managerId);

  const mapped = data.map(emp => ({
    employee_id: emp.employee_id || emp.Employee_Id || '',
    name: emp.name || emp.Name || '',
    department: emp.department || emp.Department || '',
    photo: emp.photo || emp.Photo || '',
    status: emp.status || emp.Status || 'Not Marked',
    late_hours: emp.late_hours ?? emp.Late_Hours ?? 0,
    ot_hours: emp.ot_hours ?? emp.OT_Hours ?? 0
  }));

  setAttendance(mapped);
};





  const handlePunch = async (employee_id, status) => {
    const emp = attendance.find(e => e.employee_id === employee_id);
    await punchAttendance({ employee_id, date, status, late_hours: emp.late_hours, ot_hours: emp.ot_hours });
    setAttendance(prev => prev.map(e => e.employee_id === employee_id ? {...e, status} : e));
  };

  const handleLateOT = async (employee_id, type) => {
    const hours = prompt(`Enter ${type} hours:`);
    if (hours === null || isNaN(hours)) return;
    const emp = attendance.find(e => e.employee_id === employee_id);
    const data = { 
      employee_id, 
      date, 
      status: emp.status || 'Present',
      late_hours: type === 'Late' ? parseFloat(hours) : emp.late_hours,
      ot_hours: type === 'OT' ? parseFloat(hours) : emp.ot_hours
    };
    await punchAttendance(data);
    setAttendance(prev => prev.map(e => e.employee_id === employee_id ? {...e, late_hours: data.late_hours, ot_hours: data.ot_hours, status: data.status} : e));
  };

  const styles = {
   container: {
  padding: '16px',
  maxWidth: isMobile ? '100%' : '1200px',
  margin: '0 auto',
  height: '100vh',
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch'
}
,
    header: {
  display: 'flex',
  flexDirection: isMobile ? 'column' : 'row',
  alignItems: 'stretch',
  gap: '12px',
  marginBottom: '20px'
},
    searchContainer: {
      position: 'relative',
      marginBottom: '15px'
    },
    searchInput: {
      padding: '12px 50px 12px 12px',
      border: '2px solid #ddd',
      borderRadius: '8px',
      fontSize: '16px',
      width: '100%'
    },
    micButton: {
      position: 'absolute',
      right: '8px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: isListening ? '#f44336' : '#1976d2',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      width: '36px',
      height: '36px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px'
    },
    title: {
      margin: 0,
      color: '#333',
      fontSize: isMobile ? '1.3rem' : '1.5rem'
    },
    dateInput: {
      padding: '12px',
      border: '2px solid #ddd',
      borderRadius: '8px',
      fontSize: '16px',
      width: isMobile ? '100%' : 'auto'
    },
    deleteBtn: {
      background: '#000',
      color: 'white'
    },

    card: {
      background: 'white',
      borderRadius: '12px',
      padding: '15px',
      marginBottom: '15px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: '1px solid #e0e0e0',
      transition: 'all 0.3s ease'
    },
    markedCard: {
      background: '#f8f9fa',
      opacity: '0.7',
      border: '1px solid #28a745'
    },
    employeeHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px',
      flexWrap: 'wrap',
      gap: '8px'
    },
    employeeName: {
      fontSize: '1.1rem',
      fontWeight: 'bold',
      color: '#333',
      margin: 0
    },
    employeeInfo: {
      fontSize: '0.9rem',
      color: '#666'
    },
    statusBadge: {
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '0.85rem',
      fontWeight: 'bold',
      textAlign: 'center'
    },
    buttonGroup: {
  display: 'grid',
  gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)',
  gap: '8px',
  marginTop: '12px'
},
    button: {
      flex: isMobile ? '1' : 'none',
      minWidth: isMobile ? 'auto' : '80px',
      padding: isMobile ? '10px 6px' : '10px 16px',
     fontSize: isMobile ? '12px' : '14px',
      border: 'none',
       borderRadius: '8px',
      
       fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      textAlign: 'center'
    },
    presentBtn: { background: '#4caf50', color: 'white' },
    absentBtn: { background: '#f44336', color: 'white' },
    nightBtn: { background: '#9e9e9e', color: 'white' },
    lateBtn: { background: '#ff9800', color: 'white' },
    otBtn: { background: '#2196f3', color: 'white' },
    karchiBtn: { background: '#9c27b0', color: 'white', padding: '12px 24px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '500' }
  };

  const getStatusStyle = (status) => {
    const base = styles.statusBadge;
    switch(status) {
      case 'Present': return {...base, background: '#e8f5e8', color: '#2e7d32'};
      case 'Absent': return {...base, background: '#ffebee', color: '#c62828'};
      case 'Night': return {...base, background: '#f3e5f5', color: '#7b1fa2'};
      case 'Holiday': return { ...base, background: '#e3f2fd', color: '#1565c0' };
      case 'Sunday': return { ...base, background: '#fff3cd', color: '#856404' };
       case 'Delete': return { ...base, background: '#fff3cd', color: '#911912' };
      default: return {...base, background: '#f5f5f5', color: '#666'};
    }
  };

  if (isMobile) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Daily Attendance</h2>
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)}
            style={styles.dateInput}
          />
        </div>
        
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search employee by name or ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <button
            onClick={startVoiceSearch}
            style={styles.micButton}
            title="Voice search"
          >
            {isListening ? '⏹' : '🎤'}
          </button>
        </div>
        
        {filteredAttendance.map(emp => {
          const isMarked = emp.status && emp.status !== 'Not Marked';
          return (
          <div key={emp.employee_id} style={{...styles.card, ...(isMarked ? styles.markedCard : {})}}>
            <div style={styles.employeeHeader}>
              <div style={{display: 'flex', alignItems: 'center', gap: '10px', flex: 1}}>
                {emp.photo && (
                  <img src={emp.photo} alt={emp.name} style={{width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover'}} />
                )}
                <div>
                  <h3 style={styles.employeeName}>{emp.name}</h3>
                  <div style={styles.employeeInfo}>
                    ID: {emp.employee_id} • {emp.department}
                  </div>
                </div>
              </div>
              <div style={getStatusStyle(emp.status)}>
                  {emp.status === 'Holiday'
                    ? 'Holiday'
                    : emp.status === 'Sunday'
                      ? 'Sunday'
                      : emp.status === 'Night'
                        ? 'Present + Night'
                        : emp.status || 'Not Marked'}
              </div>
            </div>
            
            <div style={styles.buttonGroup}>
                <button
                  onClick={() => !isOffDay  && handlePunch(emp.employee_id, 'Present')}
                  style={{
                    ...styles.button,
                    ...styles.presentBtn,
                    cursor: isOffDay ? 'not-allowed' : 'pointer',
                    opacity: isOffDay ? 0.5 : 1
                  }}
                  disabled={isOffDay}
                >
                  Present
                </button>
              <button onClick={() => !isOffDay && handlePunch(emp.employee_id, 'Absent')} style={{
                          ...styles.button,
                          ...styles.absentBtn,
                          cursor: isOffDay ? 'not-allowed' : 'pointer',
                          opacity: isOffDay ? 0.5 : 1
                        }}
                        disabled={isOffDay}
                      >
                        Absent
                      </button>
                <button onClick={() => handlePunch(emp.employee_id, isHoliday ? 'Holiday' : isSunday ? 'Sunday' : 'Night' )} style={{ ...styles.button, ...styles.nightBtn }} >
                  {isHoliday ? "Holiday" : isSunday ? "Sunday" : "Night"}
                </button>
              <button  onClick={() => !isOffDay && handleLateOT(emp.employee_id, 'Late')}  style={{...styles.button, ...styles.lateBtn}} >
                Late
              </button>
              <button  onClick={() => !isOffDay && handleLateOT(emp.employee_id, 'OT')}  style={{...styles.button, ...styles.otBtn}} >
                OT
              </button>
                <button
                  onClick={() => handleDelete(emp.employee_id)}
                  disabled={!canDeleteAttendance}
                  style={{
                    ...styles.button,
                    background: '#d41414',
                    color: '#fff',
                    cursor: canDeleteAttendance ? 'pointer' : 'not-allowed',
                    opacity: canDeleteAttendance ? 1 : 0.5
                  }}
                >
                  Delete
                </button>
              </div>
          </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Daily Attendance</h2>
        <input 
          type="date" 
          value={date} 
          onChange={e => setDate(e.target.value)}
          style={styles.dateInput}
        />
        <button onClick={() => setShowKarchi(true)} style={styles.karchiBtn}>Karchi</button>
      </div>
      {showKarchi && <KarchiManagement onClose={() => setShowKarchi(false)} />}
      
      <div style={{...styles.searchContainer, marginBottom: '20px'}}>
        <input
          type="text"
          placeholder="Search employee by name or ID..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        <button
          onClick={startVoiceSearch}
          style={styles.micButton}
          title="Voice search"
        >
          {isListening ? '⏹' : '🎤'}
        </button>
      </div>
      
      <div style={{overflowX: 'auto'}}>
        <table style={{width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
          <thead>
            <tr style={{background: '#f5f5f5'}}>
              <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Name</th>
              <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>ID</th>
              <th style={{padding: '15px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Department</th>
              <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Status</th>
              <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Actions</th>
              <th style={{padding: '15px', textAlign: 'center', borderBottom: '2px solid #ddd'}}>Late/OT</th>
            </tr>
          </thead>
          <tbody>
            {filteredAttendance.map(emp => {
              const isMarked = emp.status && emp.status !== 'Not Marked';
              return (
              <tr key={emp.employee_id} style={{borderBottom: '1px solid #eee', ...(isMarked ? {backgroundColor: '#f8f9fa', opacity: '0.7'} : {})}}>
                <td style={{padding: '15px', display: 'flex', alignItems: 'center', gap: '10px'}}>
                  {emp.photo && (
                    <img src={emp.photo} alt={emp.name} style={{width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover'}} />
                  )}
                  {emp.name}
                </td>
                <td style={{padding: '15px'}}>{emp.employee_id}</td>
                <td style={{padding: '15px'}}>{emp.department}</td>
                <td style={{padding: '15px', textAlign: 'center'}}>
                  <span style={getStatusStyle(emp.status)}>
                      {emp.status === 'Holiday'
                        ? 'Holiday'
                        : emp.status === 'Sunday'
                          ? 'Sunday'
                          : emp.status === 'Night'
                            ? 'Present + Night'
                            : emp.status || 'Not Marked'}
                  </span>
                </td>
                <td style={{padding: '15px', textAlign: 'center'}}>
                  <div style={{display: 'flex', gap: '5px', justifyContent: 'center'}}>
                      

                      <button
                        onClick={() => !isOffDay  && handlePunch(emp.employee_id, 'Present')}
                        style={{
                          ...styles.button,
                          ...styles.presentBtn,
                          cursor: isOffDay ? 'not-allowed' : 'pointer',
                          opacity: isOffDay ? 0.5 : 1
                        }}
                        disabled={isOffDay}
                      >
                        Present
                      </button>
                      <button
                        onClick={() => !isOffDay && handlePunch(emp.employee_id, 'Absent')}
                        style={{
                          ...styles.button,
                          ...styles.absentBtn,
                          cursor: isOffDay ? 'not-allowed' : 'pointer',
                          opacity: isOffDay ? 0.5 : 1
                        }}
                        disabled={isOffDay}
                      >
                        Absent
                      </button>
                      <button
                       onClick={() => handlePunch(emp.employee_id, isHoliday ? 'Holiday' : isSunday ? 'Sunday' : 'Night' )}
                        style={{ ...styles.button, ...styles.nightBtn }}
                      >
                        {isHoliday ? "Holiday" : isSunday ? "Sunday" : "Night"}
                      </button>
                  </div>
                </td>
                <td style={{padding: '15px', textAlign: 'center'}}>
                  <div style={{display: 'flex', gap: '5px', justifyContent: 'center'}}>
                     

                    <button onClick={() => handleLateOT(emp.employee_id, 'Late')} style={{...styles.button, ...styles.lateBtn}} disabled={isOffDay}>
                      Late ({emp.late_hours}h)
                    </button>
                    <button onClick={() => handleLateOT(emp.employee_id, 'OT')} style={{...styles.button, ...styles.otBtn}} disabled={isOffDay}>
                      OT ({emp.ot_hours}h)
                    </button>
                      <button
                        onClick={() => handleDelete(emp.employee_id)}
                        disabled={!canDeleteAttendance}
                        style={{
                          ...styles.button,
                          background: '#d41414',
                          color: '#fff',
                          cursor: canDeleteAttendance ? 'pointer' : 'not-allowed',
                          opacity: canDeleteAttendance ? 1 : 0.5
                        }}
                      >
                        Delete
</button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
