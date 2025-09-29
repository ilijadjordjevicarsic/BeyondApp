using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Shapes;

namespace BeyondApp_windows.UI.Dialogs
{
    /// <summary>
    /// Interaction logic for NumberInputDialog.xaml
    /// </summary>
    public partial class NumberInputDialog : Window
    {
        public int? Result { get; private set; }
        public string PromptMessage { get; private set; }
        public string TitleText { get; private set; }

        public NumberInputDialog(string promptMessage, string titleText)
        {
            DataContext = this;
            TitleText = titleText;
            PromptMessage = promptMessage;
            InitializeComponent();
        }

        private void NumberTextBox_PreviewTextInput(object sender, TextCompositionEventArgs e)
        {
            // Only allow digits
            e.Handled = !Regex.IsMatch(e.Text, "^[0-9]+$");
        }

        private void Ok_Click(object sender, RoutedEventArgs e)
        {
            if (int.TryParse(NumberTextBox.Text, out int number))
            {
                Result = number;
                DialogResult = true;
            }
            else
            {
                MessageBox.Show("Please enter a valid number.");
            }
        }
    }
}
