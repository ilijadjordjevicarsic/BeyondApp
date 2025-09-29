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

            // Current user info
            public string CurrentUserName => _userSessionService.CurrentUser?.Name ?? "Ime korisnika";
            

            

            // Commands
            public ICommand LogoutCommand { get; }
            public ICommand StartShiftCommand { get; }

        public BookkeeperViewModel(IUserSessionService userSessionService, IEventAggregator eventAggregator)
            {
                _userSessionService = userSessionService;
                _eventAggregator = eventAggregator;


                LogoutCommand = new RelayCommand(OnLogout);
                StartShiftCommand = new RelayCommand(OnStartShift);

        }

            private void OnStartShift()
            {

            _eventAggregator.Publish(new StartShiftMessage());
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
