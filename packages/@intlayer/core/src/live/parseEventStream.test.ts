import { describe, expect, it, vi } from 'bun:test';
import { createEventStreamParser } from './parseEventStream';

describe('createEventStreamParser', () => {
  it('emits each complete event with its id, across chunks', () => {
    const onEvent = vi.fn();
    const parse = createEventStreamParser(onEvent);

    parse('id: a1\ndata: {"fla');
    expect(onEvent).not.toHaveBeenCalled();

    parse('gs":{}}\n\n: ping\n\ndata: line one\ndata: line two\r\n\r\n');

    expect(onEvent.mock.calls).toEqual([
      [{ data: '{"flags":{}}', id: 'a1' }],
      [{ data: 'line one\nline two', id: 'a1' }],
    ]);
  });
});
