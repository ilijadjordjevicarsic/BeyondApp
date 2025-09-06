using BeyondApp_windows.Contracts;
using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    class ProductsService:IProductsService
    {
        IFireStoreService _firestoreService;
        IProcessService _processService;
        public ProductsService(IFireStoreService storeService, IProcessService processService)
        {
            _firestoreService = storeService;
            _processService = processService;
        }

        public async Task<Dictionary<string,Product>> GetProductsDictionary()
        {

            List<Product> products=await _firestoreService.GetProductsAsync();
            var productsLookup = products.ToDictionary(p => p.Id);
            return productsLookup;
        }
        public async Task<List<Product>>GetAllProductsAndProcessesAsync()
        {

            List<Product> products = await _firestoreService.GetProductsAsync();
            var tasks = products.Select(async product =>
            {
                var processes = await _processService.LoadProcessesForProduct(product.Id);
                product.Processes = processes;
            });

            await Task.WhenAll(tasks);
            return products;
        }
    }
}
