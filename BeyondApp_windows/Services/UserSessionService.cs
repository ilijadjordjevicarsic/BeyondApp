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

        public UserSessionService() 
        {
            Role=ConfigurationManager.AppSettings["UserRole"] ?? throw new Exception("Role not set in config");
            UserId = ConfigurationManager.AppSettings["UserId"];
        }
        public void ClearUserId()
        {
            ConfigWriter.SetSetting("UserId", "");
        }

        public void SetUserId(string userId)
        {
            ConfigWriter.SetSetting("UserId", userId);
        }
    }
}
