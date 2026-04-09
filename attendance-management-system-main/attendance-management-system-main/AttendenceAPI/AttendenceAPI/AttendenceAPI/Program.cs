using INSTA.DAL;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();


// 🔥 ADD THIS BACK (YOU REMOVED IT)
AppConfig.ConnectionString =
    builder.Configuration.GetConnectionString("DefaultConnection")!;


// 🔥 CORS
//builder.Services.AddCors(options =>
//{
//    options.AddPolicy("ReactPolicy", policy =>
//    {
//        policy.WithOrigins("http://localhost:3000")
//              .AllowAnyHeader()
//              .AllowAnyMethod();
//        policy.WithOrigins("http://103.193.74.39:84/")
//              .AllowAnyHeader()
//              .AllowAnyMethod();
//    });
//});
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactPolicy", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();

    });
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseCors("ReactPolicy");//AllowAllOrigin
//app.UseCors("AllowAllOrigin");
app.UseSwagger();
app.UseSwaggerUI();
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
