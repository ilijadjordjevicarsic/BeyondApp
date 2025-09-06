using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    interface IShiftsService
    {
        Task<List<Shift>> GetShiftsForMonthAsync(string month);
        Task<Dictionary<string, Dictionary<string, List<Shift>>>> GetWorkerShiftsForMonthAsync(string month);
    }
}
