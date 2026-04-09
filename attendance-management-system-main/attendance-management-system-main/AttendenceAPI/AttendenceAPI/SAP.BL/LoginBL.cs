using INSTA.DAL;
using System.Data;

namespace SAP.BL
{
    public class LoginBL
    {
        public string? LoginId { get; set; }
        public string? Password { get; set; }

        public DataSet ValidateLogin()
        {
            DBUtility db = new DBUtility();

            if (!string.IsNullOrEmpty(LoginId)) 
            db.AddParameters("@LoginId", DBUtilDBType.Varchar, DBUtilDirection.In, 100, LoginId);

            if (!string.IsNullOrEmpty(Password)) 
            db.AddParameters("@Password", DBUtilDBType.Varchar, DBUtilDirection.In, 100, Password);

            return db.Execute_StoreProc_DataSet("GetLogin");
        }
    }
}
