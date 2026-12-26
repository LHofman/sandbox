import type EventEmitter from 'node:events';
import { Observable } from 'rxjs';

export function observeEmittedEvents(eventEmitter: EventEmitter): Observable<string> {
  return new Observable<string>((subscriber) => {
    const handler = (status: string) => subscriber.next(status);
    eventEmitter.on('status', handler);
    
    return () => {
      eventEmitter.off('status', handler);
    }
  });
}
