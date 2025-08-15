namespace BeyondApp_desktop
{
    partial class Form1
    {
        /// <summary>
        ///  Required designer variable.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        ///  Clean up any resources being used.
        /// </summary>
        /// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        /// <summary>
        ///  Required method for Designer support - do not modify
        ///  the contents of this method with the code editor.
        /// </summary>
        private void InitializeComponent()
        {
            reportsListBox = new ListBox();
            selectReportLabel = new Label();
            generateTableBtn = new Button();
            saveExcelFileDialog = new SaveFileDialog();
            SuspendLayout();
            // 
            // reportsListBox
            // 
            reportsListBox.FormattingEnabled = true;
            reportsListBox.Location = new Point(31, 97);
            reportsListBox.Name = "reportsListBox";
            reportsListBox.Size = new Size(150, 84);
            reportsListBox.TabIndex = 0;
            // 
            // selectReportLabel
            // 
            selectReportLabel.AutoSize = true;
            selectReportLabel.Location = new Point(31, 74);
            selectReportLabel.Name = "selectReportLabel";
            selectReportLabel.Size = new Size(116, 20);
            selectReportLabel.TabIndex = 1;
            selectReportLabel.Text = "Izaberite mesec:";
            // 
            // generateTableBtn
            // 
            generateTableBtn.Location = new Point(31, 201);
            generateTableBtn.Name = "generateTableBtn";
            generateTableBtn.Size = new Size(150, 48);
            generateTableBtn.TabIndex = 2;
            generateTableBtn.Text = "Generisi tabelu";
            generateTableBtn.UseVisualStyleBackColor = true;
            generateTableBtn.Click += generateTableBtn_Click;
            // 
            // saveExcelFileDialog
            // 
            saveExcelFileDialog.DefaultExt = "xlsx";
            saveExcelFileDialog.Filter = "Excel Workbook (*.xlsx)|*.xlsx|Excel 97-2003 Workbook (*.xls)|*.xls";
            // 
            // Form1
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            ClientSize = new Size(800, 450);
            Controls.Add(generateTableBtn);
            Controls.Add(selectReportLabel);
            Controls.Add(reportsListBox);
            Name = "Form1";
            Text = "BeyondApp";
            Load += Form1_Load;
            ResumeLayout(false);
            PerformLayout();
        }

        #endregion

        private ListBox reportsListBox;
        private Label selectReportLabel;
        private Button generateTableBtn;
        private SaveFileDialog saveExcelFileDialog;
    }
}
