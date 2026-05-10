/**
 * Phase 1 Exercises — Classes & OOP
 * Run: node exercises/05-classes/exercise-01.js
 */

// EXERCISE 1: Build a ServiceRegistry class
// Requirements:
// - Register services with name + URL
// - Deregister services
// - Find service by name
// - List all healthy services
// - Mark service as healthy/unhealthy
// - Private: the internal services map (#services)

class ServiceRegistry {
  #services = new Map();

  // TODO: implement register(name, url)
  // TODO: implement deregister(name)
  // TODO: implement findByName(name) — returns service or undefined
  // TODO: implement markHealth(name, isHealthy)
  // TODO: implement getHealthy() — returns array of healthy services
  // TODO: implement get size() — returns count of registered services
}

// Test your implementation:
const registry = new ServiceRegistry();
registry.register('api', 'http://api:8080');
registry.register('worker', 'http://worker:9000');
registry.register('cache', 'http://cache:6379');

registry.markHealth('api', true);
registry.markHealth('worker', false);
registry.markHealth('cache', true);

console.log('Size:', registry.size); // 3
console.log('Healthy:', registry.getHealthy()); // api, cache
console.log('Find api:', registry.findByName('api'));

registry.deregister('cache');
console.log('After deregister:', registry.size); // 2

// EXERCISE 2: Build a typed EventEmitter class
// Requirements:
// - on(event, listener) — register a listener
// - off(event, listener) — remove a listener
// - emit(event, ...args) — call all listeners for the event
// - once(event, listener) — listener fires only once, then removed

class EventEmitter {
  // TODO: implement
}

// Test:
const emitter = new EventEmitter();
const handler = (data) => console.log('Event received:', data);
emitter.on('deploy', handler);
emitter.emit('deploy', { service: 'api', version: '2.0' }); // fires
emitter.emit('deploy', { service: 'worker', version: '1.5' }); // fires
emitter.off('deploy', handler);
emitter.emit('deploy', { service: 'cron' }); // does NOT fire

let onceCount = 0;
emitter.once('build', () => {
  onceCount++;
});
emitter.emit('build'); // fires, onceCount = 1
emitter.emit('build'); // does NOT fire, onceCount still 1
console.log('Once count:', onceCount); // 1
