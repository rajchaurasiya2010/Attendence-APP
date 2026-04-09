using INSTA.DAL;
using System.Data;

namespace SAP.BL
{
    public class KarchiBL
    {
        public string? Employee_Id { get; set; }
        public string? Month { get; set; }
        public decimal Amount { get; set; }

        /* CHECK EMPLOYEE EXISTS */
        public bool IsEmployeeValid()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");

            DataSet ds = db.Execute_StoreProc_DataSet("sp_CheckEmployeeExists" );

            return ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0;
        }

        /* SAVE / UPDATE KARCHI */
        public void SaveKarchi()
        {
            DBUtility db = new DBUtility();

            db.AddParameters("@Employee_Id", DBUtilDBType.Varchar, DBUtilDirection.In, 50, Employee_Id ?? "");

            db.AddParameters("@Month", DBUtilDBType.Varchar, DBUtilDirection.In, 20, Month ?? "");

            db.AddParameters("@Amount", DBUtilDBType.Numeric, DBUtilDirection.In, 10, Amount.ToString());

            db.Execute_StoreProc("sp_SaveKarchi");
        }

        /* GET KARCHI BY MONTH */
        public DataSet GetKarchiByMonth()
        {
            DBUtility db = new DBUtility();

            db.AddParameters("@Month", DBUtilDBType.Varchar, DBUtilDirection.In, 20, Month ?? "");

            return db.Execute_StoreProc_DataSet("sp_GetKarchiByMonth");
        }
    }
}
