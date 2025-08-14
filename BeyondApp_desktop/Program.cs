
using Google.Cloud.Firestore;
using Google.Cloud.Firestore.V1;
var jsonString = File.ReadAllText("key.json");
var builder = new FirestoreClientBuilder { JsonCredentials = jsonString };
FirestoreDb db = FirestoreDb.Create("beyondapp27", builder.Build());
Console.WriteLine("created");
