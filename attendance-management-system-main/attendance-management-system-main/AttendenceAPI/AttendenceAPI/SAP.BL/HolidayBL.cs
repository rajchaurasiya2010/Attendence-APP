using INSTA.DAL;
using System.Data;

namespace SAP.BL
{
    public class HolidayBL
    {
        public int Id { get; set; }
        public DateTime Date { get; set; }
        public string? Name { get; set; }

        /* GET ALL HOLIDAYS */
        public DataSet GetAllHolidays()
        {
            DBUtility db = new DBUtility();
            return db.Execute_StoreProc_DataSet("sp_GetAllHolidays");
        }

        /* INSERT HOLIDAY */
        public DataSet InsertHoliday()
        {
            DBUtility db = new DBUtility();

            db.AddParameters("@Date", DBUtilDBType.DateTime, DBUtilDirection.In, 8, Date.ToString());

            db.AddParameters("@Name", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Name ?? "");

            // returning dataset because SP returns inserted Id
            return db.Execute_StoreProc_DataSet("sp_InsertHoliday");
        }

        /* DELETE HOLIDAY */
        public void DeleteHoliday()
        {
            DBUtility db = new DBUtility();
            db.AddParameters("@Id", DBUtilDBType.Numeric, DBUtilDirection.In, 8, Id.ToString());
            db.Execute_StoreProc("sp_DeleteHoliday");
        }
    }
}
