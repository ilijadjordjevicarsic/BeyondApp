using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    internal class Report
    {
        public string Id { get; set; }
        public List<Task> Tasks { get; set; }
        public Report(string id) {
            Id = id;
            Tasks = new List<Task>();
        }
    }
}
