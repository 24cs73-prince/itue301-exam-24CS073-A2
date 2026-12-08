const { EventEmitter } = require('events');

// One shared instance so routes and listeners use the same bus
class ParcelEvents extends EventEmitter {}

module.exports = new ParcelEvents();
