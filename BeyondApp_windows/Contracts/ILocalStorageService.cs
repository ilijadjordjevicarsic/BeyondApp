using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    interface ILocalStorageService
    {
        void SaveUserData(Worker worker);
        Worker? LoadUser();
        void ClearUserData();
        void SaveShiftData(BookkeeperShift shift);
        BookkeeperShift? LoadShift();
        void ClearShiftData();

        void SaveDocumentTypes(ObservableCollection<string> documentTypes);
        ObservableCollection<string> LoadDocumentTypes();
        bool ShiftDataExists();
    }
}
