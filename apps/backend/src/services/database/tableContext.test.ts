import { describe, expect, it } from 'bun:test';
import { authorTable, tagTable, testLocales } from './databaseTestFixtures';
import { createTableContext } from './tableContext';

describe('createTableContext', () => {
  it('never validates with the schema of another table sharing its hash', () => {
    // The hash comes from the push: two projects can send the same one
    const schemaHash = 'sha256:shared';
    const authorContext = createTableContext(
      { ...authorTable, schemaHash },
      testLocales
    );
    const tagContext = createTableContext(
      { ...tagTable, schemaHash },
      testLocales
    );

    expect(authorContext.validator.safeParse({ name: 'Ada' }).success).toBe(
      true
    );
    expect(tagContext.validator.safeParse({ name: 'Ada' }).success).toBe(false);
    expect(tagContext.validator.safeParse({ label: 'news' }).success).toBe(
      true
    );
  });

  it('compiles a schema once', () => {
    expect(createTableContext(authorTable, testLocales).validator).toBe(
      createTableContext(structuredClone(authorTable), testLocales).validator
    );
  });
});
