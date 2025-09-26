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
        public string Role { get; set; }

        public string? UserId { get; set; }
        public event Action? SessionChanged;

        public UserSessionService() 
        {
            Role=ConfigurationManager.AppSettings["UserRole"] ?? throw new Exception("Role not set in config");
            UserId = ConfigurationManager.AppSettings["UserId"];
        }
        public void ClearUserId()
        {
            ConfigWriter.SetSetting("UserId", "");

            SessionChanged?.Invoke();
        }

        public void SetUserId(string userId)
        {
            ConfigWriter.SetSetting("UserId", userId);

            SessionChanged?.Invoke();
        }
    }
}
