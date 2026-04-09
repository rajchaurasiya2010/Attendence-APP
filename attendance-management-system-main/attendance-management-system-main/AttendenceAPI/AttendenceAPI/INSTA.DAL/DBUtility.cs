using Microsoft.Data.SqlClient;
using Microsoft.Identity.Client;
using System.Data;

namespace INSTA.DAL
{
    public class DBUtility
    {
        private SqlCommand _cmd;
        private SqlConnection _con;

        public DBUtility()
        {
            _con = new SqlConnection(AppConfig.ConnectionString);
            _cmd = new SqlCommand
            {
                Connection = _con,
                CommandType = CommandType.StoredProcedure
            };
        }

        public void AddParameters(string name, DBUtilDBType type,
                                  DBUtilDirection direction, int size, string value)
        {
            SqlParameter param = new SqlParameter(name, value);

            param.Direction = direction == DBUtilDirection.In
                ? ParameterDirection.Input
                : ParameterDirection.Output;

            _cmd.Parameters.Add(param);
        }

        public DataSet Execute_StoreProc_DataSet(string spName)
        {
            _cmd.CommandText = spName;

            SqlDataAdapter da = new SqlDataAdapter(_cmd);
            DataSet ds = new DataSet();
            da.Fill(ds);

            return ds;
        }

        public void Execute_StoreProc(string spName)
        {
            _cmd.CommandText = spName;

            _con.Open();
            _cmd.ExecuteNonQuery();
            _con.Close();
        }

        public void AddParameters(string name, DBUtilDBType type,
                          DBUtilDirection direction, int size, object value)
        {
            SqlParameter param = new SqlParameter();
            param.ParameterName = name;
            param.Value = value ?? DBNull.Value;

            param.Direction = direction == DBUtilDirection.In
                ? ParameterDirection.Input
                : ParameterDirection.Output;

            switch (type)
            {
                case DBUtilDBType.Integer:
                    param.SqlDbType = SqlDbType.Int;
                    break;

                case DBUtilDBType.Varchar:
                    param.SqlDbType = SqlDbType.VarChar;
                    param.Size = size;
                    break;

                case DBUtilDBType.Date:
                    param.SqlDbType = SqlDbType.Date;
                    break;

                case DBUtilDBType.DateTime:
                    param.SqlDbType = SqlDbType.DateTime;
                    break;

                case DBUtilDBType.Numeric:
                    param.SqlDbType = SqlDbType.Decimal;
                    break;
            }

            _cmd.Parameters.Add(param);
        }
    }
}
