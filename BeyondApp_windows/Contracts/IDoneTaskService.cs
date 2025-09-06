using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    interface IDoneTaskService
    {
        Task<Dictionary<string, List<Done_Task>>> GetDoneTasksForMonthPerDay(string month);
        Task<Dictionary<string, List<Done_Task>>> GetDoneTasksForMonthPerProcess(string month);
    }
}
