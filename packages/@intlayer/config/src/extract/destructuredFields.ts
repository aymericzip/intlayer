import {
  getChild,
  getChildren,
  getField,
  getIdentifierName,
  type ScriptNode,
} from './scriptAst';

/** Names a module cannot bind. */
const UNBINDABLE_NAMES = new Set<string>(
  'arguments await break case catch class const continue debugger default delete do else enum eval export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof var void while with yield'.split(
    ' '
  )
);

/**
 * Local variable each field is bound to in a destructured content:
 * `{ title, save: saveLabel }` → `title` → `title`, `save` → `saveLabel`.
 */
export const getDestructuredLocalNames = (
  pattern: ScriptNode
): Map<string, string> => {
  const localNames = new Map<string, string>();

  for (const property of getChildren(pattern, 'properties')) {
    if (getField(property, 'computed')) continue;

    const value = getChild(property, 'value');
    const fieldName = getIdentifierName(getChild(property, 'key'));
    const localName = getIdentifierName(
      value?.type === 'AssignmentPattern' ? getChild(value, 'left') : value
    );

    if (fieldName && localName) localNames.set(fieldName, localName);
  }

  return localNames;
};

/**
 * Local variable to bind a new destructured field to: its own name when it
 * can be declared, otherwise `<field>Content` (`delete` → `deleteContent`).
 *
 * @param fieldName - Content field to read.
 * @param isNameFree - Whether a variable of that name can be declared.
 */
export const getDestructuredLocalName = (
  fieldName: string,
  isNameFree: (name: string) => boolean
): string => {
  const isBindable = (name: string): boolean =>
    !UNBINDABLE_NAMES.has(name) && isNameFree(name);

  if (isBindable(fieldName)) return fieldName;

  let name = `${fieldName}Content`;

  for (let index = 2; !isBindable(name); index++) {
    name = `${fieldName}Content${index}`;
  }

  return name;
};

/**
 * Insertion adding fields to a destructured content, as `field → variable`.
 * They go after the last property, so the space or newline before `}` is kept
 * (`{ a }` → `{ a, b }`), but before a rest element.
 */
export const getDestructuringInsertion = (
  pattern: ScriptNode,
  addedNames: ReadonlyMap<string, string>
): { position: number; code: string } => {
  const fields = [...addedNames]
    .map(([field, name]) => (field === name ? field : `${field}: ${name}`))
    .join(', ');
  const lastProperty = getChildren(pattern, 'properties').at(-1);

  if (!lastProperty)
    return { position: (pattern.start ?? 0) + 1, code: ` ${fields}` };

  // `RestElement` is named `SpreadElement` by some ESTree parsers
  return /^(?:Rest|Spread)/.test(lastProperty.type)
    ? { position: lastProperty.start ?? 0, code: `${fields}, ` }
    : { position: lastProperty.end ?? 0, code: `, ${fields}` };
};
