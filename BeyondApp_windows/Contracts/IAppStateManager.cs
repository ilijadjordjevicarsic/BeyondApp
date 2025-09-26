using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.NetworkInformation;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    public enum AppState
    {
        Manager,
        BookkeeperSelection,
        Bookkeeper,
        BookkeeperShiftInSession
    }
    interface IAppStateManager
    {
        void ChangeState(AppState newState);
    }
}
