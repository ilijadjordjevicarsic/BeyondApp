using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.Utils;
using System;
using System.Collections.Generic;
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
        private IUserSessionService _userSessionService;
        Worker? _currentUser;
        public string CurrentUserName => _currentUser?.Name ?? "Ime korisnika";


        public ICommand LogoutCommand { get; }
        public BookkeeperViewModel(IUserSessionService userSessionService)
        {
            _userSessionService = userSessionService;
            _currentUser = _userSessionService.CurrentUser;
            LogoutCommand = new RelayCommand(()=> OnLogout());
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
