import axios from "axios";

const API = axios.create({ baseURL: "https://localhost:7108/api"}); //Local
//const API = axios.create({ baseURL: "http://103.193.74.39:83/api"}); //Live


// ================= LOGIN =================
export const loginApi = (data) => API.post("/Login/login", data);


// ================= EMPLOYEE =================
export const getEmployees = () =>  API.get("/employees");

export const addEmployee = (data) => API.post("/Employee/insertEmployee", data);

export const updateEmployee = (id, data) => API.put(`/Employee/updateEmployee/${id}`, data);

export const deleteEmployee = (id) => API.delete(`/Employee/deleteEmployee/${id}`);

export const getDepartments = () => API.get("/GetDepartment");
export const getSubDepartments = (department) => API.get("/GetSubDepartment", { params: { _Department: department } });
// ================= ATTENDANCE =================
export const punchAttendance = (data) =>API.post("/Attendance/punch", data);

export const getAttendanceByDate = (date, managerId) =>
  API.get(`/Attendance/date/${date}`, {
    params: { ManagerID: managerId }
  });
export const getMonthlySummary = (startdate,Enddate) => API.get("/Attendance/monthly-summary", { params: { startdate, Enddate } });

export const getDailyReport = (employeeId, startDate, endDate,Manager) =>
  API.get(`/Attendance/daily-report/${employeeId}`, {
    params: {
      StartDate: startDate,
      EndDate: endDate,
      Manager: Manager
    }
  });

  export const getMyAttendance = (empId, month, year) => API.get(`/Attendance/employee-attendance/${empId}`, { params: { month, year } });

  export const deleteAttendance = (id, date) => API.delete(`/Attendance/deleteAttendence/${id}`, { params: { Date: date } });


export const accessMaster = (us_id) => API.get(`/AccessMaster/GetAccessMaster/${us_id}`);
// ================= HOLIDAY =================
export const getHolidays = () => API.get("/Holiday/getholidaylist");

export const addHoliday = (data) =>API.post("/Holiday/insertHolidayList", data);

export const deleteHoliday = (id) =>API.delete(`/Holiday/${id}`);

// ================= KARCHI =================
export const saveKarchiData = (data) => API.post("/Karchi/save", data);

export const getKarchiData = (month) => API.get(`/Karchi/by-month/${month}`);

// ================= SALARY =================
export const getSalary = (month, year, empId = 0) =>
  API.get("/Salary/process", {
    params: {
      month: month,
      year: year,
      empId: empId
    }
  });

  export const AddProcessSalary = (data) => API.post("/Salary/insertProcessSalary", data);

export const UpdateSalaryProcess = (id, data) => API.put(`/Salary/updateProcessSalary/${id}`, data);

export const getProcessSalary = (month, year, empId = 0) =>
  API.get("/Salary/getprocesssalary", {
    params: {
      month: month,
      year: year,
      empId: empId
    }
  });

  export const deleteSalaryProcess = (id) => {
  return axios.delete(`/api/salary/delete/${id}`);
};

  // ================= Employee Loan =================//
export const addEmployeeLoan = (data) => API.post("/EmployeeLoan/insertEmployeeLoan", data);
export const getEmployeesLoans = () => API.get("/EmployeeLoan/employeesLoan");


export const getEmployeeLoans = (empId) => API.get(`/EmployeeLoan/employee-loan/${empId}`);
export const deleteEmployeeLoan = (id) => API.delete(`/EmployeeLoan/deleteEmployeeLoan/${id}`);
export const getLoanInstallments = (loanId) => API.get(`/EmployeeLoan/employee-LoanInstallment/${loanId}`);