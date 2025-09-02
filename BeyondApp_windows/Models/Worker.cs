using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    internal class Worker
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public Worker(string id,string name)
        {
            Id = id;
            Name = name;
        }
    }
}
