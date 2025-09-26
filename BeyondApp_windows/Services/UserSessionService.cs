using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.Utils;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    class UserSessionService : IUserSessionService
    {
        public string? Role { get; set; }

        public string? UserId { get; set; }
        public event Action? SessionChanged;
        public Worker? CurrentUser { get; set; }


        public UserSessionService() 
        {
            Role = ConfigurationManager.AppSettings["UserRole"];
            UserId = ConfigurationManager.AppSettings["UserId"];
            //TODO: load user from database if UserId is not null or empty
            if (!string.IsNullOrEmpty(UserId))
                CurrentUser = new Worker { Id = UserId, Name = "Ana Antic" };
            else CurrentUser = null;
        }
        public void ClearUserId()
        {
            ConfigWriter.SetSetting("UserId", "");
            UserId="";
            CurrentUser = null;
            SessionChanged?.Invoke();
        }

        public void SetUser(Worker worker)
        {
            ConfigWriter.SetSetting("UserId", worker.Id);
            UserId = worker.Id;
            CurrentUser = worker;
            SessionChanged?.Invoke();
        }
    }
}
