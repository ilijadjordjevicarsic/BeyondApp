using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    class WorkersCacheService:IWorkersCacheService
    {
        private const string WorkersCacheFile = "WorkersCache.json";
        private readonly string _workersCacheFilePath;

        IFireStoreService _fireStoreService;

        private List<Worker>? _memoryCache;
        public WorkersCacheService(IFireStoreService fireStoreService)
        {

            var appDataPath = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
            var appFolderPath = Path.Combine(appDataPath, "BeyondApp");
            if (!Directory.Exists(appFolderPath))
            {
                Directory.CreateDirectory(appFolderPath);
            }
            _fireStoreService = fireStoreService;
            _workersCacheFilePath = Path.Combine(appFolderPath, WorkersCacheFile);
        }
        public async Task<List<Worker>> GetWorkersAsync(string role=null)
        {
            if (_memoryCache != null) return _memoryCache;
            if(File.Exists(_workersCacheFilePath)&&File.GetLastWriteTime(_workersCacheFilePath) > DateTime.Now.AddHours(-19))
            {
                var json = File.ReadAllText(_workersCacheFilePath);
                _memoryCache = JsonSerializer.Deserialize<List<Worker>>(json);
                if (_memoryCache != null) return _memoryCache;
            }
            _memoryCache = await _fireStoreService.GetWorkersAsync(role);
            File.WriteAllText(_workersCacheFilePath, JsonSerializer.Serialize(_memoryCache));
            return _memoryCache;
        }
    }
}
