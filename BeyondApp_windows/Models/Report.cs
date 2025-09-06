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

        public void GetMonthYear(out int month, out int year)
        {
            month = 0;
            year = 0;

            if (string.IsNullOrWhiteSpace(Id))
                return;

            var split = Id.Split('.');

            if (split.Length != 2 ||
                !int.TryParse(split[0], out month) ||
                !int.TryParse(split[1], out year))
            {
                // Log, throw, or silently return defaults
                Console.WriteLine($"⚠️ Invalid Report Id format: '{Id}'");
                month = 0;
                year = 0;
            }
        }
    }
}
