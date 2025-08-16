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
        public async Task<List<Worker>> GetWorkersAsync()
        {
            var snapshot = await db.Collection("workers").GetSnapshotAsync();
            var workers = snapshot.Documents.Where(doc=>doc.ContainsField("name")).Select(doc => new Worker(doc.Id,doc.GetValue<string>("name"))).ToList();

            return workers;
        }
        public async System.Threading.Tasks.Task RenameDocumentWithSubcollectionsAsync(string collectionName, string oldDocId, string newDocId)
        {
            var sourceDoc = db.Collection(collectionName).Document(oldDocId);
            var targetDoc = db.Collection(collectionName).Document(newDocId);

            var snapshot = await sourceDoc.GetSnapshotAsync();
            if (!snapshot.Exists)
            {
                Console.WriteLine("Source document does not exist.");
                return;
            }

            // Copy top-level fields
            var data = snapshot.ToDictionary();
            await targetDoc.SetAsync(data);

            // Copy subcollections
            await CopySubcollectionsAsync(db, sourceDoc, targetDoc);

            // Delete old document
            await sourceDoc.DeleteAsync();

            Console.WriteLine($"Renamed document '{oldDocId}' to '{newDocId}' with subcollections.");
        }
        private async System.Threading.Tasks.Task CopySubcollectionsAsync(FirestoreDb db, DocumentReference sourceDoc, DocumentReference targetDoc)
        {
            var subcollections = await sourceDoc.ListCollectionsAsync().ToListAsync();

            foreach (var subcol in subcollections)
            {
                var targetSubcol = targetDoc.Collection(subcol.Id);
                var documents = await subcol.GetSnapshotAsync();

                foreach (var doc in documents)
                {
                    var data = doc.ToDictionary();
                    await targetSubcol.Document(doc.Id).SetAsync(data);
                }
            }
        }


    }
}
