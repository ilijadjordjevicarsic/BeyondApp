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
        public ProductsService(IFireStoreService storeService)
        {
            _firestoreService = storeService;
        }

        public async Task<Dictionary<string,Product>> GetProductsDictionary()
        {

            List<Product> products=await _firestoreService.GetProductsAsync();
            var productsLookup = products.ToDictionary(p => p.Id);
            return productsLookup;
        }
    }
}
