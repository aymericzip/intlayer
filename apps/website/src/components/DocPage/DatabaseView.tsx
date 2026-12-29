import type { FC } from 'react';
import { QueryBuilderPanel } from '~/components/DatabaseLandingPage/QueryBuilder';
import { RecordLanguagesPanel } from '~/components/DatabaseLandingPage/RecordLanguages';

const DATABASE_PANELS = {
  query: QueryBuilderPanel,
  languages: RecordLanguagesPanel,
} satisfies Record<string, FC>;

export type DatabaseViewProps = {
  /** `query`: a query and its rows. `languages`: a record Auto Fill translates. */
  view?: string;
};

/**
 * Interactive example of a database table (`<DatabaseView>` markdown tag), on
 * sample posts. An unknown view renders nothing.
 */
export const DatabaseView: FC<DatabaseViewProps> = ({ view }) => {
  if (!view || !Object.hasOwn(DATABASE_PANELS, view)) return null;

  const Panel = DATABASE_PANELS[view as keyof typeof DATABASE_PANELS];

  return (
    // The panels draw their own top border
    <div className="my-4 border-x border-b border-text/15">
      <Panel />
    </div>
  );
};
