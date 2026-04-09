namespace AttendenceAPI.Models
{
    public class EmployeeModel
    {
        public string? Employee_Id { get; set; }
        public string? Name { get; set; }
        public string? Department { get; set; }
        public string? Phone { get; set; }
        public string? Photo { get; set; }
        public decimal Salary { get; set; }
        public decimal Karchi { get; set; }
        public string? Subdepartment { get; set; }
        public int Manager { get; set; }
        public string? UserId { get; set; }
    }
}
