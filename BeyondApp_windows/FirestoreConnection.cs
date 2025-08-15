using BeyondApp_windows.Models;
using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows
{
    internal class FireStoreConnection
    {
        FirestoreDb db;
        public FireStoreConnection() {
            var jsonString = File.ReadAllText("key.json");
            var builder = new FirestoreClientBuilder { JsonCredentials = jsonString };
            db = FirestoreDb.Create("beyondapp27", builder.Build());
        }
        public async Task<List<Report>> GetReportsAsync()
        {
            var snapshot = await db.Collection("reports").GetSnapshotAsync();
            var reports = snapshot.Documents.Select(doc=>new Report(doc.Id)).ToList();

            return reports;
        }
    }
}
