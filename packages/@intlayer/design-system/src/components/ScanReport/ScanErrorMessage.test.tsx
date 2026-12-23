import { describe, expect, it, vi } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ScanErrorMessage } from './ScanErrorMessage';
import type { ScanError } from './useSiteScan';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({ site: 'Site error.', request: 'Unable to scan.' }),
}));

const getText = (error: ScanError): string =>
  renderToStaticMarkup(<ScanErrorMessage error={error} />).replace(
    /<[^>]*>/g,
    ''
  );

describe('ScanErrorMessage', () => {
  it('shows the validation message of an invalid URL', () => {
    expect(getText({ origin: 'url', message: 'Invalid URL' })).toBe(
      'Invalid URL'
    );
  });

  it('explains a site that cannot be audited, without the raw error', () => {
    expect(getText({ origin: 'site', message: 'net::ERR_FAILED' })).toBe(
      'Site error.'
    );
  });

  it('gives the reason of a scan that did not run', () => {
    expect(getText({ origin: 'request', message: 'Too many scans' })).toBe(
      'Unable to scan. Too many scans'
    );
  });
});
