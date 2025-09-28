using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Models
{
    public class BookkeeperDocuments
    {
        public string DocumentType { get; set; }
        public int? NumberOfDocuments { get; set; }
        public string DocumentNames { get; set; }
        public DateTime CreatedAt { get; set; }
        public BookkeeperDocuments()
        {
            DocumentType = "Faktura";
            NumberOfDocuments = 0;
            DocumentNames = string.Empty;
        }
    }
}
