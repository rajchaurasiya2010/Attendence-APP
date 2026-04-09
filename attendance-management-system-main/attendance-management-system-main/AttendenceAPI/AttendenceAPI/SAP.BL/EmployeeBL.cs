using INSTA.DAL;
using System.Data;

namespace SAP.BL
{
    public class EmployeeBL
    {
        public string? Employee_Id { get; set; }
        public string? Name { get; set; }
        public string? Department { get; set; }
        public string? Phone { get; set; }
        public string? Photo { get; set; }
        public decimal Salary { get; set; }
        public decimal Karchi { get; set; }
        public string? Subdepartment { get; set; }
        public int Manager { get; set; }
        public String? UserId { get; set; }
        

        /* GET ALL */
        public DataSet GetAllEmployees()
        {
            DBUtility db = new DBUtility();
            return db.Execute_StoreProc_DataSet("sp_GetAllEmployees");
        }

        public DataSet GetDepartment()
        {
            DBUtility db = new DBUtility();
            return db.Execute_StoreProc_DataSet("Get_Department");
        }
        public DataSet Get_SubDepartment()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@Department", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Department ?? "");
            return db.Execute_StoreProc_DataSet("Get_SubDepartment");
        }

        /* INSERT */
        public void InsertEmployee()
        {
            DBUtility db = new DBUtility();

            db.AddParameters("@Name", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Name ?? "");
            db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");
            db.AddParameters("@Department", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Department ?? "");
            db.AddParameters("@Phone", DBUtilDBType.Varchar, DBUtilDirection.In, 20, Phone ?? "");
            db.AddParameters("@Photo", DBUtilDBType.Varchar, DBUtilDirection.In, 255, Photo ?? "");
            db.AddParameters("@Salary", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Salary.ToString());
            db.AddParameters("@Karchi", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Karchi.ToString());
            db.AddParameters("@Subdepartment", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Subdepartment ?? "");
            db.AddParameters("@Manager", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Manager.ToString());
            db.AddParameters("@UserId", DBUtilDBType.Varchar, DBUtilDirection.In, 100, UserId ?? "");


            db.Execute_StoreProc("sp_InsertEmployee");
        }

        /* UPDATE */
        public void UpdateEmployee()
        {
           

                DBUtility db = new DBUtility();

                db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");
                db.AddParameters("@Name", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Name ?? "");
                db.AddParameters("@Department", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Department ?? "");
                db.AddParameters("@Phone", DBUtilDBType.Varchar, DBUtilDirection.In, 20, Phone ?? "");
                db.AddParameters("@Photo", DBUtilDBType.Varchar, DBUtilDirection.In, 255, Photo ?? "");
                db.AddParameters("@Salary", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Salary.ToString());
                db.AddParameters("@Karchi", DBUtilDBType.Decimal, DBUtilDirection.In, 8, Karchi.ToString());
                db.AddParameters("@Subdepartment", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Subdepartment ?? "");
                db.AddParameters("@Manager", DBUtilDBType.Decimal, DBUtilDirection.In, 10, Manager.ToString());
                db.AddParameters("@UserId", DBUtilDBType.Varchar, DBUtilDirection.In, 100, UserId ?? "");
            db.Execute_StoreProc("sp_UpdateEmployee");
           

        }

        /* DELETE */
        public void DeleteEmployee()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");
            db.Execute_StoreProc("sp_DeleteEmployee");
        }
    }
}
