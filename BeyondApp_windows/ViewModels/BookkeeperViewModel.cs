using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.Services;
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
        private readonly IEventAggregator _eventAggregator;
        private IUserSessionService _userSessionService;
        public string CurrentUserName => _userSessionService.CurrentUser?.Name ?? "Ime korisnika";
        private DateTime _shiftStart;


        public ICommand LogoutCommand { get; }
        public ICommand EndShiftCommand { get; }
        public ICommand StartShiftCommand { get; }

        public BookkeeperViewModel(IUserSessionService userSessionService,IEventAggregator eventAggregator)
        {
            _eventAggregator = eventAggregator;
            _userSessionService = userSessionService;

            LogoutCommand = new RelayCommand(()=> OnLogout());
            EndShiftCommand = new RelayCommand(() => OnEndShift());
            StartShiftCommand = new RelayCommand(() => OnStartShift());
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
            _eventAggregator.Publish(new StartShiftMessage());
            _shiftStart = DateTime.Now;
        }
        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }

}
