import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { FieldIssue } from '../utils/validateRecordData';

type FieldIssueMessageProps = {
  id: string;
  issue: FieldIssue | undefined;
};

/** Message of a broken rule, under its field (UI-31). */
export const FieldIssueMessage: FC<FieldIssueMessageProps> = ({
  id,
  issue,
}) => {
  const { issues } = useIntlayer('database-record-form');

  if (!issue) return null;

  const message = (() => {
    switch (issue.code) {
      case 'minLength':
      case 'maxLength':
      case 'minimum':
      case 'maximum':
      case 'minItems':
      case 'maxItems':
        return issues[issue.code]({ limit: String(issue.limit ?? '') });
      case 'server':
        return (
          issues.serverCodes[
            issue.serverCode as keyof typeof issues.serverCodes
          ] ?? issues.server({ code: issue.serverCode ?? '' })
        );
      default:
        return issues[issue.code];
    }
  })();

  return (
    <p id={id} role="alert" className="text-xs text-error">
      {issue.locale && (
        <span className="me-1" dir="ltr">
          [{issue.locale}]
        </span>
      )}
      {message}
    </p>
  );
};
