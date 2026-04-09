using INSTA.DAL;
using System.Data;

namespace SAP.BL
{
    public class AttendanceBL
    {
        public string? Employee_Id { get; set; }
        public DateTime Date { get; set; }
        public string? Status { get; set; }
        public string? Notes { get; set; }
        public decimal Late_Hours { get; set; }
        public decimal OT_Hours { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int ManagerID { get; set; }

        /* INSERT */
        public void PunchAttendance()
        {
            DBUtility db = new DBUtility();


            db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");
            db.AddParameters("@Date", DBUtilDBType.DateTime, DBUtilDirection.In, 8, Date.ToString());
            db.AddParameters("@Status", DBUtilDBType.Varchar, DBUtilDirection.In, 20, Status ?? "");
            db.AddParameters("@Notes", DBUtilDBType.Varchar, DBUtilDirection.In, 255, Notes ?? "");
            db.AddParameters("@Late_Hours", DBUtilDBType.Numeric, DBUtilDirection.In, 8, Late_Hours.ToString());
            db.AddParameters("@OT_Hours", DBUtilDBType.Numeric, DBUtilDirection.In, 8, OT_Hours.ToString());

            db.Execute_StoreProc("sp_InsertAttendance");
        }

        /* GET BY DATE */
        public DataSet GetAttendanceByDate()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@Date", DBUtilDBType.DateTime, DBUtilDirection.In, 8, Date.ToString());
            db.AddParameters("@ManagerID", DBUtilDBType.Integer, DBUtilDirection.In, 50, ManagerID.ToString());
            return db.Execute_StoreProc_DataSet("sp_GetAttendanceByDate");
        }

        /* MONTHLY SUMMARY */
        public DataSet GetMonthlySummary()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@StartDate", DBUtilDBType.DateTime, DBUtilDirection.In, 8, StartDate.ToString());
            db.AddParameters("@EndDate", DBUtilDBType.DateTime, DBUtilDirection.In, 8, EndDate.ToString());
            return db.Execute_StoreProc_DataSet("sp_GetMonthlySummary");
        }

        /* DAILY REPORT */
        public DataSet GetDailyReport()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");
            db.AddParameters("@StartDate", DBUtilDBType.DateTime, DBUtilDirection.In, 8, StartDate.ToString());
            db.AddParameters("@EndDate", DBUtilDBType.DateTime, DBUtilDirection.In, 8, EndDate.ToString());
            db.AddParameters("@ManagerID", DBUtilDBType.Integer, DBUtilDirection.In, 50, ManagerID.ToString());
            return db.Execute_StoreProc_DataSet("sp_GetDailyAttendanceReport");
        }
    }
}
