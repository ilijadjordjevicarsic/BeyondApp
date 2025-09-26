using BeyondApp_windows.Contracts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BeyondApp_windows.Services
{
    public record StartShiftMessage;
    public record EndShiftMessage;
    public class EventAggregator : IEventAggregator
    {
        private readonly Dictionary<Type, List<Delegate>> _subscribers = new();

        public void Subscribe<TMessage>(Action<TMessage> handler)
        {
            if (!_subscribers.ContainsKey(typeof(TMessage)))
                _subscribers[typeof(TMessage)] = new List<Delegate>();

            _subscribers[typeof(TMessage)].Add(handler);
        }

        public void Publish<TMessage>(TMessage message)
        {
            if (_subscribers.TryGetValue(typeof(TMessage), out var handlers))
            {
                foreach (var handler in handlers.OfType<Action<TMessage>>())
                    handler(message);
            }
        }
    }

}
