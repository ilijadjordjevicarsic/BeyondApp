using BeyondApp_windows.Contracts;
using BeyondApp_windows.Services;
using BeyondApp_windows.UI.Windows;
using BeyondApp_windows.UI;
using Microsoft.Extensions.DependencyInjection;
using System.Configuration;
using System.Data;
using System.Windows;
using BeyondApp_windows.Models;
using BeyondApp_windows.ViewModels;

namespace BeyondApp_windows
{
    /// <summary>
    /// Interaction logic for App.xaml
    /// </summary>
    public partial class App : Application
    {
        public IServiceProvider ServiceProvider { get; private set; }

        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);

            var serviceCollection = new ServiceCollection();
            ConfigureServices(serviceCollection);

            ServiceProvider = serviceCollection.BuildServiceProvider();

            ServiceProvider.GetRequiredService<IAppStateManager>();
        }

        private void ConfigureServices(IServiceCollection services)
        {
            services.AddSingleton<IFireStoreService, FireStoreService>();
            services.AddSingleton<IShiftsService, ShiftsService>();
            services.AddSingleton<IFileDialogService, FileDialogService>();
            services.AddSingleton<IMessageService, MessageService>();
            services.AddSingleton<IReportService, ReportService>();
            services.AddSingleton<IWorkerService, WorkerService>();
            services.AddSingleton<IProductsService, ProductsService>();
            services.AddSingleton<IDoneTaskService,DoneTaskService>();
            services.AddSingleton<IOpenFileService, OpenFileService>();
            services.AddSingleton<IProcessService,ProcessService>();
            services.AddSingleton<IUserSessionService, UserSessionService>();
            services.AddSingleton<IAppStateManager, AppStateManager>();
            services.AddSingleton<ILocalStorageService, LocalStorageService>();
            services.AddSingleton<IEventAggregator, EventAggregator>();
            services.AddSingleton<IWorkersCacheService, WorkersCacheService>();

            services.AddTransient<ManagerViewModel>();
            services.AddTransient<BookkeeperViewModel>();
            services.AddTransient<BookkeeperSelectionViewModel>();
            services.AddTransient<BookkeeperShiftViewModel>();

            services.AddTransient<ManagerWindow>(provider =>
            {
                var vm = provider.GetRequiredService<ManagerViewModel>();
                var window = new ManagerWindow();
                window.DataContext = vm;
                return window;
            });
            services.AddTransient<BookkeeperSelectionWindow>(provider =>
            {
                var vm = provider.GetRequiredService<BookkeeperSelectionViewModel>(); 
                var window = new BookkeeperSelectionWindow();
                window.DataContext = vm;
                return window;
            });
            services.AddTransient<BookkeperWindow>(provider=>
            {
                var vm = provider.GetRequiredService<BookkeeperViewModel>();
                var window = new BookkeperWindow();
                window.DataContext = vm;
                return window;
            });
            services.AddTransient<BookkeeperShiftWindow>(provider =>
            {
                var vm = provider.GetRequiredService<BookkeeperShiftViewModel>();
                var window = new BookkeeperShiftWindow();
                window.DataContext = vm;
                return window;
            });
        }
    }

}
