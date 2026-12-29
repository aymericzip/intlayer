import { createRuleTester, SOURCE_FILENAME } from '../utils/_ruleTester';
import { noDirectDatabaseImport } from './noDirectDatabaseImport';

const ruleTester = createRuleTester();

ruleTester.run('no-direct-database-import', noDirectDatabaseImport, {
  valid: [
    {
      name: 'call on the `key` of the function',
      filename: SOURCE_FILENAME,
      code: `import { comment } from '@intlayer/db';`,
    },
    {
      name: 'the database client of the application',
      filename: SOURCE_FILENAME,
      code: `import { db } from '../db';`,
    },
    {
      name: 'types are erased',
      filename: SOURCE_FILENAME,
      code: `import type { Comment } from './comments.db'; import { type Post } from './posts.db';`,
    },
    {
      name: 'SQLite file imported with Bun',
      filename: SOURCE_FILENAME,
      code: `import database from './local.db';`,
    },
    {
      name: 'a `.db` file composing another one',
      filename: '/project/src/posts.db.ts',
      code: `import { addComment } from './comments.db';`,
    },
    {
      name: 'the test of a `.db` file',
      filename: '/project/src/comments.db.test.ts',
      code: `import { addComment } from './comments.db';`,
    },
  ],

  invalid: [
    {
      name: 'named import',
      filename: SOURCE_FILENAME,
      code: `import { addComment } from './comments.db';`,
      errors: [
        {
          messageId: 'useDatabaseCall',
          data: { name: 'addComment', source: './comments.db' },
        },
      ],
    },
    {
      name: 'renamed import, with an alias and an extension',
      filename: SOURCE_FILENAME,
      code: `import { addComment as add } from '@/comments.db.ts';`,
      errors: [
        {
          messageId: 'useDatabaseCall',
          data: { name: 'addComment', source: '@/comments.db.ts' },
        },
      ],
    },
    {
      name: 'namespace import',
      filename: SOURCE_FILENAME,
      code: `import * as comments from './comments.db';`,
      errors: [{ messageId: 'useDatabaseCall' }],
    },
  ],
});
