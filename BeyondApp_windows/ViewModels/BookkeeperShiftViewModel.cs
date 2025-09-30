using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.Services;
using BeyondApp_windows.UI;
using BeyondApp_windows.UI.Dialogs;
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
    class BookkeeperShiftViewModel : INotifyPropertyChanged
    {

        public event PropertyChangedEventHandler PropertyChanged;

        private readonly IEventAggregator _eventAggregator;
        private readonly IUserSessionService _userSessionService;
        private readonly IMessageService _messageService;
        private readonly ILocalStorageService _localStorageService;
        private readonly IFireStoreService _fireStoreService;


        // Document types
        public ObservableCollection<string> DocumentTypes { get; set; }

        private BookkeeperShift _currentShift;
        public BookkeeperShift CurrentShift
        {
            get => _currentShift;
            set
            {
                if (_currentShift != value)
                {
                    _currentShift = value;
                    OnPropertyChanged(nameof(CurrentShift));
                    if (value != null)
                    {
                        _localStorageService.SaveShiftData(value);
                    }
                    else
                    {
                        _localStorageService.ClearShiftData();

                    }
                }
            }
        }

        // New documents being added
        private BookkeeperDocuments _newDocuments;
        public BookkeeperDocuments NewDocuments
        {
            get => _newDocuments;
            set
            {
                if (_newDocuments != value)
                {
                    _newDocuments = value;
                    OnPropertyChanged(nameof(NewDocuments));
                }
            }
        }

        //Commands
        public ICommand DeleteDocumentCommand { get; }
        public ICommand AddDocumentCommand { get; }
        public ICommand EndShiftCommand { get; }

        public BookkeeperShiftViewModel(IFireStoreService fireStoreService, ILocalStorageService localStorageService, IMessageService messageService, IUserSessionService userSessionService, IEventAggregator eventAggregator)
        {
            _messageService = messageService;
            _userSessionService = userSessionService;
            _eventAggregator = eventAggregator;
            _localStorageService = localStorageService;
            _fireStoreService = fireStoreService;

            NewDocuments = new BookkeeperDocuments();

            CurrentShift = _localStorageService.LoadShift();
            if(CurrentShift == null)
            {
                CurrentShift = new BookkeeperShift(
                    radnikIme: _userSessionService.CurrentUser?.Name ?? "Ime korisnika",
                    radnikId: _userSessionService.CurrentUser?.Id ?? string.Empty
                );
            }

            EndShiftCommand = new RelayCommand(OnEndShift);
            AddDocumentCommand = new RelayCommand(OnAddDocument);
            DeleteDocumentCommand = new RelayCommand(param => OnDeleteDocument((BookkeeperDocuments)param));

            DocumentTypes = _localStorageService.LoadDocumentTypes();
        }


        private void OnEndShift()
        {
            var dialog= new NumberInputDialog("Unesite broj poslatih emailova tokom smene:", "Kraj smene")
            { Owner=Application.Current.MainWindow};
            if (dialog.ShowDialog() != true || dialog.Result == null)
            {
                _messageService.ShowMessage("Morate uneti broj poslatih emailova da biste završili smenu.");
                return;
            }
            else
            {

                CurrentShift.EndShift(emailsSent: (int)dialog.Result);
                _fireStoreService.SaveBookkeeperShiftAsync(CurrentShift);
                var duration = CurrentShift.WorkHours();
                MessageBox.Show($"Shift ended. Duration: {duration:F2} hours.");

                _localStorageService.ClearShiftData();
                _eventAggregator.Publish(new EndShiftMessage());
            }
        }

        private void OnAddDocument()
        {
            if (string.IsNullOrWhiteSpace(NewDocuments.DocumentType))
            {
                _messageService.ShowMessage("Izaberite tip dokumenata");
                return;
            }
            if (NewDocuments.NumberOfDocuments == null || NewDocuments.NumberOfDocuments <= 0)
            {
                _messageService.ShowMessage("Unesite validan broj dokumenata");
                return;
            }
            if (string.IsNullOrWhiteSpace(NewDocuments.DocumentNames))
            {
                _messageService.ShowMessage("Unesite nazive dokumenata");
                return;
            }

            NewDocuments.CreatedAt = DateTime.Now.ToString("HH:mm:ss"); ;
            CurrentShift.AddDocuments(NewDocuments);
            NewDocuments = new BookkeeperDocuments();
            _localStorageService.SaveShiftData(CurrentShift);
        }
        private void OnDeleteDocument(BookkeeperDocuments doc)
        {
            if (doc != null)
            {
                CurrentShift.RemoveDocuments(doc);
                _localStorageService.SaveShiftData(CurrentShift);
            }
        }
        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }
}
