using Google.Cloud.Firestore;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    [FirestoreData]
    class BookkeeperShift:Shift,INotifyPropertyChanged
    {
        public ObservableCollection<BookkeeperDocuments> CreatedDocuments { get; set; }
        [FirestoreProperty("broj_mejlova")]
        public int EmailsSent { get; set; }
        public BookkeeperShift(string radnikIme,string radnikId):base()
        {
            CreatedDocuments = new ObservableCollection<BookkeeperDocuments>();
            EmailsSent = 0;
            this.Datum = DateTime.Now.ToString("d.M.yyyy");
            this.Pocetak = DateTime.Now.ToString("HH:mm:ss");
            this.Kraj = string.Empty;
            this.Radnik_id = radnikId;
            this.Radnik_ime = radnikIme;
        }

        public event PropertyChangedEventHandler? PropertyChanged;
        protected void OnPropertyChanged(string propertyName)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }

        public void AddDocuments(BookkeeperDocuments documents)
        {
            CreatedDocuments.Add(documents);
            OnPropertyChanged(nameof(CreatedDocuments));
        }
        public void RemoveDocuments(BookkeeperDocuments documents)
        {
            CreatedDocuments.Remove(documents);

            OnPropertyChanged(nameof(CreatedDocuments));
        }
        public BookkeeperShift EndShift(int emailsSent)
        {
            this.Kraj = DateTime.Now.ToString("HH:mm:ss");
            this.EmailsSent = emailsSent;
            return this;
        }
        public BookkeeperShift()
        {
            /*CreatedDocuments = new ObservableCollection<BookkeeperDocuments>();
            EmailsSent = 0;
            Datum = DateTime.Now.ToString("dd.MM.yyyy");
            Pocetak = DateTime.Now.ToString("HH:mm:ss");
            Kraj = string.Empty;*/
        }
    }
}
