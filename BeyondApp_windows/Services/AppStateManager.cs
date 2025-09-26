using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.UI.Windows;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;

namespace BeyondApp_windows.Services
{
    class AppStateManager:IAppStateManager
    {
        private readonly IServiceProvider _serviceProvider;
        private Window? _currentWindow;
        private readonly IUserSessionService _userSessionService;

        public AppStateManager(IServiceProvider serviceProvider,IUserSessionService session)
        {
            _serviceProvider = serviceProvider; 
            session.SessionChanged += () => SyncWithSession(session);
            SyncWithSession(session);
        }

        public void ChangeState(AppState newState)
        {
            _currentWindow?.Close();

            _currentWindow = newState switch
            {
                AppState.Manager => _serviceProvider.GetRequiredService<ManagerWindow>(),
                AppState.BookkeeperSelection => _serviceProvider.GetRequiredService<BookkeeperSelectionWindow>(),
                AppState.Bookkeeper => _serviceProvider.GetRequiredService<BookkeperWindow>(),
                _ => throw new NotImplementedException()
            };

            _currentWindow.Show();
        }
        private void SyncWithSession(IUserSessionService session)
        {
            if (session.Role == WorkerType.Manager)
                ChangeState(AppState.Manager);
            else if (string.IsNullOrEmpty(session.UserId))
                ChangeState(AppState.BookkeeperSelection);
            else
                ChangeState(AppState.Bookkeeper);
        }
    }
}
