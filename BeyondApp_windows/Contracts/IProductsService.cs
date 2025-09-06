using BeyondApp_windows.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Contracts
{
    interface IProductsService
    {
        Task<Dictionary<string, Product>> GetProductsDictionary();
        Task<List<Product>> GetAllProductsAndProcessesAsync();
    }
}
