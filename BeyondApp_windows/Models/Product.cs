using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    internal class Product
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
        [FirestoreProperty("ime")]
        public string Ime {  get; set; }
        [FirestoreProperty("kgPoKomadu")]
        public float KgPoKomadu {  get; set; }
        [FirestoreProperty("pasterizacija")]
        public bool Pasterizacija { get; set; }
        public List<Process> Processes { get; set; } = new();
        
    }
}
