/**
 * ICU MessageFormat converters.
 *
 * | ICU                               | Intlayer                                |
 * | --------------------------------- | --------------------------------------- |
 * | `{name}`                          | `insert('{{name}}')`                    |
 * | `{amount, number, percent}`       | the same, in an `insert()`              |
 * | `{count, plural, =0 {…} other {#}}` | `plural({ '=0': …, other: '{{count}}' })` |
 * | `{n, selectordinal, one {#st} …}` | `enu()` with an ordinal marker          |
 * | `{gender, select, male {…} …}`    | `gender({ male: …, fallback: … })`      |
 * | `{status, select, draft {…} …}`   | `select({ draft: …, fallback: … })`     |
 *
 * The parser and the serializer are two modules, so that a runtime reading
 * ICU messages does not hold the writer.
 */
export { icuToIntlayerFormatter } from './icuParser';
export {
  type IntlayerToICUOptions,
  intlayerToICUFormatter,
} from './icuSerializer';
export type { JsonValue } from './messageNodes';
