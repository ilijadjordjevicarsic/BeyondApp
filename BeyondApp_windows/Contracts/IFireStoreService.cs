using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    internal interface IFireStoreService
    {
        Task<List<Report>> GetReportsAsync();
        Task<List<Worker>> GetWorkersAsync(string role=null);
        Task RenameDocumentWithSubcollectionsAsync(string collection, string oldId, string newId);
        Task<List<Done_Task>> GetTasksDoneForMonthAsync(string reportId);
        Task<List<Shift>> GetShiftsForMonthAsync(string reportId);
        Task<List<Product>> GetProductsAsync();
        Task<List<Process>> GetProcessesForProductAsync(string productName);
        Task SaveBookkeeperShiftAsync(BookkeeperShift shift);
    }
}
