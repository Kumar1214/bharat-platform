const EventEmitter = require('events');

class EventBus extends EventEmitter { }

const eventBus = new EventBus();

// Core Events List
eventBus.ORDER_CREATED = 'order.created';
eventBus.ORDER_UPDATED = 'order.updated';
eventBus.ORDER_COMPLETED = 'order.completed'; // When payment is successful
eventBus.USER_REGISTERED = 'user.registered';

module.exports = eventBus;
