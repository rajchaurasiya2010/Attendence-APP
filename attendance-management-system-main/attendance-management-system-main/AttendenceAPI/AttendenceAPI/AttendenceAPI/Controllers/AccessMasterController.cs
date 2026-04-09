using AttendenceAPI.Models;
using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using System.Data;

namespace AttendenceAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AccessMasterController : Controller
    {
        
        //public IActionResult Index()
        //{
        //    return View();
        //}

        [HttpGet("GetAccessMaster/{us_id}")]
        public IActionResult Get_AccessMaster(string us_id)
        {
            try
            {
                AccessMastercs _obj = new AccessMastercs();
                _obj.us_id = Convert.ToInt32(us_id);
                DataTable dt = _obj.Get_MasterAccess();
                
                List<string> _strlst=new List<string>();
                foreach(DataRow dr in dt.Rows)
                {
                    _strlst.Add(dr["item"].ToString());
                }

                return Ok(_strlst);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}
