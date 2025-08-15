using BeyondApp_windows.Models;
using BeyondApp_windows;
using Microsoft.Win32;
using System.Collections.ObjectModel;
using System.Windows;

namespace BeyondApp_windows
{
    public partial class MainWindow : Window
    {
        private ObservableCollection<Report> reportList = new ObservableCollection<Report>();

        public MainWindow()
        {
            InitializeComponent();
            ReportsListBox.ItemsSource = reportList;
            LoadReports();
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
