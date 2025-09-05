using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    interface IReportService
    {
        Task LoadAllReportsAsync(ObservableCollection<Report> targetCollection);
        
    }
}
