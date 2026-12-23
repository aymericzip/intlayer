import {
  PopoverPanel,
  PopoverStatic,
  PopoverTrigger,
} from '@intlayer/design-system/popover';
import { Website_Doc_IntlayerVisualEditor } from '@intlayer/design-system/routes';
import { CircleQuestionMark, MonitorOff } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';

const TIPS_IDENTIFIER = 'application-not-running-tips';

/** Values inserted into the configuration tips. */
type TipValues = { editorUrl: ReactNode; applicationUrl: ReactNode };

export type ApplicationNotRunningError =
  | { type: 'fetch'; status: number; statusText: string }
  | { type: 'connect'; message: string };

type ApplicationNotRunningViewProps = {
  applicationUrl: string | undefined;
  editorUrl: string | undefined;
  errors?: ApplicationNotRunningError[];
};

/** Replaces the application frame while the application is unreachable. */
export const ApplicationNotRunningView: FC<ApplicationNotRunningViewProps> = ({
  applicationUrl,
  editorUrl,
  errors = [],
}) => {
  const {
    title,
    description,
    urlLabel,
    urlLinkLabel,
    tipsTitle,
    tips,
    documentationLink,
    connectionError,
    fetchError,
  } = useIntlayer('application-not-running-view');

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <EmptyState Icon={MonitorOff} title={title} description={description}>
        {applicationUrl && (
          <p className="text-sm text-neutral">
            {urlLabel}{' '}
            <Link
              to={applicationUrl}
              label={urlLinkLabel.value}
              color="text"
              dir="ltr"
            >
              {applicationUrl}
            </Link>
          </p>
        )}

        {errors.map((error) => (
          <p
            key={error.type}
            role="alert"
            className="max-w-xl rounded-lg bg-neutral/10 px-3 py-2 font-mono text-xs wrap-anywhere text-neutral"
          >
            {error.type === 'connect'
              ? connectionError({
                  applicationUrl: applicationUrl ?? '',
                  error: error.message,
                })
              : fetchError({
                  status: String(error.status),
                  statusText: error.statusText,
                })}
          </p>
        ))}

        <div className="mt-2 flex items-center gap-2 text-sm">
          <Link
            label={documentationLink.label.value}
            to={`${Website_Doc_IntlayerVisualEditor}#configuration`}
            color="text"
            underlined
          >
            {documentationLink.text}
          </Link>

          <PopoverStatic identifier={TIPS_IDENTIFIER}>
            <PopoverTrigger
              identifier={TIPS_IDENTIFIER}
              aria-label={tipsTitle.value}
              title={tipsTitle.value}
              className="cursor-pointer rounded-full p-1.5 text-neutral transition-colors hover:bg-neutral/10 hover:text-text"
            >
              <CircleQuestionMark className="size-4" aria-hidden />
            </PopoverTrigger>
            <PopoverPanel
              identifier={TIPS_IDENTIFIER}
              xAlign="end"
              transparency="none"
              roundedSize="2xl"
              className="max-h-[80dvh] w-120 max-w-[calc(100vw-2rem)] overflow-y-auto p-5 text-start text-sm"
            >
              <p className="mb-3 font-semibold">{tipsTitle}</p>
              <ul className="list-outside list-disc space-y-2 ps-5 wrap-anywhere text-neutral">
                {tips.map((tip, index) => (
                  // oxlint-disable-next-line react/no-array-index-key -- static list
                  <li key={index}>
                    {typeof tip === 'function'
                      ? // Each tip inserts its own subset of these values
                        (tip as (values: TipValues) => ReactNode)({
                          editorUrl: (
                            <strong>
                              {editorUrl ?? import.meta.env.VITE_STUDIO_URL}
                            </strong>
                          ),
                          applicationUrl: (
                            <strong>
                              {applicationUrl ?? 'http://localhost:3000'}
                            </strong>
                          ),
                        })
                      : tip}
                  </li>
                ))}
              </ul>
            </PopoverPanel>
          </PopoverStatic>
        </div>
      </EmptyState>
    </div>
  );
};
