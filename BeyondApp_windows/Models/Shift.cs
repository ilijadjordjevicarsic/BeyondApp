using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    
    internal class Shift
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
        [FirestoreProperty("datum")]
        public string Datum { get; set; }

        [FirestoreProperty("kraj")]
        public string Kraj { get; set; }
        [FirestoreProperty("pocetak")]
        public string Pocetak { get; set; }
        [FirestoreProperty("radnik_ime")]
        public string Radnik_ime { get; set; }
        [FirestoreProperty("radnik_id")]

        public string Radnik_id { get; set; }
       
    }
}
