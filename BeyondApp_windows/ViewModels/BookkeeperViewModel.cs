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

        class BookkeeperViewModel : INotifyPropertyChanged
        {
            public event PropertyChangedEventHandler PropertyChanged;

            private readonly IEventAggregator _eventAggregator;
            private readonly IUserSessionService _userSessionService;
            private readonly IMessageService _messageService;
            private readonly ILocalStorageService _localStorageService;

        public string CurrentUserName => _userSessionService.CurrentUser?.Name ?? "Ime korisnika";
        // Document types
        public ObservableCollection<string> DocumentTypes { get; } = new ObservableCollection<string>
        {
            "Faktura",
            "Otpremnica",
            "Povratnica",
            "Kompenzacija",
            "Knjizno odobrenje"
        };

            // The shift object
            private BookkeeperShift _currentShift;
            public BookkeeperShift? CurrentShift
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
                            _eventAggregator.Publish(new StartShiftMessage());
                            _localStorageService.SaveShiftData(value);
                        }
                        else
                        {
                            _localStorageService.ClearShiftData();

                             _eventAggregator.Publish(new EndShiftMessage());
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

            // Commands
            public ICommand LogoutCommand { get; }
            public ICommand EndShiftCommand { get; }
            public ICommand StartShiftCommand { get; }
            public ICommand DeleteDocumentCommand { get; }
            public ICommand AddDocumentCommand { get; }

            public BookkeeperViewModel(ILocalStorageService localStorageService, IMessageService messageService, IUserSessionService userSessionService, IEventAggregator eventAggregator)
            {
                _messageService = messageService;
                _userSessionService = userSessionService;
                _eventAggregator = eventAggregator;
                _localStorageService = localStorageService;

            NewDocuments = new BookkeeperDocuments();
                
                CurrentShift =_localStorageService.LoadShift();

                LogoutCommand = new RelayCommand(OnLogout);
                StartShiftCommand = new RelayCommand(OnStartShift);
                EndShiftCommand = new RelayCommand(OnEndShift);
                AddDocumentCommand = new RelayCommand(OnAddDocument);
                DeleteDocumentCommand = new RelayCommand(param => OnDeleteDocument((BookkeeperDocuments)param));
            }

            private void OnStartShift()
            {
                CurrentShift = new BookkeeperShift(
                    radnikIme: _userSessionService.CurrentUser?.Name ?? "Ime korisnika",
                    radnikId: _userSessionService.CurrentUser?.Id ?? string.Empty
                );
                NewDocuments = new BookkeeperDocuments();
                OnPropertyChanged(nameof(CurrentShift));
            }

            private void OnEndShift()
            {
                if (CurrentShift == null) return;

                CurrentShift.EndShift(emailsSent: 0); 
                var duration = CurrentShift.WorkHours();
                MessageBox.Show($"Shift ended. Duration: {duration:F2} hours.");
                CurrentShift = null;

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

                NewDocuments.CreatedAt = DateTime.Now;
                CurrentShift?.AddDocuments(NewDocuments);
                NewDocuments = new BookkeeperDocuments();
                _localStorageService.SaveShiftData(CurrentShift);
        }

            private void OnDeleteDocument(BookkeeperDocuments doc)
            {
                if (doc != null)
                {
                    CurrentShift?.RemoveDocuments(doc);
                    _localStorageService.SaveShiftData(CurrentShift);
            }
            }

            private void OnLogout()
            {
                _userSessionService.ClearUserId();
            }

        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    
    }
    
}
