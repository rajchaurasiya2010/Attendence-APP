using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using AttendenceAPI.Models;
using System.Data;

[ApiController]
[Route("api/[controller]")]
public class AttendanceController : ControllerBase
{
    /* INSERT */
    [HttpPost("punch")]
    public IActionResult PunchAttendance([FromBody] PunchAttendanceModel model)
    {
        try
        {
            AttendanceBL bl = new AttendanceBL
            {
                Employee_Id = model.Employee_Id,
                Date = model.Date,
                Status = model.Status,
                Notes = model.Notes,
                Late_Hours = model.Late_Hours,
                OT_Hours = model.OT_Hours
            };

            bl.PunchAttendance();

            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /* GET BY DATE */
    [HttpGet("date/{date}")]
public IActionResult GetAttendanceByDate(DateTime date, [FromQuery] int ManagerID)
{
        AttendanceBL bl = new AttendanceBL
        {
            Date = date,
            ManagerID = ManagerID
        };

    DataSet ds = bl.GetAttendanceByDate();

    if (ds == null || ds.Tables.Count == 0)
        return Ok(new List<object>());

    var table = ds.Tables[0];

   var result = table.AsEnumerable()
    .Select(row =>
    {
        var dict = new Dictionary<string, object?>();

        foreach (DataColumn col in table.Columns)
        {
            dict[col.ColumnName] =
                row[col] == DBNull.Value ? null : row[col];
        }

        return dict;
    })
    .ToList();
    return Ok(result);
}



    /* MONTHLY SUMMARY */
    [HttpGet("monthly-summary")]
    public IActionResult GetMonthlySummary([FromQuery] PunchAttendanceModel model)
    {
        AttendanceBL bl = new AttendanceBL
        {
            StartDate = model.StartDate,
            EndDate = model.EndDate
        };

        DataSet ds = bl.GetMonthlySummary();
       if (ds == null || ds.Tables.Count == 0)
        return Ok(new List<object>());

    var table = ds.Tables[0];

   var result = table.AsEnumerable()
    .Select(row =>
    {
        var dict = new Dictionary<string, object?>();

        foreach (DataColumn col in table.Columns)
        {
            dict[col.ColumnName] =
                row[col] == DBNull.Value ? null : row[col];
        }

        return dict;
    })
    .ToList();
    return Ok(result);
    }

    /* DAILY REPORT */
    [HttpGet("daily-report/{employeeId}")]
    public IActionResult GetDailyReport(string employeeId, [FromQuery] PunchAttendanceModel model)
    {
        AttendanceBL bl = new AttendanceBL
        {
            Employee_Id = employeeId,
            StartDate = model.StartDate,
            EndDate = model.EndDate,
            ManagerID=model.ManagerId
        };

        DataSet ds = bl.GetDailyReport();
       if (ds == null || ds.Tables.Count == 0)
        return Ok(new List<object>());

    var table = ds.Tables[0];

   var result = table.AsEnumerable()
    .Select(row =>
    {
        var dict = new Dictionary<string, object?>();

        foreach (DataColumn col in table.Columns)
        {
            dict[col.ColumnName] =
                row[col] == DBNull.Value ? null : row[col];
        }

        return dict;
    })
    .ToList();
    return Ok(result);
    }
}
