// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { AccessKeySuggestion } from './AccessKeySuggestion';
import {
  dismissAccessKeySuggestion,
  suggestAccessKey,
} from './accessKeySuggestionStore';

let accessKeys: { id: string }[] = [];

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({
    session: {
      permissions: ['project:write'],
      project: { id: 'project', oAuth2Access: accessKeys },
    },
  }),
}));
vi.mock('@intlayer/design-system/confirm-modal', () => ({
  ConfirmModal: ({
    isOpen,
    onConfirm,
    onClose,
  }: {
    isOpen: boolean;
    onConfirm: () => void;
    onClose: () => void;
  }) =>
    isOpen && (
      <>
        <button type="button" onClick={onConfirm}>
          Confirm
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </>
    ),
}));
vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen && children,
}));
vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({ createAccessKey: { text: { value: 'Create' } } }),
}));
vi.mock('./AccessKeyCreationForm', () => ({
  AccessKeyCreationForm: ({
    onAccessKeyCreated,
  }: {
    onAccessKeyCreated: (response: { data: object }) => void;
  }) => (
    <button type="button" onClick={() => onAccessKeyCreated({ data: {} })}>
      Submit
    </button>
  ),
}));

beforeEach(() => {
  accessKeys = [];
  dismissAccessKeySuggestion();
  window.location.hash = '';
});

const renderSuggestion = () => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    flushSync(() => root.unmount());
    container.remove();
  });
  flushSync(() => root.render(<AccessKeySuggestion />));
};

const click = (label: string) =>
  flushSync(() => {
    fireEvent.click(screen.getByText(label));
  });

it('opens once the repository is connected, then shows the created key', () => {
  renderSuggestion();
  expect(screen.queryByText('Confirm')).toBeNull();

  flushSync(() => suggestAccessKey('project'));
  click('Confirm');
  expect(screen.queryByText('Confirm')).toBeNull();

  click('Submit');
  expect(screen.queryByText('Submit')).toBeNull();
  expect(screen.queryByText('Confirm')).toBeNull();
  expect(window.location.hash).toBe('#access-keys');
});

it('does not come back once dismissed', () => {
  suggestAccessKey('project');
  renderSuggestion();
  click('Cancel');

  expect(screen.queryByText('Confirm')).toBeNull();
});

it('stays closed for another project, or when a key exists', () => {
  suggestAccessKey('other');
  renderSuggestion();
  expect(screen.queryByText('Confirm')).toBeNull();

  accessKeys = [{ id: 'key' }];
  flushSync(() => suggestAccessKey('project'));
  expect(screen.queryByText('Confirm')).toBeNull();
});
