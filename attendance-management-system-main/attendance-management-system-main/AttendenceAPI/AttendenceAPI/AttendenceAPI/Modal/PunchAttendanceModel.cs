namespace AttendenceAPI.Models
{
    public class PunchAttendanceModel
    {
        public string? Employee_Id { get; set; }
        public DateTime Date { get; set; }
        public string? Status { get; set; }
        public string? Notes { get; set; }
        public decimal Late_Hours { get; set; }
        public decimal OT_Hours { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int ManagerId { get; set; }
    }
}
