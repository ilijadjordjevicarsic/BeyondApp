using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    internal class Process
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
        [FirestoreProperty("ime")]
        public string Ime { get; set; }
        [FirestoreProperty("mernaJedinica")]
        public string MernaJedinica { get; set; }
        [FirestoreProperty("normativ")]
        public int Normativ {  get; set; }
    }
}
