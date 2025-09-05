using BeyondApp_windows.Contracts;
using BeyondApp_windows.Services;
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
            // Register Firestore service and ViewModel
            services.AddSingleton<IFireStoreService, FireStoreService>();

            // Register ViewModel with DI (injects IFireStoreService automatically)
            services.AddTransient<ViewModel>();

            // Register MainWindow and inject ViewModel automatically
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
