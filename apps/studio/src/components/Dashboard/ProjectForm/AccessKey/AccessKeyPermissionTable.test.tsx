// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { Form, useForm } from '@intlayer/design-system/form';
import { fireEvent, screen } from '@testing-library/dom';
import type { FC } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { z } from 'zod/mini';
import { AccessKeyPermissionTable } from './AccessKeyPermissionTable';

let isFlagsVisible = false;

vi.mock('#hooks/useSidebarSections', () => ({
  useSidebarSections: () => ({ sections: { flags: isFlagsVisible } }),
}));
vi.mock('./usePermissionLabels', () => ({
  usePermissionLabels: () => ({
    categoryLabels: { content: 'Content', development: 'Development' },
    actionLabels: { read: 'Read', write: 'Write', admin: 'Admin' },
    getResourceLabel: (resource: string) => resource,
    getResourceInformation: (resource: string) =>
      resource === 'dictionary' ? 'About dictionaries' : undefined,
  }),
}));

const permissions = ['dictionary:read', 'flag:read', 'flag:write'];

const PermissionForm: FC<{ usedPermissions?: string[] }> = ({
  usedPermissions,
}) => {
  const form = useForm(
    z.object({ grants: z.record(z.string(), z.boolean()) }),
    {
      defaultValues: { grants: { 'dictionary:read': true, 'flag:read': true } },
    }
  );

  return (
    <Form form={form}>
      <AccessKeyPermissionTable
        permissions={permissions}
        usedPermissions={usedPermissions}
      />
    </Form>
  );
};

const renderForm = (usedPermissions?: string[]) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(<PermissionForm usedPermissions={usedPermissions} />)
  );

  return container;
};

const getCheckbox = (name: string) =>
  screen.getByRole<HTMLInputElement>('checkbox', { name });

/** Cells of the summary of the rights given by the hidden categories. */
const getGrantCells = (container: HTMLElement) =>
  [
    ...container.querySelectorAll(
      'button[aria-expanded] ~ table th, button[aria-expanded] ~ table td'
    ),
  ].map((cell) => cell.textContent);

it('keeps the categories hidden from the sidebar behind a button', () => {
  isFlagsVisible = false;
  const container = renderForm();
  const toggle = container.querySelector('button[aria-expanded]')!;

  expect(getCheckbox('dictionary: Read').checked).toBe(true);
  expect(screen.queryByText('Development')).toBeNull();
  // The right it already gives stays visible
  expect(getGrantCells(container)).toEqual(['flag', 'Read', '', '']);

  flushSync(() => fireEvent.click(toggle));
  flushSync(() => fireEvent.click(getCheckbox('flag: Write')));
  expect(getCheckbox('flag: Read').checked).toBe(true);

  flushSync(() => fireEvent.click(toggle));
  expect(getGrantCells(container)).toEqual(['flag', 'Read', 'Write', '']);
});

it('shows every category enabled in the sidebar', () => {
  isFlagsVisible = true;
  const container = renderForm();

  screen.getByText('Development');
  expect(container.querySelector('button[aria-expanded]')).toBeNull();
});

it('shows a category the project uses, even hidden from the sidebar', () => {
  isFlagsVisible = false;
  const container = renderForm(['flag:read']);

  screen.getByText('Development');
  expect(container.querySelector('button[aria-expanded]')).toBeNull();
});

it('explains only the resources that have an information text', () => {
  isFlagsVisible = true;
  const container = renderForm();

  screen.getByRole('button', { name: 'About dictionaries' });
  expect(container.querySelectorAll('th button')).toHaveLength(1);
});
