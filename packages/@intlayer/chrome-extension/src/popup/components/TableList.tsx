import { App_Dashboard_Database_Path } from '@intlayer/design-system/routes';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useStudioData } from '../../features/useStudioData';
import { FeatureRow } from './FeatureRow';
import type { StudioFeatureProps } from './studioFeatureProps';

/** Database tables of the site: their records, and who can read them. */
export const TableList: FunctionComponent<StudioFeatureProps> = ({
  backendUrl,
  studioUrl,
  scope,
  isOpen,
  onOpen,
}) => {
  const { names, tables: content } = useIntlayer('site-features');
  const { state, reload } = useStudioData('getSiteTables', {
    backendUrl,
    scope,
    isEnabled: isOpen,
  });
  const tables = state.step === 'ready' ? state.data : [];

  return (
    <FeatureRow
      label={names.database}
      onTest={isOpen ? reload : onOpen}
      state={state}
      studioUrl={`${studioUrl}${App_Dashboard_Database_Path}`}
    >
      {tables.length === 0 ? (
        <p className="m-0 text-xs text-muted-foreground">{content.empty}</p>
      ) : (
        <ul className="m-0 flex max-h-72 list-none flex-col gap-3 overflow-y-auto p-0 text-xs">
          {tables.map(({ name, recordCount, isPublic }) => (
            <li key={name} className="flex flex-col">
              <bdi dir="ltr" className="truncate font-mono text-text">
                {name}
              </bdi>
              <span className="text-muted-foreground">
                {(isPublic ? content.publicRecords : content.privateRecords)({
                  count: recordCount,
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </FeatureRow>
  );
};
