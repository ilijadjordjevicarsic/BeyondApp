using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;

namespace BeyondApp_windows.UI
{
    public class MessageService : IMessageService
    {
        public async Task ShowErrors(Func<Task> func)
        {
            try
            {
                await func();
            }
            catch (Exception ex)
            {
                ShowMessage($"Error: {ex.Message}");
            }
        }

        public void ShowMessage(string message)
        {
            MessageBox.Show(message);
        }
    }
}
