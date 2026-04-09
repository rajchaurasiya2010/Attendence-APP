using INSTA.DAL;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Text;
using System.Threading.Tasks;
using System.Data;
namespace SAP.BL
{
    public class AccessMastercs
    {

        public int us_id { get; set; }
        public DataTable Get_MasterAccess()
        {
            DataTable dt2 = new DataTable();
            try
            {
                DBUtility db = new DBUtility();
                if (us_id != 0)
                    db.AddParameters("@us_id", DBUtilDBType.Integer, DBUtilDirection.In, 8, us_id.ToString());

                DataTable dt = db.Execute_StoreProc_DataSet("Masterpage_Master_Rights").Tables[0];
                if (dt.Rows.Count > 0)
                {
                    string MasterRights = dt.Rows[0]["Master_Access"].ToString();
                    db = new DBUtility();
                    db.AddParameters("@Comma_Seperated_Str", DBUtilDBType.Varchar, DBUtilDirection.In, 1000, MasterRights.ToString());
                    db.AddParameters("@Page_Type", DBUtilDBType.Varchar, DBUtilDirection.In, 1000, "Master_Page");
                    db.AddParameters("@Parameter", DBUtilDBType.Varchar, DBUtilDirection.In, 1000, "1");

                    dt2 = db.Execute_StoreProc_DataSet("Split_String").Tables[0];
                    
                }

                db = new DBUtility();
                if (us_id != 0)
                    db.AddParameters("@us_id", DBUtilDBType.Integer, DBUtilDirection.In, 8, us_id.ToString());

                DataTable dtTrn = db.Execute_StoreProc_DataSet("Masterpage_Activity_Rights").Tables[0];
                if (dtTrn.Rows.Count > 0)
                {
                    string TrnRights = dtTrn.Rows[0]["Activity_Access"].ToString();
                    db = new DBUtility();
                    db.AddParameters("@Comma_Seperated_Str", DBUtilDBType.Varchar, DBUtilDirection.In, 1000, TrnRights.ToString());
                    db.AddParameters("@Page_Type", DBUtilDBType.Varchar, DBUtilDirection.In, 1000, "Master_Page");
                    db.AddParameters("@Parameter", DBUtilDBType.Varchar, DBUtilDirection.In, 1000, "1");

                    DataTable dt3 = db.Execute_StoreProc_DataSet("Split_String").Tables[0];
                    if(dt3.Rows.Count > 0)
                    {
                        foreach(DataRow dr in dt3.Rows)
                        {
                            dt2.ImportRow(dr);
                        }
                           
                    }

                }
                return dt2;
            }
            catch(Exception ex)
            {
                throw ex;
            }
            


        }
    }
}
