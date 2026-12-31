// @vitest-environment jsdom
import { expect, it } from 'bun:test';
import { render } from '@testing-library/react';
import { IntlayerProvider } from 'react-intlayer';
import { DeviceBreakdowns } from './DeviceBreakdowns';

it('translates the device types and keeps the names', () => {
  const { container } = render(
    <IntlayerProvider locale="fr">
      <DeviceBreakdowns
        devices={[
          {
            name: 'deviceType',
            rows: [{ key: 'desktop', users: 3, views: 0 }],
          },
          { name: 'browser', rows: [{ key: 'Safari', users: 2, views: 0 }] },
          {
            name: 'screenSize',
            rows: [{ key: '1440x900', users: 1, views: 0 }],
          },
        ]}
      />
    </IntlayerProvider>
  );

  expect(container.textContent).toContain('Ordinateur');
  expect(container.textContent).toContain('Safari');
  expect(container.textContent).toContain('1440 × 900');
  // The unit follows the count
  expect(container.textContent).toMatch(/3 utilisateurs/);
  expect(container.textContent).toMatch(/1 utilisateur(?!s)/);
  // Without `analytics.deviceSignature`, a trait has no column
  expect(container.querySelectorAll('h4')).toHaveLength(3);
});
