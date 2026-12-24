import type { ProjectDeletionImpact } from '@intlayer/backend-contract/project';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Contents deleted with a project, in the order they are listed. */
const DELETED_CONTENTS = [
  'dictionaryCount',
  'tagCount',
  'assetCount',
  'databaseTableCount',
  'databaseRecordCount',
  'flagCount',
  'experimentCount',
] as const satisfies (keyof ProjectDeletionImpact)[];

type ProjectDeletionImpactListProps = { impact: ProjectDeletionImpact };

/** What a project takes with it: only the contents it has are listed. */
export const ProjectDeletionImpactList: FC<ProjectDeletionImpactListProps> = ({
  impact,
}) => {
  const {
    impactIntro,
    impact: labels,
    sharedDictionaryCount,
  } = useIntlayer('delete-project-modal');
  const deletedContents = DELETED_CONTENTS.filter(
    (content) => impact[content] > 0
  );

  return (
    <>
      {deletedContents.length > 0 && (
        <div className="flex flex-col gap-2 text-sm">
          <p>{impactIntro}</p>
          <ul className="flex list-inside list-disc flex-col gap-1 font-medium">
            {deletedContents.map((content) => (
              <li key={content}>{labels[content](impact[content])}</li>
            ))}
          </ul>
        </div>
      )}
      {impact.sharedDictionaryCount > 0 && (
        <p className="text-sm text-neutral">
          {sharedDictionaryCount(impact.sharedDictionaryCount)}
        </p>
      )}
    </>
  );
};
