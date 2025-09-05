using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.UI;
using BeyondApp_windows.Utils;
using Microsoft.Win32;
using System;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;

namespace BeyondApp_windows
{
    internal class ViewModel : INotifyPropertyChanged
    {
        public event PropertyChangedEventHandler PropertyChanged;

        private readonly IShiftsService _shiftsService;
        private readonly IFileDialogService _fileDialogService;
        private readonly IMessageService _messageService;
        private readonly IReportService _reportService;
        private readonly IWorkerService _workerService;

        public ObservableCollection<Report> Reports { get; set; } = new ObservableCollection<Report>();
        public ObservableCollection<Worker> Workers { get; set; } = new ObservableCollection<Worker>();

        private Report _selectedReport;
        public Report SelectedReport
        {
            get => _selectedReport;
            set
            {
                if (_selectedReport != value)
                {
                    _selectedReport = value;
                    OnPropertyChanged(nameof(SelectedReport));
                    ((RelayCommand)GenerateProductAmountsTableCommand).RaiseCanExecuteChanged();

                    ((RelayCommand)GenerateWorkHoursTableCommand).RaiseCanExecuteChanged();

                    ((RelayCommand)GenerateDailyProcessesTableCommand).RaiseCanExecuteChanged();
                }
            }
        }

        public ICommand GenerateProductAmountsTableCommand { get; }
        public ICommand GenerateWorkHoursTableCommand { get; }
        public ICommand GenerateDailyProcessesTableCommand { get; }

        public ViewModel(IShiftsService shiftsService,IReportService reportService,
            IWorkerService workerService,
            IFileDialogService fileDialogService,IMessageService messageService)
        {
            _shiftsService = shiftsService;
            _fileDialogService = fileDialogService;
            _messageService = messageService;
            _reportService = reportService;
            _workerService = workerService;
            _ = LoadDataAsync();
            GenerateProductAmountsTableCommand = new RelayCommand(GenerateProductAmountsTable, () => SelectedReport != null);

            GenerateWorkHoursTableCommand = new RelayCommand(GenerateWorkHoursTable, () => SelectedReport != null);

            GenerateDailyProcessesTableCommand = new RelayCommand(GenerateDailyProcessesTable, () => SelectedReport != null);
        }

        private async Task LoadDataAsync()
        {
            await _reportService.LoadAllReportsAsync(Reports);
        }

        private async void GenerateProductAmountsTable()
        {
            //TODO
            if (SelectedReport == null)
            {
                _messageService.ShowMessage("Izaberite mesec");
                return;
            }

            var fileName = _fileDialogService.ShowSaveFileDialog($"{SelectedReport.Id}.xlsx");

            if (!string.IsNullOrEmpty(fileName))
            {
                //FileWriter.WriteReportToExcel(SelectedReport, fileName);
                _messageService.ShowMessage($"Izveštaj za {SelectedReport.Id} je sačuvan u {fileName}");
            }
        }
        private async void GenerateWorkHoursTable()
        {
            //TODO
            if (SelectedReport == null)
            {
                _messageService.ShowMessage("Izaberite mesec");
                return;
            }
            if (Workers.Count == 0)
            {

                await _workerService.LoadAllWorkersAsync(Workers);
            }
            List<Shift> shifts = await _shiftsService.GetShiftsForMonthAsync(SelectedReport.Id);
            var fileName = _fileDialogService.ShowSaveFileDialog($"{SelectedReport.Id}.xlsx");

            if (!string.IsNullOrEmpty(fileName))
            {
                //FileWriter.WriteReportToExcel(SelectedReport, fileName);
                _messageService.ShowMessage($"Izveštaj za {SelectedReport.Id} je sačuvan u {fileName}");
            }
        }
        private async void GenerateDailyProcessesTable()
        {
            //TODO
            if (SelectedReport == null)
            {
                _messageService.ShowMessage("Izaberite mesec");
                return;
            }

            var fileName = _fileDialogService.ShowSaveFileDialog($"{SelectedReport.Id}.xlsx");

            if (!string.IsNullOrEmpty(fileName))
            {
                //FileWriter.WriteReportToExcel(SelectedReport, fileName);
                _messageService.ShowMessage($"Izveštaj za {SelectedReport.Id} je sačuvan u {fileName}");
            }
        }

        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }
}
