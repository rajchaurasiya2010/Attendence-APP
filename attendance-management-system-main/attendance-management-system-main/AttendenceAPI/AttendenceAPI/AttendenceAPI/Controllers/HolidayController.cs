using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using AttendenceAPI.Models;
using System.Data;
using System.Linq;
using System.Collections.Generic;

[ApiController]
[Route("api/[controller]")]
public class HolidayController : ControllerBase
{
    /* GET ALL HOLIDAYS */
    [HttpGet("getholidaylist")]
    public IActionResult GetAllHolidays()
    {
        try
        {
            HolidayBL bl = new HolidayBL();
            DataSet ds = bl.GetAllHolidays();
            if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                return Ok(new List<object>());

            var table = ds.Tables[0];

            var result = table.Rows.Cast<DataRow>()
             .Select(row =>
             {
                 var dict = new Dictionary<string, object?>();

                 foreach (DataColumn col in table.Columns)
                 {
                     dict[col.ColumnName] =
                         row.IsNull(col) ? null : row[col];
                 }

                 return dict;
             })
             .ToList();
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /* INSERT HOLIDAY */
    [HttpPost("InsertHolidaylist")]
    public IActionResult AddHoliday([FromBody] HolidayModel model)
    {
        try
        {
            if (model.Date == DateTime.MinValue || string.IsNullOrEmpty(model.Name))
            {
                return BadRequest(new
                {
                    error = "Date and Name required"
                });
            }

            HolidayBL bl = new HolidayBL
            {
                Date = model.Date,
                Name = model.Name
            };

            DataSet ds = bl.InsertHoliday();

            return Ok(new
            {
                id = ds.Tables[0].Rows[0]["Id"],
                date = model.Date,
                name = model.Name
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /* DELETE HOLIDAY */
    [HttpDelete("{id}")]
    public IActionResult DeleteHoliday(int id)
    {
        try
        {
            HolidayBL bl = new HolidayBL { Id = id };
            bl.DeleteHoliday();

            return Ok(new { deleted = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}