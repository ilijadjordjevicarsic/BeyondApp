using Microsoft.Win32;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.UI
{
    public class FileDialogService : IFileDialogService
    {
        public string ShowSaveFileDialog(string defaultFileName)
        {
            SaveFileDialog saveDialog = new SaveFileDialog
            {
                DefaultExt = "xlsx",
                Filter = "Excel Workbook (*.xlsx)|*.xlsx|Excel 97-2003 Workbook (*.xls)|*.xls",
                FileName = defaultFileName
            };

            return saveDialog.ShowDialog() == true ? saveDialog.FileName : null;
        }
    }
}
