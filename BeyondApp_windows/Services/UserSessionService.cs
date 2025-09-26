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
        private readonly ILocalStorageService _localStorageService;
        public string? Role { get; set; }

        public event Action? SessionChanged;
        public Worker? CurrentUser { get; set; }


        public UserSessionService(ILocalStorageService localStorageService) 
        {
            _localStorageService = localStorageService;
            Role = ConfigurationManager.AppSettings["UserRole"];
            CurrentUser = _localStorageService.LoadUser();
        }
        public void ClearUserId()
        {
            _localStorageService.ClearUserData();
            CurrentUser = null;
            SessionChanged?.Invoke();
        }

        public void SetUser(Worker worker)
        {
            _localStorageService.SaveUserData(worker);
            CurrentUser = worker;
            SessionChanged?.Invoke();
        }
    }
}
