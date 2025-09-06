using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using DocumentFormat.OpenXml.Spreadsheet;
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
        public async Task<Dictionary<string,Dictionary<string,List<Shift>>>> GetWorkerShiftsForMonthAsync(string month)
        {
            List<Shift>shifts=await _firestoreService.GetShiftsForMonthAsync(month);
            var shiftLookup = shifts
                .GroupBy(s => s.Radnik_id)
                .ToDictionary(
                    g => g.Key, 
                    g => g
                        .GroupBy(s => s.Datum)
                        .ToDictionary(
                            d => d.Key,
                            d => d.ToList()
                        )
                );
            return shiftLookup;
        }
    }
}
