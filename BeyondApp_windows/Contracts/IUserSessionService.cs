using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    interface IUserSessionService
    {
        string Role { get; }
        string? UserId { get; }
        event Action? SessionChanged;
        Worker? CurrentUser { get; }
        void SetUser(Worker worker);
        void ClearUserId();
    }

}
