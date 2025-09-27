using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.Services;
using BeyondApp_windows.UI;
using BeyondApp_windows.Utils;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;

namespace BeyondApp_windows.ViewModels
{
    public class Documents
        {
            public string DocumentType { get; set; }
            public int? NumberOfDocuments { get; set; }
            public string DocumentNames { get; set; }
            public DateTime CreatedAt { get; set; }
            public Documents()
            {
                DocumentType = string.Empty;
                NumberOfDocuments = 0;
                DocumentNames = string.Empty;
            }
        }
    class BookkeeperViewModel : INotifyPropertyChanged
    {

        public event PropertyChangedEventHandler PropertyChanged;
        private readonly IEventAggregator _eventAggregator;
        private IUserSessionService _userSessionService;
        private IMessageService _messageService;
        public ObservableCollection<string>DocumentTypes { get; } = new ObservableCollection<string>
        {
            "Faktura",
            "Otpremnica",
            "Povratnica",
            "Kompenzacija",
            "Knjizno odobrenje"
        };
        
        public ObservableCollection<Documents> CreatedDocuments { get; } = new ObservableCollection<Documents>
        {
            new Documents { DocumentType = "Faktura", NumberOfDocuments = 5, DocumentNames = "Faktura1, Faktura2, Faktura3, Faktura4, Faktura5", CreatedAt = DateTime.Now.AddHours(-2) },
            new Documents { DocumentType = "Otpremnica", NumberOfDocuments = 3, DocumentNames = "Otpremnica1, Otpremnica2, Otpremnica3", CreatedAt = DateTime.Now.AddHours(-1) },
            new Documents { DocumentType = "Povratnica", NumberOfDocuments = 2, DocumentNames = "Povratnica1, Povratnica2", CreatedAt = DateTime.Now.AddMinutes(-30) },
            new Documents { DocumentType = "Kompenzacija", NumberOfDocuments = 4, DocumentNames = "Kompenzacija1, Kompenzacija2, Kompenzacija3, Kompenzacija4", CreatedAt = DateTime.Now.AddMinutes(-15) },
            new Documents { DocumentType = "Knjizno odobrenje", NumberOfDocuments = 1, DocumentNames = "KnjiznoOdobrenje1", CreatedAt = DateTime.Now.AddMinutes(-5) }
        };
        public Documents NewDocuments { get; set; }
        public string CurrentUserName => _userSessionService.CurrentUser?.Name ?? "Ime korisnika";
        private DateTime _shiftStart;
        public string ShiftStartTime => _shiftStart.ToString();


        public ICommand LogoutCommand { get; }
        public ICommand EndShiftCommand { get; }
        public ICommand StartShiftCommand { get; }
        public ICommand DeleteDocumentCommand { get; }
        public ICommand AddDocumentCommand { get; }

        public BookkeeperViewModel(IMessageService messageService, IUserSessionService userSessionService,IEventAggregator eventAggregator)
        {
            _eventAggregator = eventAggregator;
            _userSessionService = userSessionService;
            _messageService = messageService;

            NewDocuments = new Documents();

            LogoutCommand = new RelayCommand(()=> OnLogout());
            EndShiftCommand = new RelayCommand(() => OnEndShift());
            StartShiftCommand = new RelayCommand(() => OnStartShift());
            DeleteDocumentCommand = new RelayCommand(param => OnDeleteDocument((Documents)param));
            AddDocumentCommand = new RelayCommand(() => OnAddDocument());

        }
        private void OnAddDocument()
        {
            if (string.IsNullOrWhiteSpace(NewDocuments.DocumentType))
            {
                _messageService.ShowMessage("Izaberite tip dokumenata");
                return;
            }
            if( NewDocuments.NumberOfDocuments == null)
            {
                _messageService.ShowMessage("Unesite broj dokumenata");
                return;
            }
            if(NewDocuments.NumberOfDocuments <= 0)
            {
                _messageService.ShowMessage("Broj dokumenata mora biti veci od nule");
                return;
            }
            if (string.IsNullOrWhiteSpace(NewDocuments.DocumentNames))
            {
                _messageService.ShowMessage("Unesite nazive dokumenata");
                return;
            }
            NewDocuments.CreatedAt = DateTime.Now;
            CreatedDocuments.Add(NewDocuments);
            NewDocuments = new Documents();
        }
        private void OnDeleteDocument(Documents documents)
        {
            if(documents!=null)
            {
                CreatedDocuments.Remove(documents);
            }
        }
        private void OnLogout()
        {
            _userSessionService.ClearUserId();
        }
        private void OnEndShift()
        {
            _eventAggregator.Publish(new EndShiftMessage());
            var shiftEnd = DateTime.Now;
            var shiftDuration = shiftEnd - _shiftStart;
            MessageBox.Show($"Shift ended. Duration: {shiftDuration.TotalHours:F2} hours.");
        }
        private void OnStartShift()
        {
            _shiftStart = DateTime.Now;
            NewDocuments = new Documents();
            _eventAggregator.Publish(new StartShiftMessage());
        }
        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }

}
