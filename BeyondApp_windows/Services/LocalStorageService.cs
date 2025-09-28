using BeyondApp_windows.Contracts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.IO;
using BeyondApp_windows.Models;
using System.Text.Json;

namespace BeyondApp_windows.Services
{
    class LocalStorageService : ILocalStorageService
    {
        private const string UserFileName = "user.json";
        private readonly string _userFilePath;

        private const string ShiftFileName = "shift.json";
        private readonly string _shiftFilePath;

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
            var json = JsonSerializer.Serialize(shift);
            File.WriteAllText(_shiftFilePath, json);
        }
        public BookkeeperShift? LoadShift()
        {
            if (!File.Exists(_shiftFilePath)) return null;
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
    }
}
