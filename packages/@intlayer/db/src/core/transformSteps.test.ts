import { describe, expect, it } from 'bun:test';
import { invertTransformSteps, transform } from './transformSteps';

describe('invertTransformSteps', () => {
  it('inverts invertible steps in reverse order', () => {
    expect(
      invertTransformSteps([
        transform.rename('name', 'title'),
        transform.wrap('title', {
          into: 'text',
          defaults: { emphasis: false },
        }),
        transform.cast('price', 'string', { from: 'number' }),
        transform.toTranslatable('title'),
        transform.mapEnum('status', {
          draft: 'unpublished',
          live: 'published',
        }),
      ])
    ).toEqual([
      {
        type: 'mapEnum',
        field: 'status',
        mapping: { unpublished: 'draft', published: 'live' },
      },
      { type: 'fromTranslatable', field: 'title' },
      { type: 'cast', field: 'price', to: 'number' },
      { type: 'unwrap', field: 'title', from: 'text' },
      { type: 'rename', from: 'title', to: 'name' },
    ]);
  });

  it.each([
    ['unwrap', transform.unwrap('title', { from: 'text' })],
    ['toArray', transform.toArray('tags')],
    ['cast to number', transform.cast('price', 'number')],
    ['cast without original type', transform.cast('price', 'string')],
    ['fromTranslatable', transform.fromTranslatable('title')],
    ['drop', transform.drop('legacy')],
    [
      'a non-bijective mapEnum',
      transform.mapEnum('status', { a: 'x', b: 'x' }),
    ],
  ])('returns null when a step loses information: %s', (_label, step) => {
    expect(invertTransformSteps([transform.rename('a', 'b'), step])).toBeNull();
  });
});
