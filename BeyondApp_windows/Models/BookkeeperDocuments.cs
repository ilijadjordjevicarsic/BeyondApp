using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    public class BookkeeperDocuments
    {
        [FirestoreDocumentId]
        public string Id { get; set; }
        [FirestoreProperty("tip_dokumenta")]
        public string DocumentType { get; set; }
        [FirestoreProperty("broj_dokumenata")]
        public int? NumberOfDocuments { get; set; }
        [FirestoreProperty("imena_dokumenata")]
        public string DocumentNames { get; set; }
        [FirestoreProperty("kreirano")]
        public DateTime CreatedAt { get; set; }
        public BookkeeperDocuments()
        {
            DocumentType = "Faktura";
            NumberOfDocuments = 0;
            DocumentNames = string.Empty;
        }
    }
}
