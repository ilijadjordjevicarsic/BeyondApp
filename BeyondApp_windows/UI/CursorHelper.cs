using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Input;

namespace BeyondApp_windows.UI
{
    public static class CursorHelper
    {
        public static async Task RunWithWaitCursor(Func<Task> action)
        {
            try
            {
                Mouse.OverrideCursor = Cursors.Wait;
                await action();
            }
            finally
            {
                Mouse.OverrideCursor = null; 
            }
        }
    }
}
