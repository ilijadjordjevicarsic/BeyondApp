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
        public ObservableCollection<Worker> Workers { get; set; } = new ObservableCollection<Worker>();

        public ICommand SelectWorkerCommand { get; }

        public BookkeeperSelectionViewModel(IUserSessionService userSessionService)
        {
            _userSessionService = userSessionService;

            Workers.Add(new Worker { Id = "1", Name = "Alice Wazowski" });
            Workers.Add(new Worker { Id = "2", Name = "Bob  Wazowski" });
            Workers.Add(new Worker { Id = "3", Name = "Charlie  Wazowski" });
            Workers.Add(new Worker { Id = "4", Name = "Diana  Wazowski" });
            Workers.Add(new Worker { Id = "5", Name = "Ethan" });
            Workers.Add(new Worker { Id = "6", Name = "Fiona" });
            Workers.Add(new Worker { Id = "7", Name = "George" });
            Workers.Add(new Worker { Id = "8", Name = "Hannah" });
            Workers.Add(new Worker { Id = "9", Name = "Ian" });

            SelectWorkerCommand = new RelayCommand(param=>OnSelectWorker((Worker)param));
        }
        private void OnSelectWorker(Worker worker)
        {
            _userSessionService.SetUserId(worker.Id);
            Debug.WriteLine($"Selected Worker: {worker.Id} {worker.Name}");
        }
        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }
}
