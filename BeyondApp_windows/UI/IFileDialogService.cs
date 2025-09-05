using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.UI
{
    public interface IFileDialogService
    {
        string ShowSaveFileDialog(string defaultFileName);
    }
}
