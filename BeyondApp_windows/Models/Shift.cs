using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Diagnostics;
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
        public double WorkHours()
        {
            if (string.IsNullOrWhiteSpace(Pocetak) || string.IsNullOrWhiteSpace(Kraj))
            {
                Debug.WriteLine($"⚠️ Shift ID '{Id}' has empty Pocetak or Kraj.");
                return 0;
            }

            if (!TimeSpan.TryParse(Pocetak, out var start))
            {
                Debug.WriteLine($"⚠️ Invalid Pocetak time format in shift '{Id}': {Pocetak}");
                return 0;
            }

            if (!TimeSpan.TryParse(Kraj, out var end))
            {
                Debug.WriteLine($"⚠️ Invalid Kraj time format in shift '{Id}': {Kraj}");
                return 0;
            }

            // Handle overnight shift (e.g., 22:00 to 06:00)
            if (end < start)
                end = end.Add(new TimeSpan(24, 0, 0));

            var duration = end - start;


            return duration.TotalHours;
        }
       
    }
}
