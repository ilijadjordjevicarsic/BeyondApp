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
            var reports = snapshot.Documents.Select(doc=>doc.ConvertTo<Report>()).ToList();

            return reports;
        }
        public async Task<List<Done_Task>> GetTasksDoneForMonthAsync(string month)
        {
            var snapshot = await db.Collection("reports").Document(month).Collection("tasks").GetSnapshotAsync();
            var tasks = snapshot.Documents.Select(doc => doc.ConvertTo<Done_Task>()).ToList();
            
            return tasks;
        }
        public async Task<List<Shift>> GetShiftsForMonthAsync(string month)
        {
            var snapshot = await db.Collection("reports").Document(month).Collection("shifts").GetSnapshotAsync();
            var shifts = snapshot.Documents.Select(doc => doc.ConvertTo<Shift>()).ToList();

            return shifts;
        }
        public async Task<List<Worker>> GetWorkersAsync(string role=null)
        {
            CollectionReference collection= db.Collection("workers");
            Query query = collection;
            if (role!=null)
            {
                query = collection.WhereArrayContains("roles",role);
            }
            var snapshot = await query.GetSnapshotAsync();
            var workers = snapshot.Documents.Select(doc =>  doc.ConvertTo<Worker>()).ToList();

            return workers;
        }
        public async Task<List<Product>> GetProductsAsync()
        {
            var snapshot = await db.Collection("products").GetSnapshotAsync();
            var products = snapshot.Documents.Select(doc => doc.ConvertTo<Product>()).ToList();

            return products;
        }
        public async Task<List<BeyondApp_windows.Models.Process>>GetProcessesForProductAsync(string productName)
        {
            var snapshot = await db.Collection("products").Document(productName).Collection("processes").GetSnapshotAsync();
            var processes = snapshot.Documents.Select(doc => doc.ConvertTo<BeyondApp_windows.Models.Process>()).ToList();

            return processes;
        }
        public async Task SaveBookkeeperShiftAsync(BookkeeperShift shift)
        {
            if (shift == null) throw new ArgumentNullException(nameof(shift));

            string monthYearDocId = $"{DateTime.Now.Month}.{DateTime.Now.Year}";

            DocumentReference monthDocRef = db.Collection("reports").Document(monthYearDocId);


            var monthData = new { lastUpdated = FieldValue.ServerTimestamp };
            await monthDocRef.SetAsync(monthData, SetOptions.MergeAll);

            CollectionReference shiftsCollection = monthDocRef.Collection("shifts");

            DocumentReference shiftDocRef = await shiftsCollection.AddAsync(shift);

            CollectionReference documentsCollection = shiftDocRef.Collection("dokumenti");

            var tasks = shift.CreatedDocuments.Select(doc =>
            {
                doc.Id = null;
                return documentsCollection.AddAsync(doc);
            });
            await Task.WhenAll(tasks);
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
