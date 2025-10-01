using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.Utils;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Diagnostics;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Input;

namespace BeyondApp_windows.ViewModels
{
    internal class BookkeeperSelectionViewModel : INotifyPropertyChanged
    {
        
        public event PropertyChangedEventHandler PropertyChanged;
        private IUserSessionService _userSessionService;
        private IWorkersCacheService _workersCacheService;
        public ObservableCollection<Worker> Workers { get; set; } = new ObservableCollection<Worker>();

        public ICommand SelectWorkerCommand { get; }

        public BookkeeperSelectionViewModel(IWorkersCacheService workersCacheService, IUserSessionService userSessionService)
        {
            _userSessionService = userSessionService;
            _workersCacheService = workersCacheService;



            _=LoadBookkeepers();
            SelectWorkerCommand = new RelayCommand(param=>OnSelectWorker((Worker)param));
        }
        private async Task LoadBookkeepers()
        {
            foreach (var w in await _workersCacheService.GetWorkersAsync("bookkeeper"))
            {
                Workers.Add(w);
            }
            OnPropertyChanged(nameof(Workers));
        }
        private void OnSelectWorker(Worker worker)
        {
            _userSessionService.SetUser(worker);
            Debug.WriteLine($"Selected Worker: {worker.Id} {worker.Name}");
        }
        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }
}
