using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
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

        private readonly IFireStoreService _firestoreService;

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
                    ((RelayCommand)GenerateTableCommand).RaiseCanExecuteChanged();
                }
            }
        }

        public ICommand GenerateTableCommand { get; }

        public ViewModel(IFireStoreService firestoreService)
        {
            _firestoreService = firestoreService;

            _ = LoadDataAsync();
            GenerateTableCommand = new RelayCommand(GenerateTable, () => SelectedReport != null);
        }

        private async Task LoadDataAsync()
        {
            var reports = await _firestoreService.GetReportsAsync();
            Reports.Clear();
            foreach (var report in reports)
                Reports.Add(report);

            var workers = await _firestoreService.GetWorkersAsync();
            Workers.Clear();
            foreach (var worker in workers)
                Workers.Add(worker);
        }

        private void GenerateTable()
        {
            if (SelectedReport == null)
            {
                MessageBox.Show("Izaberite mesec");
                return;
            }

            SaveFileDialog saveDialog = new SaveFileDialog
            {
                DefaultExt = "xlsx",
                Filter = "Excel Workbook (*.xlsx)|*.xlsx|Excel 97-2003 Workbook (*.xls)|*.xls",
                FileName = $"{SelectedReport.Id}.xlsx"
            };

            if (saveDialog.ShowDialog() == true)
            {
                FileWriter.WriteReportToExcel(SelectedReport, saveDialog.FileName);
                MessageBox.Show($"Izveštaj za {SelectedReport.Id} je sačuvan u {saveDialog.FileName}");
            }
        }

        protected void OnPropertyChanged(string name)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
        }
    }
}
