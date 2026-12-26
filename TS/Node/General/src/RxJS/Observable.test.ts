import { EventEmitter } from 'node:stream';
import { observeEmittedEvents } from './Observable';

describe('RxJS - Observable', () => {
  const eventEmitter = new EventEmitter();
  const observable$ = observeEmittedEvents(eventEmitter);

  it('should react to emitted events', (done) => {
    observable$.subscribe((status) => {
      expect(status).toBe('test');
      done();
    });

    eventEmitter.emit('status', 'test');
  });

  it('should stop reacting after unsubscription', (done) => {
    const subscription = observable$.subscribe((status) => {
      fail('Should not receive events after unsubscription');
    });

    subscription.unsubscribe();
    eventEmitter.emit('status', 'test');

    // Wait a moment to ensure no events are received
    setTimeout(() => {
      done();
    }, 100);
  });
});