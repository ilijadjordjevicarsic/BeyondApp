using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using BeyondApp_windows.UI;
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
        private Window? _currentWindow,oldWindow;
        private IMessageService _messageService;
        private ILocalStorageService _localStorageService;

        public AppStateManager(ILocalStorageService localStorageService,IServiceProvider serviceProvider, IUserSessionService session, IMessageService messageService,
            IEventAggregator eventAggregator)
        {
            _messageService = messageService;
            _serviceProvider = serviceProvider;
            _localStorageService = localStorageService;
            try
            {
                session.SessionChanged += () => SyncWithSession(session);
                SyncWithSession(session);
            }
            catch (Exception ex)
            {
                _messageService.ShowMessage("Error during initialization: " + ex.Message);
                Application.Current.Shutdown();

            }
            eventAggregator.Subscribe<StartShiftMessage>((msg) =>
            {
                ChangeState(AppState.BookkeeperShiftInSession);
            });
            eventAggregator.Subscribe<EndShiftMessage>((msg) =>
            {
                ChangeState(AppState.Bookkeeper);
            });
        }

        public void ChangeState(AppState newState)
        {

            oldWindow = _currentWindow;

            try
            {
                _currentWindow = newState switch
                {
                    AppState.Manager => _serviceProvider.GetRequiredService<ManagerWindow>(),
                    AppState.BookkeeperSelection => _serviceProvider.GetRequiredService<BookkeeperSelectionWindow>(),
                    AppState.Bookkeeper => _serviceProvider.GetRequiredService<BookkeperWindow>(),
                    AppState.BookkeeperShiftInSession => _serviceProvider.GetRequiredService<BookkeeperShiftWindow>(),
                    _ => throw new NotImplementedException()
                };
            }
            catch (Exception ex)
            {
                _messageService.ShowMessage("Error during changing state: " + ex.Message);
                Application.Current.Shutdown();
            }

            _currentWindow.Show();
            oldWindow?.Close();
        }
        private void SyncWithSession(IUserSessionService session)
        {
            if (session.Role == WorkerType.Manager)
                ChangeState(AppState.Manager);
            else if (session.Role == WorkerType.Bookkeeper)
            {
                if (session.CurrentUser == null)
                    ChangeState(AppState.BookkeeperSelection);
                else
                { 
                    if(_localStorageService.ShiftDataExists())
                        ChangeState(AppState.BookkeeperShiftInSession);
                    else
                        ChangeState(AppState.Bookkeeper);
                }
            }
            else if(session.Role== null)
            {
                _messageService.ShowMessage("No user role found. Please set a role in the configuration.");
                Application.Current.Shutdown();
            }
            else
            {
                _messageService.ShowMessage("Error during changing state: Unknown role");
                Application.Current.Shutdown();
            }
        }
    }
}
