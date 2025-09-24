using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.UI;
using BeyondApp_windows.Utils;
using Google.Cloud.Firestore;
using Microsoft.Win32;
using System;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;

namespace BeyondApp_windows
{
    internal class ManagerViewModel : INotifyPropertyChanged
    {
        public event PropertyChangedEventHandler PropertyChanged;

        private readonly IShiftsService _shiftsService;
        private readonly IFileDialogService _fileDialogService;
        private readonly IMessageService _messageService;
        private readonly IReportService _reportService;
        private readonly IWorkerService _workerService;
        private readonly IDoneTaskService _doneTaskService;
        private readonly IProductsService _productsService;
        private readonly IOpenFileService _openFileService;

        public ObservableCollection<Report> Reports { get; set; } = new ObservableCollection<Report>();
        public ObservableCollection<Worker> Workers { get; set; } = new ObservableCollection<Worker>();
        public ObservableCollection<Product> Products { get; set; } = new ObservableCollection<Product>();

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

        public ManagerViewModel(IShiftsService shiftsService,IReportService reportService,
            IWorkerService workerService,
            IFileDialogService fileDialogService, IMessageService messageService, IDoneTaskService doneTaskService, IProductsService productsService, IOpenFileService openFileService)
        {
            _shiftsService = shiftsService;
            _fileDialogService = fileDialogService;
            _messageService = messageService;
            _reportService = reportService;
            _workerService = workerService;
            _doneTaskService = doneTaskService;
            _productsService = productsService;
            _openFileService = openFileService;
            _ = LoadDataAsync();
            GenerateProductAmountsTableCommand = new RelayCommand(()=> { _ = _messageService.ShowErrors(GenerateProductAmountsTable); }, () => SelectedReport != null);

            GenerateWorkHoursTableCommand = new RelayCommand(()=> { _ = _messageService.ShowErrors(GenerateWorkHoursTable); }, () => SelectedReport != null);

            GenerateDailyProcessesTableCommand = new RelayCommand(()=> { _ = _messageService.ShowErrors(GenerateDailyProcessesTable); }, () => SelectedReport != null);
        }

        private async Task LoadDataAsync()
        {
            await _reportService.LoadAllReportsAsync(Reports);
        }

        private async Task GenerateProductAmountsTable()
        {
            await CursorHelper.RunWithWaitCursor(async () =>
            {
                if (SelectedReport == null)
                {
                    _messageService.ShowMessage("Izaberite mesec");
                    return;
                }

                var fileName = _fileDialogService.ShowSaveFileDialog($"{SelectedReport.Id} - KolicineSirovina.xlsx");

                if (!string.IsNullOrEmpty(fileName))
                {
                    var products =await _productsService.GetAllProductsAndProcessesAsync();
                    var tasks = await _doneTaskService.GetDoneTasksForMonthPerProcess(SelectedReport.Id);
                    int month = 0, year = 0;
                    SelectedReport.GetMonthYear(out month, out year);

                    if (FileWriter.WriteProductAmountsForMonthReportToExcel(month, year, fileName, tasks, products))
                    {
                        _messageService.ShowMessage($"Izveštaj o kolicinama sirovina za {SelectedReport.Id} je sačuvan u {fileName}");
                        _openFileService.OpenFile(fileName);
                    }
                    else
                    {

                        _messageService.ShowMessage($"Zatvorite fajl {fileName} i pokusajte ponovo");
                    }
                }
            });
        }
        private async Task GenerateWorkHoursTable()
        {
            await CursorHelper.RunWithWaitCursor(async () =>
            {
                if (SelectedReport == null)
                {
                    _messageService.ShowMessage("Izaberite mesec");
                    return;
                }
                if (Workers.Count == 0)
                {

                    await _workerService.LoadAllWorkersAsync(Workers);
                }
                var fileName = _fileDialogService.ShowSaveFileDialog($"{SelectedReport.Id} - Radni sati.xlsx");

                if (!string.IsNullOrEmpty(fileName))
                {

                    var shifts = await _shiftsService.GetWorkerShiftsForMonthAsync(SelectedReport.Id);
                    int month = 0, year = 0;
                    SelectedReport.GetMonthYear(out month, out year);
                    if (FileWriter.WriteWorkHoursReportToExcel(month, year, fileName, Workers.ToList(), shifts))
                    {
                        _messageService.ShowMessage($"Izveštaj o radnim satima za {SelectedReport.Id} je sačuvan u {fileName}");
                        _openFileService.OpenFile(fileName);
                    }
                    else
                    {

                        _messageService.ShowMessage($"Zatvorite fajl {fileName} i pokusajte ponovo");
                    }
                }
            });
        }
        private async Task GenerateDailyProcessesTable()
        {
            await CursorHelper.RunWithWaitCursor(async () =>
            {
                if (SelectedReport == null)
                {
                    _messageService.ShowMessage("Izaberite mesec");
                    return;
                }

                var fileName = _fileDialogService.ShowSaveFileDialog($"{SelectedReport.Id} - SviProcesiPoDanima.xlsx");

                if (!string.IsNullOrEmpty(fileName))
                {

                    var doneTasks = await _doneTaskService.GetDoneTasksForMonthPerDay(SelectedReport.Id);
                    var products = await _productsService.GetProductsDictionary();
                    int month = 0, year = 0;
                    SelectedReport.GetMonthYear(out month, out year);
                    if (FileWriter.WriteDailyProcessesReportToExcel(month, year, fileName, doneTasks, products))
                    {
                        _messageService.ShowMessage($"Izveštaj o procesima po danima za {SelectedReport.Id} je sačuvan u {fileName}");
                        _openFileService.OpenFile(fileName);
                    }
                    else
                    {

                        _messageService.ShowMessage($"Zatvorite fajl {fileName} i pokusajte ponovo");
                    }
                }
            });
        }

        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }
}
