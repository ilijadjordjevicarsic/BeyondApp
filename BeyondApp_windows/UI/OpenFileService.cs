using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.UI
{
    class OpenFileService : IOpenFileService
    {
        public void OpenFile(string path)
        {
            var process = new System.Diagnostics.Process
            {
                StartInfo = new ProcessStartInfo(path)
                {
                    UseShellExecute = true
                }
            };
            process.Start();
        }
    }
}
