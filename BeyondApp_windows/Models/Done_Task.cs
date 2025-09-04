using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Media.Animation;

namespace BeyondApp_windows.Models
{
    internal class Done_Task
    {
        public string Id { get; set; }
        public string Datum { get; set; }
        public int Kolicina { get; set; }
        public string Proizvod_ime {  get; set; }
        public string Kraj {  get; set; }
        public string Pocetak { get; set; }
        public string Proces_id {  get; set; }
        public string Proces_ime { get; set; }
        public string Radnik_ime {  get; set; }
        public string Radnik_id { get; set; }
        public Done_Task(string id, string datum, int kolicina, string proizvod_ime,string kraj,string pocetak,string proces_id,string proces_ime,
            string radnik_ime,string radnik_id)
        {
            Id = id;
            Datum = datum;
            Kolicina = kolicina;
            Proizvod_ime = proizvod_ime;
            Kraj = kraj;
            Pocetak = pocetak;
            Proces_id = proces_id;
            Proces_ime = proces_ime;
            Radnik_id = radnik_id;
            Radnik_ime=radnik_ime;
        }

    }
}
