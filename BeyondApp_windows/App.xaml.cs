using BeyondApp_windows.Contracts;
using BeyondApp_windows.Services;
using BeyondApp_windows.UI.Windows;
using BeyondApp_windows.UI;
using Microsoft.Extensions.DependencyInjection;
using System.Configuration;
using System.Data;
using System.Windows;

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

            var mainWindow = ServiceProvider.GetRequiredService<MainWindow>();
            mainWindow.Show();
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

            services.AddTransient<ViewModel>();

            services.AddTransient<ManagerWindow>(provider =>
            {
                var vm = provider.GetRequiredService<ViewModel>();
                var window = new ManagerWindow();
                window.DataContext = vm;
                return window;
            });
            services.AddTransient<MainWindow>(provider =>
            {
                var vm = provider.GetRequiredService<ViewModel>(); 
                var window = new MainWindow();
                window.DataContext = vm;
                return window;
            });
        }
    }

}
