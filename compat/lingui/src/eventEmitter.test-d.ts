import { expectTypeOf, it } from 'bun:test';
import { EventEmitter } from './eventEmitter';

type TypedEvents = {
  change: () => void;
  missing: (event: { locale: string; id: string }) => void;
};

it('accepts listeners with typed parameters', () => {
  class Emitter extends EventEmitter<TypedEvents> {}
  const emitter = new Emitter();

  expectTypeOf(emitter.emit).toBeFunction();
  emitter.emit('missing', { locale: 'en', id: 'greeting' });
  // @ts-expect-error the payload of `missing` is required
  emitter.emit('missing');
});
