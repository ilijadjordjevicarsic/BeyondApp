using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.UI
{
    public interface IMessageService
    {
        void ShowMessage(string message);
        Task ShowErrors(Func<Task> func);
    }

}
