using Microsoft.AspNetCore.Mvc;
using SAP.BL;
using AttendenceAPI.Models;
using System.Data;

[ApiController]
[Route("api/[controller]")]
public class EmployeeController : ControllerBase
{
    /* GET ALL EMPLOYEES */
   
    [HttpGet("/api/employees")]
    public IActionResult GetAllEmployees()
    {
        try
        {
            EmployeeBL bl = new EmployeeBL();
            DataSet ds = bl.GetAllEmployees();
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

    [HttpGet("/api/GetDepartment")]
    public IActionResult GetDepartment()
    {
        try
        {
            EmployeeBL _obj=new EmployeeBL();
            DataTable dt = _obj.GetDepartment().Tables[0];
            List<string> _strlst= new List<string>();
            foreach(DataRow dr in dt.Rows)
            {
                _strlst.Add(dr["Department"].ToString());
            }

            return Ok(_strlst);
        }
        catch(Exception ex)
        {
            throw ex;
        }
    }
    [HttpGet("/api/GetSubDepartment")]
    public IActionResult GetSubDepartment(string _Department)
    {
        try
        {
            EmployeeBL _obj = new EmployeeBL();
            _obj.Department = _Department;
            DataTable dt = _obj.Get_SubDepartment().Tables[0];
            List<string> _strlst = new List<string>();
            foreach (DataRow dr in dt.Rows)
            {
                _strlst.Add(dr["SubDepartment"].ToString());
            }

            return Ok(_strlst);
        }
        catch (Exception ex)
        {
            throw ex;
        }
    }

    /* INSERT EMPLOYEE */
    [HttpPost("insertEmployee")]
    public IActionResult AddEmployee([FromBody] EmployeeModel model)
    {
        try
        {
            EmployeeBL bl = new EmployeeBL
            {
                Employee_Id = model.Employee_Id,
                Name = model.Name,
                Department = model.Department,
                Phone = model.Phone,
                Photo = model.Photo,
                Salary = model.Salary,
                Karchi = model.Karchi,
                Subdepartment=model.Subdepartment,
                Manager=model.Manager,
                UserId=model.UserId
            };

            bl.InsertEmployee();

            return Ok(new
            {
                success = true,
                message = "Employee added successfully"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /* UPDATE EMPLOYEE */
    [HttpPut("updateEmployee/{Employee_Id}")]
    public IActionResult UpdateEmployee(string Employee_Id,[FromBody] EmployeeModel model)
    {
        try
        {

            model.Employee_Id = Employee_Id;
            EmployeeBL bl = new EmployeeBL
            {
                Employee_Id = model.Employee_Id,
                
                Name = model.Name,
                Department = model.Department,
                Phone = model.Phone,
                Photo = model.Photo,
                Salary = model.Salary,
                Karchi = model.Karchi,
                Subdepartment=model.Subdepartment,
                Manager=model.Manager,
                UserId=model.UserId
            };

            bl.UpdateEmployee();

            return Ok(new
            {
                success = true,
                message = "Employee updated successfully"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    /* DELETE EMPLOYEE */
    [HttpDelete("deleteEmployee/{id}")]
    public IActionResult DeleteEmployee(string id)
    {
        try
        {
            EmployeeBL bl = new EmployeeBL
            {
                Employee_Id = id
            };

            bl.DeleteEmployee();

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
