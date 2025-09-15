using BeyondApp_windows.Models;
using ClosedXML.Excel;
using DocumentFormat.OpenXml.Bibliography;
using DocumentFormat.OpenXml.ExtendedProperties;
using DocumentFormat.OpenXml.Spreadsheet;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Utils
{
    internal static class FileWriter
    {
        public static bool WriteProductAmountsForMonthReportToExcel(int month,int year,string filePath,Dictionary<string,List<Done_Task>>tasks,List<Product>allProducts)
        {
            if (IsFileLocked(filePath))
            {
                return false;
            }
            try
            {
                int daysInMonth = DateTime.DaysInMonth(year, month);
                var workbook = new XLWorkbook();
                var worksheet = workbook.Worksheets.Add(year.ToString());

                var idRange = worksheet.Range("A1:A2");
                idRange.Merge().Value = "ID";
                idRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");

                var productRange = worksheet.Range("B1:B2");
                productRange.Merge().Value = "Sirovina";
                productRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");

                var procesRange = worksheet.Range("C1:C2");
                procesRange.Merge().Value = "Proces";
                procesRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");



                int column = 4;
                List<IXLAddress> sumAddresses = new List<IXLAddress>();
                List<int> weekendColumns = new List<int>();
                Dictionary<int, int> dayColumns = new Dictionary<int, int>();
                IXLAddress firstCellInWeek = worksheet.Cell(3, column).Address;
                for (int day = 1; day <= daysInMonth; day++)
                {
                    dayColumns[day] = column;
                    var cultureInfo = new CultureInfo("sr-Latn-RS");
                    DayOfWeek dayOfWeek = new DateTime(year, month, day).DayOfWeek;

                    var dayName = cultureInfo.DateTimeFormat.GetDayName(dayOfWeek);
                    var cell = worksheet.Cell(2, column);
                    cell.Value = $"{dayName}{Environment.NewLine}{day}.{month}.";
                    cell.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF7D7D");
                    cell.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);

                    var cellFirstRow= worksheet.Cell(3, column);
                    cellFirstRow.Style.Fill.BackgroundColor = XLColor.FromHtml("FFCDCD");
                    cellFirstRow.Style.Border.LeftBorder= XLBorderStyleValues.Thin;
                    cellFirstRow.Style.Border.RightBorder = XLBorderStyleValues.Thin;

                    if (dayOfWeek == DayOfWeek.Sunday || dayOfWeek == DayOfWeek.Saturday)
                    {
                        weekendColumns.Add(column);
                    }
                    column++;
                    if (dayOfWeek == DayOfWeek.Thursday)
                    {
                        var ukupnoCell = worksheet.Cell(2, column);
                        ukupnoCell.Value = "UKUPNO";
                        ukupnoCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF7D7D");
                        ukupnoCell.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);

                        var sumCell = worksheet.Cell(3, column);
                        sumCell.FormulaA1 = $"SUM({firstCellInWeek}:{worksheet.Cell(3, column - 1).Address})";
                        sumCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF7D7D");

                        sumAddresses.Add(sumCell.Address);
                        column++;

                        firstCellInWeek = worksheet.Cell(3, column).Address;
                    }
                }
                var headerKgCell = worksheet.Range(worksheet.Cell(1, 4).Address, worksheet.Cell(1, column - 1).Address);
                headerKgCell.Merge().Value = "Kolicina u kg";
                headerKgCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF7D7D");
                headerKgCell.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin);


                int row = 3;
                for (int i = 0; i < allProducts.Count; i++)
                {
                    var product = allProducts[i];
                    if (product.Processes.Count > 0)
                    {
                        worksheet.Range(worksheet.Cell(row, 2).Address, worksheet.Cell(row + product.Processes.Count - 1, 2).Address).Merge().Value = product.Ime;
                        for (int j = 0; j < product.Processes.Count; j++)
                        {
                            var process = product.Processes[j];
                            worksheet.Cell(row + j, 1).Value = process.Id ?? "";
                            worksheet.Cell(row + j, 3).Value = process.Ime ?? "";
                            List<Done_Task> processTasks = new List<Done_Task>();
                            if (row + j > 3)
                            {
                                for (int c = 4; c <= worksheet.LastColumnUsed().ColumnNumber(); c++)
                                {
                                    var cellInRow = worksheet.Cell(row+j, c);
                                    cellInRow.Style.Fill.BackgroundColor = worksheet.Cell(row+j-1,c).Style.Fill.BackgroundColor;
                                    cellInRow.Style.Border.LeftBorder = XLBorderStyleValues.Thin;
                                    cellInRow.Style.Border.RightBorder = XLBorderStyleValues.Thin;
                                }
                            }
                            if (!string.IsNullOrWhiteSpace(process.Id) && tasks.TryGetValue(process.Id, out var foundTasks))
                            {
                                processTasks = foundTasks;
                            }
                            foreach (var task in processTasks)
                            {

                                if (!string.IsNullOrWhiteSpace(task.Datum))
                                {
                                    int day = 0;
                                    var parts = task.Datum.Split('.');
                                    if (parts.Length >= 1 && int.TryParse(parts[0], out int parsedDay))
                                    {
                                        day = parsedDay;

                                        var taskCell = worksheet.Cell(row, dayColumns[day]);
                                        double value = taskCell.IsEmpty() ? 0 : taskCell.GetDouble();
                                        taskCell.Value = value + (task.Kolicina * product.KgPoKomadu);
                                    }
                                }
                            }
                        }

                       

                        worksheet.Range(worksheet.Cell(row + product.Processes.Count - 1, 1).Address, worksheet.Cell(row + product.Processes.Count - 1, worksheet.LastColumnUsed().ColumnNumber()).Address)
                        .Style.Border.BottomBorder = XLBorderStyleValues.Thin;

                        row += product.Processes.Count;
                    }

                }
                foreach (var address in sumAddresses)
                {
                    for (int i = 4; i < row; i++)
                    {
                        var targetCell = worksheet.Cell(i, address.ColumnNumber);
                        var originalStyle = targetCell.Style;
                        worksheet.Cell(address.RowNumber, address.ColumnNumber).CopyTo(targetCell);
                        targetCell.Style = originalStyle;
                    }

                }
                int offset = 0;
                foreach (var colNumber in weekendColumns)
                {
                    var usedCells = worksheet.Column(colNumber - offset).CellsUsed(c => c.Address.RowNumber > 2);
                    if (!usedCells.Any())
                    {
                        worksheet.Column(colNumber - offset).Delete();
                        offset++;
                    }
                }
                worksheet.Range(worksheet.Cell(3, 3).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), worksheet.LastColumnUsed().ColumnNumber()).Address)
                    .Style.Border.OutsideBorder = XLBorderStyleValues.Thick;

                worksheet.Columns().AdjustToContents(1, 10, 500);
                worksheet.RangeUsed().Style.NumberFormat.Format = "0.00";
                worksheet.RangeUsed().Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
                worksheet.RangeUsed().Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
                worksheet.RangeUsed().Style.Alignment.WrapText = true;

                var thickHeaderRange = worksheet.Range(worksheet.Cell(1, 3).Address, worksheet.Cell(2, worksheet.LastColumnUsed().ColumnNumber()).Address);
                thickHeaderRange.Style.Border.SetOutsideBorder(XLBorderStyleValues.Thick);


                workbook.SaveAs(filePath);
                return true;
            }
            catch (Exception ex)
            {
                Debug.WriteLine(ex.Message);
                return false;
            }
        }
        public static bool WriteDailyProcessesReportToExcel(int month, int year, string filePath, Dictionary<string, List<Done_Task>> tasks, Dictionary<string, Product>allProducts )
        {
            if (IsFileLocked(filePath))
            {
                return false;
            }
            try
            {
                var workbook = new XLWorkbook();

                int daysInMonth = DateTime.DaysInMonth(year, month);
                for (int day = 1; day <= daysInMonth; day++)
                {
                    if (tasks.TryGetValue($"{day}.{month}.{year}", out var tasksForDay))
                    {


                        var worksheet = workbook.Worksheets.Add($"{day}.{month}");

                        var leftRange = worksheet.Range("A1:C1");
                        leftRange.Style.Border.OutsideBorder= XLBorderStyleValues.Thick;
                        var middleRange = worksheet.Range("D1:F1");
                        middleRange.Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                        var rightRange = worksheet.Range("G1:H1");
                        rightRange.Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                        var idCell = worksheet.Cell(1, 1);
                        idCell.Value = "ID";
                        idCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");

                        var productCell = worksheet.Cell(1, 2);
                        productCell.Value = "Sirovina";
                        productCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");

                        var processCell = worksheet.Cell(1, 3);
                        processCell.Value = "Proces";
                        processCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");

                        var workerCell = worksheet.Cell(1, 4);
                        workerCell.Value = "Radnik";
                        workerCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#9DC3E6");

                        var startCell = worksheet.Cell(1, 5);
                        startCell.Value = "Pocetak";
                        startCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#9DC3E6");

                        var endCell = worksheet.Cell(1, 6);
                        endCell.Value = "Kraj";
                        endCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#9DC3E6");

                        var amountCell = worksheet.Cell(1, 7);
                        amountCell.Value = "Kolicina";
                        amountCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF8B8B");

                        var inKGCell = worksheet.Cell(1, 8);
                        inKGCell.Value = "Kolicina u kg";
                        inKGCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF8B8B");
                        for (int i = 0; i < tasksForDay.Count; i++)
                        {
                            var task = tasksForDay[i];
                            worksheet.Cell(2 + i, 1).Value = task.Proces_id ?? "";

                            worksheet.Cell(2 + i, 2).Value = task.Proizvod_ime ?? "";

                            worksheet.Cell(2 + i, 3).Value = task.Proces_ime ?? "";

                            worksheet.Cell(2 + i, 4).Value = task.Radnik_ime ?? "";

                            worksheet.Cell(2 + i, 5).Value = task.Pocetak ?? "";

                            worksheet.Cell(2 + i, 6).Value = task.Kraj ?? "";

                            worksheet.Cell(2 + i, 7).Value = task.Kolicina;
                            worksheet.Cell(2 + i, 7).Style.Fill.BackgroundColor = XLColor.FromHtml("#FFD5D5");
                            string? productKey = null;

                            if (!string.IsNullOrWhiteSpace(task.Proces_id) && task.Proces_id.Length >= 3)
                            {
                                productKey = task.Proces_id.Substring(0, 3);
                            }

                            if (!string.IsNullOrEmpty(productKey) && allProducts.TryGetValue(productKey, out var product))
                            {
                                worksheet.Cell(2 + i, 8).Value = task.Kolicina * product.KgPoKomadu;
                                worksheet.Cell(2 + i, 8).Style.Fill.BackgroundColor = XLColor.FromHtml("#FFD5D5");
                            }
                            else
                            {
                                worksheet.Cell(2 + i, 8).Value = "N/A";

                                var cell = worksheet.Cell(2 + i, 8);
                                cell.Style.Font.FontColor = XLColor.White;
                                cell.Style.Fill.BackgroundColor = XLColor.Red;

                            }

                            worksheet.Range(worksheet.Cell(2+i, 1).Address, worksheet.Cell(2+i, 8).Address).Style.Border.BottomBorder = XLBorderStyleValues.Thin;
                        }
                        worksheet.Range(worksheet.Cell(2, 7).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), 8).Address).Style.Border.OutsideBorder = XLBorderStyleValues.Thick;

                        worksheet.Range(worksheet.Cell(2 , 3).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), 3).Address).Style.Border.RightBorder = XLBorderStyleValues.Thin;
                        worksheet.Columns().AdjustToContents(1, 10, 500);
                        worksheet.RangeUsed().Style.NumberFormat.Format = "0.00";
                        worksheet.RangeUsed().Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
                        worksheet.RangeUsed().Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
                        worksheet.RangeUsed().Style.Alignment.WrapText = true;
                    }

                }
                workbook.SaveAs(filePath);
                return true;
            }
            catch (Exception ex)
            {
                Debug.WriteLine(ex.Message);
                return false;
            }
        }
        public static bool WriteWorkHoursReportToExcel(int month, int year,string filePath,List<Worker>workers, Dictionary<string, Dictionary<string, List<Shift>>>shifts)
        {
            if (IsFileLocked(filePath)) { 
                return false;
            }
            try
            {
                int daysInMonth = DateTime.DaysInMonth(year, month);
                var workbook = new XLWorkbook();
                var worksheet = workbook.Worksheets.Add(year.ToString());

                worksheet.Range("A1:A2").Merge().Value = "ID";
                worksheet.Range("B1:B2").Merge().Value = "Ime i prezime";

                for (int i = 0; i < daysInMonth; i++)
                {
                    worksheet.Cell(2, i + 3).Value = $"{i + 1}.{month}.";
                }



                var headerRange = worksheet.Range(worksheet.Cell(1, 3).Address, worksheet.Cell(1, 2 + daysInMonth).Address);
                headerRange.Merge().Value = "Broj radnih sati";
                headerRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");



                var idNameRange = worksheet.Range("A1:B2");
                idNameRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#A9D18E");


                var datesRange = worksheet.Range(worksheet.Cell(2, 3).Address, worksheet.Cell(2, 2 + daysInMonth).Address);
                datesRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#1F4E79");
                datesRange.Style.Font.FontColor = XLColor.White;


                var ukupnoRange = worksheet.Range(worksheet.Cell(1, 3 + daysInMonth).Address, worksheet.Cell(2, 3 + daysInMonth).Address);
                ukupnoRange.Merge().Value = "Ukupno";
                ukupnoRange.Style.Fill.BackgroundColor = XLColor.FromHtml("#FF7D7D");

                for (int i = 0; i < workers.Count; i++)
                {
                    worksheet.Cell(3 + i, 1).Value = workers[i].Id ?? "";
                    worksheet.Cell(3 + i, 2).Value = workers[i].Name ?? "";
                    var workerShifts = shifts.TryGetValue(workers[i].Id, out var temp)
                        ? temp
                        : new Dictionary<string, List<Shift>>();
                    for (int j = 0; j < daysInMonth; j++)
                    {
                        double hours = 0;
                        if (workerShifts.TryGetValue($"{j + 1}.{month}.{year}", out var dayShifts))
                        {
                            hours = dayShifts.Sum(s => s.WorkHours());
                        }
                        var hoursCell = worksheet.Cell(3 + i, 3 + j);
                        hoursCell.Value = hours;
                        if(j%2==0)
                        {
                            hoursCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#9DC3E6");
                        }
                        else
                        {

                            hoursCell.Style.Fill.BackgroundColor = XLColor.FromHtml("#BDD7EE");
                        }
                    }
                    worksheet.Range(worksheet.Cell(3 + i, 1).Address, worksheet.Cell(3 + i, worksheet.LastColumnUsed().ColumnNumber()).Address).Style.Border.BottomBorder = XLBorderStyleValues.Thin;
                    worksheet.Range(worksheet.Cell(3 + i, 1).Address, worksheet.Cell(3 + i, worksheet.LastColumnUsed().ColumnNumber()).Address).Style.Border.TopBorder = XLBorderStyleValues.Thin;
                    worksheet.Cell(3 + i, 3 + daysInMonth).FormulaA1 = $"SUM({worksheet.Cell(3 + i, 3).Address}:{worksheet.Cell(3 + i, 2 + daysInMonth).Address})";
                }
                worksheet.Range(worksheet.Cell(3, worksheet.LastColumnUsed().ColumnNumber()).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), worksheet.LastColumnUsed().ColumnNumber()).Address)
                    .Style.Fill.BackgroundColor = XLColor.FromHtml("#FFD5D5");
                worksheet.Range(worksheet.Cell(1, worksheet.LastColumnUsed().ColumnNumber()).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), worksheet.LastColumnUsed().ColumnNumber()).Address)
                    .Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                worksheet.Range(worksheet.Cell(1, 1).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), 1).Address)
                    .Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                worksheet.Range(worksheet.Cell(1, 2).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), 2).Address)
                    .Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                worksheet.Range(worksheet.Cell(1, 3).Address, worksheet.Cell(worksheet.LastRowUsed().RowNumber(), worksheet.LastColumnUsed().ColumnNumber()- 1).Address)
                    .Style.Border.OutsideBorder = XLBorderStyleValues.Thick;
                worksheet.Range(worksheet.Cell(1, 3).Address, worksheet.Cell(2, worksheet.LastColumnUsed().ColumnNumber() - 1).Address)
                    .Style.Border.OutsideBorder = XLBorderStyleValues.Thick;

                worksheet.Columns().AdjustToContents(1, 5, 500);
                worksheet.RangeUsed().Style.NumberFormat.Format = "0.00";
                worksheet.RangeUsed().Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
                worksheet.RangeUsed().Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
                worksheet.RangeUsed().Style.Alignment.WrapText = true;


                workbook.SaveAs(filePath);
                return true;
            }
            catch (Exception ex)
            {
                Debug.WriteLine(ex.Message);
                return false;
            }
        }
        static bool IsFileLocked(string path)
        {
            if (!File.Exists(path))
                return false;
            try
            {
                using (var stream = File.Open(path, FileMode.Open, FileAccess.ReadWrite, FileShare.None))
                {
                    return false;
                }
            }
            catch (IOException)
            {
                return true;
            }
        }
    }
}
