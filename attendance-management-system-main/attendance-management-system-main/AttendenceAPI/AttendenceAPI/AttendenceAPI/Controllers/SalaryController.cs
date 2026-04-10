using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using AttendenceAPI.Models;
using System.Data;

[ApiController]
[Route("api/[controller]")]
public class SalaryController : ControllerBase
{
    /* PROCESS SALARY (MONTH + YEAR + EMPLOYEE) */
    [HttpGet("process")]
    public IActionResult ProcessSalary([FromQuery] Salary model)
    {
        try
        {
            SAP.BL.Salary bl = new SAP.BL.Salary
            {
                EmpId = model.EmpId,
                month = model.month,
                year = model.year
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
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }



    [HttpGet("getprocesssalary")]
    public IActionResult getProcessSalary([FromQuery] Salary model)
    {
        try
        {
            SAP.BL.Salary bl = new SAP.BL.Salary
            {
                EmpId = model.EmpId,
                month = model.month,
                year = model.year
            };


            DataSet ds = bl.GetProcessSalary();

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
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }


    [HttpPost("insertProcessSalary")]
    public IActionResult AddProcessSalary([FromBody] Salary model)
    {
        try
        {
            var username = User.Identity?.Name ?? "System";
            Salary bl = new Salary
            {
                Employee_Id = model.Employee_Id,
                EmpName = model.EmpName,
                Department = model.Department,
                Salary_Date = model.Salary_Date,
                Salary_Amount = model.Salary_Amount,
                Perday_Salary = model.Perday_Salary,
                Present = model.Present,
                Absent = model.Absent,
                Night = model.Night,
                Late_Hours = model.Late_Hours,
                Ot_Hours=model.Ot_Hours,
                Total_Present= model.Total_Present,
                Total_Ot=model.Total_Ot,
                Calculated_Salart=model.Calculated_Salart,
                Calculated_Ot=model.Calculated_Ot,
                Kharchi_Amount=model.Kharchi_Amount,
                Gross_Salary=model.Gross_Salary,
                Loan_deduction= model.Loan_deduction,
                Net_Salary= model.Net_Salary,
                Nashta= model.Nashta,
                CreatedBy = username
            };

            bl.InsertProcessedSalary();

            return Ok(new
            {
                success = true,
                message = "Salary processed successfully"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPut("updateProcessSalary/{Id}")]
    public IActionResult UpdateEmployee(int Id, [FromBody] Salary model)
    {
        try
        {
            var username = User.Identity?.Name ?? "System";
            model.Id = Id;
            Salary bl = new Salary
            {
                Id = Id,
                Employee_Id = model.Employee_Id,
                EmpName = model.EmpName,
                Department = model.Department,
                Salary_Date = model.Salary_Date,
                Salary_Amount = model.Salary_Amount,
                Perday_Salary = model.Perday_Salary,
                Present = model.Present,
                Absent = model.Absent,
                Night = model.Night,
                Late_Hours = model.Late_Hours,
                Ot_Hours = model.Ot_Hours,
                Total_Present = model.Total_Present,
                Total_Ot = model.Total_Ot,
                Calculated_Salart = model.Calculated_Salart,
                Calculated_Ot = model.Calculated_Ot,
                Kharchi_Amount = model.Kharchi_Amount,
                Gross_Salary = model.Gross_Salary,
                Loan_deduction = model.Loan_deduction,
                Net_Salary = model.Net_Salary,
                Nashta= model.Nashta,
                CreatedBy = username
            };

            bl.UpdateProcessedSalary();

            return Ok(new
            {
                success = true,
                message = "Salary updated successfully"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpDelete("delete/{id}")]
    public IActionResult DeleteEmployee(int id)
    {
        try
        {
            Salary bl = new Salary
            {
                Id = id
            };

            bl.DeleteProcessedSalary();

            return Ok(new
            {
                success = true,
                message = "Employee deleted successfully"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }



}