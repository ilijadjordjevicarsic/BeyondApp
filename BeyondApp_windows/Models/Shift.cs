using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    
    internal class Shift
    {
        public string Id { get; set; }
        public string Datum { get; set; }

        public string Kraj { get; set; }
        public string Pocetak { get; set; }
        public string Radnik_ime { get; set; }

        public string Radnik_id { get; set; }
        public Shift(string id,string datum,string kraj,string pocetak,string radnik_ime,string radnik_id) {
            Id = id; Datum = datum; Kraj = kraj; Pocetak = pocetak;Radnik_ime = radnik_ime;Radnik_id=radnik_id;
        }
    }
}
