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
    class DoneTaskService : IDoneTaskService
    {
        IFireStoreService _firestoreService;
        public DoneTaskService(IFireStoreService storeService)
        {
            _firestoreService = storeService;
        }
        public async Task<Dictionary<string, List<Done_Task>>> GetDoneTasksForMonthPerDay(string month)
        {

            List<Done_Task>tasks=await _firestoreService.GetTasksDoneForMonthAsync(month);
            var tasksLookup = tasks.GroupBy(t=>t.Datum).ToDictionary(g=>g.Key,d=>d.ToList());
            return tasksLookup;
        }
        public async Task<Dictionary<string, List<Done_Task>>> GetDoneTasksForMonthPerProcess(string month)
        {

            List<Done_Task> tasks = await _firestoreService.GetTasksDoneForMonthAsync(month);
            var tasksLookup = tasks.GroupBy(t => t.Proces_id).ToDictionary(g => g.Key, d => d.ToList());
            return tasksLookup;
        }
    }
}
