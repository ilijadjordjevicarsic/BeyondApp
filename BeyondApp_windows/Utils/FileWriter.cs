using BeyondApp_windows.Models;
using ClosedXML.Excel;
using DocumentFormat.OpenXml.Bibliography;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Utils
{
    internal static class FileWriter
    {
        public static void WriteReportsToExcel(List<Report>reports,string filePath)
        {
            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Sheet1");

                // Header
                worksheet.Cell(1, 1).Value = "ID";


                for (int i = 0; i < reports.Count; i++)
                {
                    worksheet.Cell(2+i, 1).Value = reports[i].Id;
                }
                
                workbook.SaveAs(filePath);
            }
        }
        public static void WriteReportToExcel(Report report, string filePath)
        {
            if (report == null) return;
            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add(report.Id);

                // Header
                worksheet.Cell(1, 1).Value = "ID";

                worksheet.Cell(2, 1).Value = report.Id;
                

                workbook.SaveAs(filePath);
            }
        }
    }
}
