// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { GitHubAppCard } from './GitHubAppCard';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    title: 'App',
    description: 'Description',
    install: { value: 'Install' },
    use: { value: 'Use' },
    useHint: 'Hint',
  }),
}));
vi.mock('@intlayer/design-system/button', () => ({
  Button: ({ label, onClick }: { label: string; onClick: () => void }) => (
    <button type="button" onClick={onClick}>
      {label}
    </button>
  ),
}));
vi.mock('@intlayer/design-system/container', () => ({
  Container: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('#components/Link/Link', () => ({
  Link: ({ to, label }: { to: string; label: string }) => (
    <a href={to}>{label}</a>
  ),
}));
vi.mock('./providers', () => ({ ProviderLogo: () => null }));

const renderCard = (onUseForProject?: () => void) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(<GitHubAppCard onUseForProject={onUseForProject} />)
  );
};

it('links to the installation page of the app', () => {
  renderCard();

  expect(
    screen.getByRole<HTMLAnchorElement>('link', { name: 'Install' }).href
  ).toBe('https://github.com/apps/intlayer-i18n/installations/new');
  expect(screen.queryByRole('button', { name: 'Use' })).toBeNull();
});

it('lets a connected project use the app', () => {
  const onUseForProject = vi.fn();
  renderCard(onUseForProject);
  fireEvent.click(screen.getByRole('button', { name: 'Use' }));

  expect(onUseForProject).toHaveBeenCalledOnce();
});
