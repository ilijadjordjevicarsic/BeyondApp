using BeyondApp_windows.Contracts;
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

        public UserSessionService() 
        {
            Role = ConfigurationManager.AppSettings["UserRole"];
            UserId = ConfigurationManager.AppSettings["UserId"];
        }
        public void ClearUserId()
        {
            ConfigWriter.SetSetting("UserId", "");
            UserId="";
            SessionChanged?.Invoke();
        }

        public void SetUserId(string userId)
        {
            ConfigWriter.SetSetting("UserId", userId);
            UserId = userId;
            SessionChanged?.Invoke();
        }
    }
}
