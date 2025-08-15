using BeyondApp_desktop.Models;
using System.ComponentModel;

namespace BeyondApp_desktop
{
    public partial class Form1 : Form
    {
        BindingList<Report> reportList = new BindingList<Report>();
        public Form1()
        {
            InitializeComponent();
            reportsListBox.DataSource = reportList;
            reportsListBox.DisplayMember = "Id";

            loadReports();

        }
        private async void loadReports()
        {
            FireStoreConnection connection = new FireStoreConnection();
            foreach (var report in await connection.GetReportsAsync())
            {
                reportList.Add(report);
            }
        }

        private void generateTableBtn_Click(object sender, EventArgs e)
        {
            if (saveExcelFileDialog.ShowDialog() == DialogResult.OK)
            {
                string filePath = saveExcelFileDialog.FileName;

                MessageBox.Show(filePath);
            }
        }

        private void Form1_Load(object sender, EventArgs e)
        {

        }
    }
}
