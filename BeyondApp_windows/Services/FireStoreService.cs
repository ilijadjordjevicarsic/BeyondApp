using BeyondApp_windows.Contracts;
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
using System.Windows.Controls;

namespace BeyondApp_windows.Services
{
    internal class FireStoreService:IFireStoreService
    {
        FirestoreDb db;
        public FireStoreService() {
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
        public async Task<List<Done_Task>> GetTasksDoneForMonthAsync(string month)
        {
            var snapshot = await db.Collection("reports").Document(month).Collection("tasks").GetSnapshotAsync();
            var tasks = snapshot.Documents.Where(doc=>doc.ContainsField("datum") &&doc.ContainsField("kolicina") && doc.ContainsField("proizvod_ime") &&
            doc.ContainsField("kraj") && doc.ContainsField("pocetak") && doc.ContainsField("proces_id") &&
            doc.ContainsField("proces_ime") && doc.ContainsField("radnik_ime") && doc.ContainsField("radnik_id"))
                .Select(doc => new Done_Task(doc.Id, doc.GetValue<string>("datum"), doc.GetValue<int>("kolicina"),
                doc.GetValue<string>("proizvod_ime"), doc.GetValue<string>("kraj"), doc.GetValue<string>("pocetak"), doc.GetValue<string>("proces_id"), doc.GetValue<string>("proces_ime")
                , doc.GetValue<string>("radnik_ime"), doc.GetValue<string>("radnik_id"))).ToList();
            
            return tasks;
        }
        public async Task<List<Shift>> GetShiftsForMonthAsync(string month)
        {
            var snapshot = await db.Collection("reports").Document(month).Collection("shifts").GetSnapshotAsync();
            var shifts = snapshot.Documents.Where(doc => doc.ContainsField("datum") && 
            doc.ContainsField("kraj") && doc.ContainsField("pocetak")&& doc.ContainsField("radnik_ime") && doc.ContainsField("radnik_id"))
                .Select(doc => new Shift(doc.Id, doc.GetValue<string>("datum"), doc.GetValue<string>("kraj"), doc.GetValue<string>("pocetak")
                , doc.GetValue<string>("radnik_ime"), doc.GetValue<string>("radnik_id"))).ToList();

            return shifts;
        }
        public async Task<List<Worker>> GetWorkersAsync()
        {
            var snapshot = await db.Collection("workers").GetSnapshotAsync();
            var workers = snapshot.Documents.Where(doc=>doc.ContainsField("ime")).Select(doc => new Worker(doc.Id,doc.GetValue<string>("ime"))).ToList();

            return workers;
        }
        public async Task RenameDocumentWithSubcollectionsAsync(string collectionName, string oldDocId, string newDocId)
        {
            var sourceDoc = db.Collection(collectionName).Document(oldDocId);
            var targetDoc = db.Collection(collectionName).Document(newDocId);

            var snapshot = await sourceDoc.GetSnapshotAsync();
            if (!snapshot.Exists)
            {
                Console.WriteLine("Source document does not exist.");
                return;
            }

            var data = snapshot.ToDictionary();
            await targetDoc.SetAsync(data);

            await CopySubcollectionsAsync(db, sourceDoc, targetDoc);

            await sourceDoc.DeleteAsync();

            Console.WriteLine($"Renamed document '{oldDocId}' to '{newDocId}' with subcollections.");
        }
        private async Task CopySubcollectionsAsync(FirestoreDb db, DocumentReference sourceDoc, DocumentReference targetDoc)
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
