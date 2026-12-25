// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import type { InstanceServices } from '@intlayer/backend-contract/instance';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { PropsWithChildren } from 'react';

let services: InstanceServices | undefined;
const useGetInstanceServices = vi.fn((_options?: { enabled?: boolean }) => ({
  data: services,
}));
const deployment = { isSelfHosted: true };

const text = (value: string) => Object.assign([value], { value });
const getServiceContent = (name: string) => ({
  title: {
    'not-configured': `${name} not configured`,
    unreachable: `${name} unreachable`,
  },
  impact: `${name} impact`,
  fix: `${name} fix`,
});
const content = {
  redis: getServiceContent('Redis'),
  s3: getServiceContent('S3'),
  guide: text('Guide'),
  dismiss: text('Hide'),
};

vi.mock('react-intlayer', () => ({ useIntlayer: () => content }));
vi.mock('@intlayer/design-system/api', () => ({ useGetInstanceServices }));
vi.mock('#components/Link/Link', () => ({
  Link: ({ children }: PropsWithChildren) => <a href="/guide">{children}</a>,
}));
vi.mock('#utils/selfHosted', () => ({
  get IS_SELF_HOSTED() {
    return deployment.isSelfHosted;
  },
}));

const { InstanceStatusBanner } = await import('.');

beforeEach(() => {
  services = undefined;
  deployment.isSelfHosted = true;
});

afterEach(cleanup);

it('explains each service that is not connected', () => {
  services = { redis: 'unreachable', s3: 'not-configured' };
  render(<InstanceStatusBanner />);

  expect(screen.getAllByRole('alert')).toHaveLength(2);
  expect(screen.getByText('Redis unreachable')).toBeDefined();
  expect(screen.getByText('Redis impact')).toBeDefined();
  expect(screen.getByText('S3 not configured')).toBeDefined();
});

it('shows nothing when everything is connected', () => {
  services = { redis: 'connected', s3: 'connected' };
  render(<InstanceStatusBanner />);

  expect(screen.queryByRole('alert')).toBeNull();
});

it('asks nothing on the hosted cloud', () => {
  deployment.isSelfHosted = false;
  render(<InstanceStatusBanner />);

  expect(useGetInstanceServices).toHaveBeenLastCalledWith({ enabled: false });
});

it('hides a message until the service fails another way', () => {
  services = { redis: 'not-configured', s3: 'connected' };
  const { rerender } = render(<InstanceStatusBanner />);

  fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
  expect(screen.queryByRole('alert')).toBeNull();

  services = { redis: 'unreachable', s3: 'connected' };
  rerender(<InstanceStatusBanner />);
  expect(screen.getByText('Redis unreachable')).toBeDefined();
});
