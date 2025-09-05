using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    internal class Report
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
    }
}
