using BeyondApp_windows;
using BeyondApp_windows.Models;
using DocumentFormat.OpenXml.Bibliography;
using Google.Protobuf.WellKnownTypes;
using Microsoft.Win32;
using System.Collections.ObjectModel;
using System.Windows;

namespace BeyondApp_windows
{
    public partial class MainWindow : Window
    {
        private ObservableCollection<Report> reportList = new ObservableCollection<Report>();
        private ObservableCollection<Worker> workerList = new ObservableCollection<Worker>();

        public MainWindow()
        {
            InitializeComponent();
            ReportsListBox.ItemsSource = reportList;
            WorkerListBox.ItemsSource = workerList;
            LoadFromDb();
        }
        private void LoadFromDb()
        {

            LoadReports();
            LoadWorkers();
        }
        private async void ChangeDoc(string oldId,string newId)
        {
            FireStoreConnection connection = new FireStoreConnection();
            await connection.RenameDocumentWithSubcollectionsAsync("reports",oldId,newId);

        }
        private async void LoadReports()
        {
            FireStoreConnection connection = new FireStoreConnection();
            var reports = await connection.GetReportsAsync();

            foreach (var report in reports)
            {
                reportList.Add(report);
            }
        }
        private async void LoadWorkers()
        {
            FireStoreConnection connection = new FireStoreConnection();
            var workers = await connection.GetWorkersAsync();

            foreach (var worker in workers)
            {
                workerList.Add(worker);
            }
        }
        private async void TestTasks(Report selectedReport)
        {

            FireStoreConnection connection = new FireStoreConnection();
            List<Done_Task> tasks = await connection.GetTasksDoneForMonthAsync(selectedReport.Id);

            List<Shift> shifts = await connection.GetShiftsForMonthAsync(selectedReport.Id);
        }
        private void GenerateTableBtn_Click(object sender, RoutedEventArgs e)
        {
            Report selectedReport = ReportsListBox.SelectedItem as Report;

            if (selectedReport == null)
            {
                MessageBox.Show("Izaberite mesec");
                return;
            }

            SaveFileDialog saveDialog = new SaveFileDialog
            {
                DefaultExt = "xlsx",
                Filter = "Excel Workbook (*.xlsx)|*.xlsx|Excel 97-2003 Workbook (*.xls)|*.xls",
                FileName = $"{selectedReport.Id}.xlsx"
            };

            if (saveDialog.ShowDialog() == true)
            {
                FileWriter.WriteReportToExcel(selectedReport, saveDialog.FileName);
                MessageBox.Show($"Izveštaj za {selectedReport.Id} je sačuvan u {saveDialog.FileName}");
            }
        }
    }
}
