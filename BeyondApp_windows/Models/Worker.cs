using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    internal class Worker
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
        [FirestoreProperty("ime")]
        public string Name { get; set; }
       
    }
}
