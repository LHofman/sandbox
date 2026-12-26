import { asyncScheduler, Observable, observeOn } from 'rxjs';

describe('RxJS - Scheduler', () => {
  it('should schedule tasks asynchronously when using asyncSheduler', (done) => {
    const logs: string[] = [];

    const observable = new Observable<string>((observer) => {
      observer.next('Hello');
      observer.next('World');
      observer.complete();
    }).pipe(observeOn(asyncScheduler));

    logs.push('Before subscription');

    observable.subscribe({
      next: (value) => {
        logs.push(`Received: ${value}`);
      },
      complete: () => {
        logs.push('Completed');

        try {
          expect(logs).toEqual([
            'Before subscription',
            'After subscription',
            'Received: Hello',
            'Received: World',
            'Completed',
          ]);
        } catch (err) {
          return done(err);
        }

        done();
      },
    });

    logs.push('After subscription');
  });
});