using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    class ReportService : IReportService
    {
        private readonly IFireStoreService _firestore;

        public ReportService(IFireStoreService firestore)
        {
            _firestore = firestore;
        }
        public async Task LoadAllReportsAsync(ObservableCollection<Report> targetCollection)
        {
            var reports = await _firestore.GetReportsAsync();
            targetCollection.Clear();
            foreach (var r in reports)
                targetCollection.Add(r);
        }
    }
}
