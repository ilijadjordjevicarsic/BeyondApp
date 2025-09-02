using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Media.Animation;

namespace BeyondApp_windows.Models
{
    internal class Done_Task
    {
        private TimeOnly startTime,endTime;
        public string Id { get; set; }
        public DateOnly Date { get; set; }
        public TimeOnly Start_time { get { return startTime; } }
        public TimeOnly End_time { get { return endTime; } }
        public string Item_name {  get; set; }
        public string Worker_id {  get; set; }
        public string Task_id {  get; set; }
        public string Worker_name {  get; set; }
        public int Quantity {  get; set; }
        public Done_Task(string id, int day,int month,int year,string start_time,string end_time,
            string item_name,string worker_id,string task_id,string worker_name,int quantity)
        {
            Id = id;
            Date= new DateOnly(year,month,day);
            if (!TimeOnly.TryParse(start_time, out startTime))
            {
                throw new FormatException($"Invalid time format: '{start_time}'");
            }
            if (!TimeOnly.TryParse(end_time, out endTime))
            {
                throw new FormatException($"Invalid time format: '{end_time}'");
            }
            Item_name= item_name;
            Worker_id= worker_id;
            Task_id= task_id;
            Worker_name= worker_name;
            Quantity = quantity;
        }

    }
}
