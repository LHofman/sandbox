import { AsyncSubject, BehaviorSubject, from, ReplaySubject, Subject } from 'rxjs';

describe('RxJS - Subject', () => {
  it('should handle multiple observers', () => {
    const logs: string[] = [];

    const subject = new Subject<string>();

    subject.subscribe({
      next: (value) => logs.push(`Observer 1: ${value}`),
    });
    subject.subscribe({
      next: (value) => logs.push(`Observer 2: ${value}`),
    });

    subject.next('Hello');
    subject.next('World');

    expect(logs).toEqual([
      'Observer 1: Hello',
      'Observer 2: Hello',
      'Observer 1: World',
      'Observer 2: World',
    ]);
  });

  it('should allow a subject as an observer', () => {
    const logs: string[] = [];

    const subject = new Subject<string>();

    subject.subscribe({
      next: (value) => logs.push(`Observer 1: ${value}`),
    });
    subject.subscribe({
      next: (value) => logs.push(`Observer 2: ${value}`),
    });

    const observable = from(['Hello', 'World']);
    observable.subscribe(subject);

    expect(logs).toEqual([
      'Observer 1: Hello',
      'Observer 2: Hello',
      'Observer 1: World',
      'Observer 2: World',
    ]);
  });

  describe('BehaviorSubject', () => {
    it('should emit the last value to new subscribers', () => {
      const logs: string[] = [];

      const behaviorSubject = new BehaviorSubject<string>('Initial');

      behaviorSubject.subscribe({
        next: (value) => logs.push(`Observer 1: ${value}`),
      });

      behaviorSubject.next('Hello');
      behaviorSubject.next('World');

      behaviorSubject.subscribe({
        next: (value) => logs.push(`Observer 2: ${value}`),
      });

      behaviorSubject.next('Final');

      expect(logs).toEqual([
        'Observer 1: Initial',
        'Observer 1: Hello',
        'Observer 1: World',
        'Observer 2: World',
        'Observer 1: Final',
        'Observer 2: Final',
      ]);
    });
  });

  describe('ReplaySubject', () => {
    it('should replay the last n values to new subscribers', () => {
      const logs: string[] = [];

      const replaySubject = new ReplaySubject<string>(3);

      replaySubject.subscribe({
        next: (value) => logs.push(`Observer 1: ${value}`),
      });

      replaySubject.next('Hello');
      replaySubject.next('World');
      replaySubject.next('RxJS');
      replaySubject.next('Replay');

      replaySubject.subscribe({
        next: (value) => logs.push(`Observer 2: ${value}`),
      });

      replaySubject.next('Final');

      expect(logs).toEqual([
        'Observer 1: Hello',
        'Observer 1: World',
        'Observer 1: RxJS',
        'Observer 1: Replay',
        'Observer 2: World',
        'Observer 2: RxJS',
        'Observer 2: Replay',
        'Observer 1: Final',
        'Observer 2: Final',
      ]);
    });
  });

  describe('AsyncSubject', () => {
    it('should emit the last value to subscribers upon completion', () => {
      const logs: string[] = [];

      const asyncSubject = new AsyncSubject<string>();

      asyncSubject.subscribe({
        next: (value) => logs.push(`Observer 1: ${value}`),
      });

      asyncSubject.next('Hello');
      asyncSubject.next('World');

      asyncSubject.subscribe({
        next: (value) => logs.push(`Observer 2: ${value}`),
      });

      asyncSubject.next('RxJS');
      asyncSubject.complete();

      expect(logs).toEqual([
        'Observer 1: RxJS',
        'Observer 2: RxJS',
      ]);
    });
  });

  describe('Void Subject', () => {
    it('should handle void values', () => {
      const logs: string[] = [];

      const voidSubject = new Subject<void>();

      voidSubject.subscribe({
        next: () => logs.push('Observer 1: Received event'),
      });

      voidSubject.subscribe({
        next: () => logs.push('Observer 2: Received event'),
      });

      voidSubject.next();

      expect(logs).toEqual([
        'Observer 1: Received event',
        'Observer 2: Received event',
      ]);
    });
  });
});