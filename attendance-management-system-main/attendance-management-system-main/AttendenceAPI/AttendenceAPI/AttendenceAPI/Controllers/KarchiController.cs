using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using AttendenceAPI.Models;
using System.Data;

[ApiController]
[Route("api/[controller]")]
public class KarchiController : ControllerBase
{
    /* SAVE / UPDATE KARCHI */
    [HttpPost("save")]
    public IActionResult SaveKarchi([FromBody] SaveKarchiModel? model)
    {
        try
        {
            if (model == null)
            {
                return BadRequest(new { error = "Request body is required." });
            }

            if (string.IsNullOrWhiteSpace(model.Employee_Id) ||
                string.IsNullOrWhiteSpace(model.Month))
            {
                return BadRequest(new
                {
                    error = "Employee_Id and Month are required"
                });
            }

            var bl = new KarchiBL
            {
                Employee_Id = model.Employee_Id,
                Month = model.Month,
                Amount = model.Amount
            };

            bool isValid;
            try
            {
                isValid = bl.IsEmployeeValid();
            }
            catch (Exception ex)
            {
                // If BL throws while validating, return a clear error so caller can debug
                return StatusCode(500, new { error = "Error validating employee", detail = ex.Message });
            }

            if (!isValid)
            {
                return BadRequest(new
                {
                    error = "Invalid Employee Id"
                });
            }

            try
            {
                bl.SaveKarchi();
            }
            catch (Exception ex)
            {
                // If SaveKarchi throws, return a clear message
                return StatusCode(500, new { error = "Error saving karchi", detail = ex.Message });
            }

            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /* GET KARCHI BY MONTH */
    [HttpGet("by-month/{month}")]
    public IActionResult GetKarchiByMonth(string month)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(month))
                return BadRequest(new { error = "Month is required" });

            KarchiBL bl = new KarchiBL { Month = month };
            DataSet? ds;
            try
            {
                ds = bl.GetKarchiByMonth();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Error retrieving data", detail = ex.Message });
            }

            if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                return Ok(new List<object>());

            var table = ds.Tables[0];

            var result = table.Rows.Cast<DataRow>()
                .Select(row =>
                {
                    var dict = new Dictionary<string, object?>();

                    foreach (DataColumn col in table.Columns)
                    {
                        dict[col.ColumnName] = row.IsNull(col) ? null : row[col];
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
}