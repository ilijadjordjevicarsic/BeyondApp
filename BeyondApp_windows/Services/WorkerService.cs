using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using DocumentFormat.OpenXml.Spreadsheet;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    class WorkerService : IWorkerService
    {
        IFireStoreService _firestoreService;
        public WorkerService(IFireStoreService storeService)
        {
            _firestoreService = storeService;
        }
        public async Task LoadAllWorkersAsync(ObservableCollection<Worker> targetCollection)
        {
            var workers = await _firestoreService.GetWorkersAsync();
            targetCollection.Clear();
            foreach (var worker in workers)
                targetCollection.Add(worker);
        }
    }
}
