import { Table2 } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import {
  PUSH_CONFIGURATION_COMMAND,
  SetupSteps,
} from '#components/EmptyState/SetupSteps';

/** Installs the database client and schema library. */
export const INSTALL_DB_COMMAND = 'npm install @intlayer/db zod';

const TABLE_CONFIGURATION_EXAMPLE = `// intlayer.config.ts
import { z } from 'zod';

export default {
  schemas: {
    author: z.object({ name: z.string() }),
  },
  database: {
    tables: { author: {} },
  },
};`;

/** Guides a project through declaring and publishing its first table. */
export const EmptyTables: FC = () => {
  const { emptyTables } = useIntlayer('database-tables-page');

  return (
    <EmptyState Icon={Table2} title={emptyTables.title}>
      <SetupSteps
        steps={[
          { title: emptyTables.install.value, code: INSTALL_DB_COMMAND },
          {
            title: emptyTables.declare.value,
            code: TABLE_CONFIGURATION_EXAMPLE,
            lang: 'typescript',
          },
          { title: emptyTables.push.value, code: PUSH_CONFIGURATION_COMMAND },
        ]}
      />
    </EmptyState>
  );
};
