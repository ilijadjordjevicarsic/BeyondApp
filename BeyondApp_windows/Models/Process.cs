using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    internal class Process
    {
        public string Id { get; set; }
        public string Ime { get; set; }
        public string MernaJedinica { get; set; }
        public int Normativ {  get; set; }
        public Process(string id, string ime,string mernaJedinica,int normativ) { 
            Id = id;
            Ime = ime;
            MernaJedinica = mernaJedinica;
            Normativ = normativ;
        }
    }
}
