import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ScanError } from './useSiteScan';

type ScanErrorMessageProps = {
  error: ScanError;
  className?: string;
};

/** Tells why a page could not be scanned. */
export const ScanErrorMessage: FC<ScanErrorMessageProps> = ({
  error: { origin, message },
  className,
}) => {
  const { site, request } = useIntlayer('scan-error');

  return (
    <p
      role="alert"
      className={cn(
        'max-w-2xl text-center text-sm leading-relaxed text-error',
        className
      )}
    >
      {origin === 'url' && message}
      {origin === 'site' && site}
      {origin === 'request' && (
        <>
          {request} {message}
        </>
      )}
    </p>
  );
};
