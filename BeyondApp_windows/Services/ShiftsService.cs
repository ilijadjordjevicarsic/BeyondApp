using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    class ShiftsService:IShiftsService
    {

        private readonly IFireStoreService _firestoreService;
        public ShiftsService(IFireStoreService firestoreService)
        { 
            _firestoreService = firestoreService;
        }

        public async Task<List<Shift>> GetShiftsForMonthAsync(string month)
        {
            return await _firestoreService.GetShiftsForMonthAsync(month);
        }
    }
}
