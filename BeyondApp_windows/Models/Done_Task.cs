using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Media.Animation;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    internal class Done_Task
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
        [FirestoreProperty("datum")]
        public string Datum { get; set; }
        [FirestoreProperty("kolicina")]
        public int Kolicina { get; set; }
        [FirestoreProperty("proizvod_ime")]
        public string Proizvod_ime {  get; set; }
        [FirestoreProperty("kraj")]
        public string Kraj {  get; set; }
        [FirestoreProperty("pocetak")]
        public string Pocetak { get; set; }
        [FirestoreProperty("proces_id")]
        public string Proces_id {  get; set; }
        [FirestoreProperty("proces_ime")]
        public string Proces_ime { get; set; }
        [FirestoreProperty("radnik_ime")]
        public string Radnik_ime {  get; set; }
        [FirestoreProperty("radnik_id")]
        public string Radnik_id { get; set; }
       
    }
}
