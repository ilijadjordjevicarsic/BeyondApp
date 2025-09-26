using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    public interface IUserSessionService
    {
        string Role { get; }
        string? UserId { get; }
        event Action? SessionChanged;
        void SetUserId(string userId);
        void ClearUserId();
    }

}
