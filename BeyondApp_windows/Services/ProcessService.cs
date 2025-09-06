using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Documents;

namespace BeyondApp_windows.Services
{
    class ProcessService:IProcessService
    {

        IFireStoreService _firestoreService;
        public ProcessService(IFireStoreService storeService)
        {
            _firestoreService = storeService;
        }
        public async Task<List<Process>> LoadProcessesForProduct(string productId)
        {
            return await _firestoreService.GetProcessesForProductAsync(productId);
        }
    }
}
