import { Table2 } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { CommandEmptyState } from '#components/CommandEmptyState/CommandEmptyState';

/** Installs the package that declares database tables. */
export const INSTALL_DB_COMMAND = 'npm install @intlayer/db';

/** Command creating the tables declared in `intlayer.config.ts`. */
export const PUSH_COMMAND = 'npx intlayer config push';

/** Empty state of the tables list: how to declare and push a table (UI-12). */
export const EmptyTables: FC = () => {
  const { emptyTables } = useIntlayer('database-tables-page');

  return (
    <CommandEmptyState
      Icon={Table2}
      title={emptyTables.title}
      description={emptyTables.description}
      // One block: the commands run one after the other
      commands={[`${INSTALL_DB_COMMAND}\n${PUSH_COMMAND}`]}
    />
  );
};
