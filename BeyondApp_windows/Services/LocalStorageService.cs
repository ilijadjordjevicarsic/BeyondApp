using BeyondApp_windows.Contracts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.IO;
using BeyondApp_windows.Models;
using System.Text.Json;
using System.Collections.ObjectModel;

namespace BeyondApp_windows.Services
{
    class LocalStorageService : ILocalStorageService
    {
        private const string UserFileName = "user.json";
        private readonly string _userFilePath;

        private const string ShiftFileName = "shift.json";
        private readonly string _shiftFilePath;

        private const string DocumentTypesFileName = "document_types.json";
        private readonly string _documentTypesFilePath;

        public LocalStorageService()
        {
            var appDataPath = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
            var appFolderPath = Path.Combine(appDataPath, "BeyondApp");
            if (!Directory.Exists(appFolderPath))
            {
                Directory.CreateDirectory(appFolderPath);
            }
            _userFilePath = Path.Combine(appFolderPath, UserFileName);
            _shiftFilePath = Path.Combine(appFolderPath, ShiftFileName);
            _documentTypesFilePath = Path.Combine(appFolderPath, DocumentTypesFileName);
        }
        public void SaveUserData(Worker worker)
        {
            var json = JsonSerializer.Serialize(worker);
            File.WriteAllText(_userFilePath, json);
        }
        public Worker? LoadUser()
        {
            if (!File.Exists(_userFilePath)) return null;

            try
            {
                var json = File.ReadAllText(_userFilePath);
                return JsonSerializer.Deserialize<Worker>(json);
            }
            catch
            {
                return null;
            }
        }
        public void ClearUserData()
        {
            if (File.Exists(_userFilePath))
            {
                File.Delete(_userFilePath);
            }
        }
        public void SaveShiftData(BookkeeperShift shift)
        {
            if (shift == null) return;
            var json = JsonSerializer.Serialize(shift);
            File.WriteAllText(_shiftFilePath, json);
        }
        public bool ShiftDataExists()
        {
            return File.Exists(_shiftFilePath);
        }
        public BookkeeperShift? LoadShift()
        {
            if (!ShiftDataExists()) return null;
            try
            {
                var json = File.ReadAllText(_shiftFilePath);
                return JsonSerializer.Deserialize<BookkeeperShift>(json);
            }
            catch
            {
                return null;
            }
        }
        public void ClearShiftData()
        {
            if (File.Exists(_shiftFilePath))
            {
                File.Delete(_shiftFilePath);
            }
        }
        public void SaveDocumentTypes(ObservableCollection<string>documentTypes)
        {
            if(documentTypes==null) return;
            var json = JsonSerializer.Serialize(documentTypes);
            File.WriteAllText(_documentTypesFilePath, json);
        }
        public ObservableCollection<string> LoadDocumentTypes()
        {
            if (!File.Exists(_documentTypesFilePath)) return new ObservableCollection<string>();
            try
            {
                var json = File.ReadAllText(_documentTypesFilePath);
                var types = JsonSerializer.Deserialize<ObservableCollection<string>>(json);
                return types ?? new ObservableCollection<string>();
            }
            catch
            {
                return new ObservableCollection<string>();
            }
        }
    }
}
