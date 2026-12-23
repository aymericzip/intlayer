import { expectTypeOf, it } from 'bun:test';
import type { TypedNode } from './dictionary';
import type {
  NodeKey,
  NodeTypeOfKey,
  TypedNodeModel,
  UnescapedFieldKey,
} from './nodeType';
import { formatNodeType, PLURAL, TRANSLATION } from './nodeType';

it('maps the node types to their keys, both ways', () => {
  expectTypeOf<NodeKey<typeof TRANSLATION>>().toEqualTypeOf<'$t'>();
  expectTypeOf<NodeTypeOfKey<'$plural'>>().toEqualTypeOf<'plural'>();
});

it('prefixes the attributes of a node model', () => {
  expectTypeOf<
    TypedNodeModel<typeof PLURAL, { other: string }, { variable?: 'n' }>
  >().toEqualTypeOf<{ $plural: { other: string } } & { $variable?: 'n' }>();
});

it('types the node formatNodeType returns', () => {
  const node = formatNodeType(PLURAL, { other: 'x' }, { variable: 'n' });

  expectTypeOf(node.$plural).toEqualTypeOf<{ other: string }>();
  expectTypeOf(node.$variable).toEqualTypeOf<string>();
});

it('accepts any node as a TypedNode, not a plain object', () => {
  expectTypeOf<{ $t: { en: 'Hi' } }>().toMatchTypeOf<TypedNode>();
  expectTypeOf<{ title: 'Hi' }>().not.toMatchTypeOf<TypedNode>();
});

it('unescapes the `$$` fields', () => {
  expectTypeOf<UnescapedFieldKey<'$$price'>>().toEqualTypeOf<'$price'>();
  expectTypeOf<UnescapedFieldKey<'title'>>().toEqualTypeOf<'title'>();
});
