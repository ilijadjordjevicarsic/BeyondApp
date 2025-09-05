using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{

    internal class Product
    {

        public string Id { get; set; }
        public string Ime {  get; set; }
        public float KgPoKomadu {  get; set; }
        public bool Pasterizacija { get; set; }
        List<Process> Processes { get; set; }
        public Product(string id,string ime,float kgPoKomadu,bool pasterizacija)
        { 
            Id = id; Ime = ime;
            KgPoKomadu = kgPoKomadu;
            Pasterizacija = pasterizacija;
            Processes = new List<Process>();
        }
    }
}
