// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import type { PropsWithChildren } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { ProjectMemberProfiles } from './MemberProfiles';

const { state, updateProjectMembers } = vi.hoisted(() => ({
  state: { roles: ['project_admin'], memberCount: 2 },
  updateProjectMembers: vi.fn(),
}));

const getMemberIds = (): string[] =>
  Array.from({ length: state.memberCount }, (_, index) => `user-${index}`);

vi.mock('react-intlayer', () => {
  const text = (value: string) => Object.assign([value], { value });
  const role = (name: string) => ({
    name: text(name),
    description: text(`${name} description`),
  });

  return {
    useIntlayer: () => ({
      projectRoles: {
        admin: role('Admin'),
        member: role('Member'),
        reviewer: role('Reviewer'),
      },
      memberColumn: text('Member'),
      roleColumn: text('Role'),
      you: text('You'),
      removeMember: text('Remove member'),
      lastAdmin: text('At least one admin is required.'),
      showAllMembers: text('Show all members'),
    }),
  };
});

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({
    session: {
      roles: state.roles,
      user: { id: 'user-0' },
      organization: { membersIds: getMemberIds() },
      project: { membersIds: getMemberIds(), adminsIds: ['user-0'] },
    },
  }),
  useGetUsers: () => ({
    data: {
      data: getMemberIds().map((id) => ({
        id,
        name: `Name ${id}`,
        email: `${id}@example.org`,
      })),
    },
    isPending: false,
  }),
  useUpdateProjectMembers: () => ({ mutate: updateProjectMembers }),
  useUpdateOrganizationMembers: () => ({ mutate: vi.fn() }),
}));

vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({ isOpen, children }: PropsWithChildren<{ isOpen: boolean }>) =>
    isOpen ? <dialog open>{children}</dialog> : null,
  ModalActions: ({ children }: PropsWithChildren) => <div>{children}</div>,
}));

vi.mock('@intlayer/design-system/long-press-button', () => ({
  LongPressButton: ({
    label,
    onLongPress,
  }: {
    label: string;
    onLongPress: () => void;
  }) => <button type="button" aria-label={label} onClick={onLongPress} />,
}));

let container: HTMLElement;
let root: Root;

const render = () => flushSync(() => root.render(<ProjectMemberProfiles />));

const click = (label: string) =>
  flushSync(() =>
    container
      .querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
      ?.click()
  );

const getDialog = () => container.querySelector('dialog');

beforeEach(() => {
  state.roles = ['project_admin'];
  state.memberCount = 2;
  updateProjectMembers.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
  window.history.replaceState(null, '', '/');
});

it('opens the profile of the clicked member', () => {
  render();
  expect(getDialog()).toBeNull();

  click('Name user-1');

  expect(getDialog()?.textContent).toContain('user-1@example.org');
  expect(getDialog()?.textContent).toContain('Member description');
});

it('lets an admin remove the member from the project', () => {
  render();
  click('Name user-1');
  click('Remove member');

  expect(updateProjectMembers).toHaveBeenCalledWith({
    membersIds: [{ userId: 'user-0', role: 'admin' }],
  });
  expect(getDialog()).toBeNull();
});

it('keeps the last admin', () => {
  render();
  click('Name user-0');

  expect(getDialog()?.textContent).toContain('At least one admin is required.');
  expect(getDialog()?.querySelector('[aria-label="Remove member"]')).toBeNull();
});

it('is read-only for the other members', () => {
  state.roles = ['project_user'];
  render();
  click('Name user-1');

  expect(getDialog()).not.toBeNull();
  expect(getDialog()?.querySelector('button')).toBeNull();
});

it('sums up the members past six avatars', () => {
  state.memberCount = 6;
  render();
  expect(container.textContent).not.toContain('+');

  state.memberCount = 9;
  render();
  expect(container.querySelectorAll('[aria-haspopup="dialog"]')).toHaveLength(
    6
  );
  expect(container.textContent).toContain('+3');

  click('Show all members');
  expect(window.location.hash).toBe('#members');
});
