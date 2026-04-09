using AttendenceAPI.Modal;
//using AttendenceAPI.Modal;
using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using System.Data;

[ApiController]
[Route("api/[controller]")]
public class LoginController : ControllerBase
{
    [HttpPost("login")]
public IActionResult Login([FromBody] LoginModel model)
{
    try
    {
        LoginBL bl = new LoginBL
        {
            LoginId = model.LoginId,
            Password = model.Password
        };

        DataSet ds = bl.ValidateLogin();

        if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
            return Unauthorized(new { message = "Invalid username or password" });

        return Ok(new
        {
            success = true,
            user = ds.Tables[0].Rows[0]["us_login_id"].ToString()
        });
    }
    catch (Exception ex)
    {
        // 🔥 THIS WILL SHOW EXACT ERROR IN NETWORK TAB
        return StatusCode(500, ex.ToString());
    }
}
}
