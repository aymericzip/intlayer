import { describe, expect, it } from 'bun:test';
import { render } from '@testing-library/react';
import type { FC } from 'react';
import { z } from 'zod';
import {
  Form,
  FormCheckbox,
  FormInput,
  getFormWebMCPAttributes,
  useForm,
} from './index';

const schema = z.object({ email: z.string(), isWeekly: z.boolean() });

const NewsletterForm: FC<{ autoSubmit?: boolean }> = ({ autoSubmit }) => {
  const form = useForm(schema);

  return (
    <Form
      toolName="subscribeToNewsletter"
      toolDescription="Subscribe an email address"
      toolAutoSubmit={autoSubmit}
      form={form}
    >
      <FormInput
        name="email"
        label="Email"
        toolParamDescription="Address to subscribe"
      />
      <FormCheckbox
        name="isWeekly"
        inputLabel="Weekly digest"
        toolParamDescription="Whether to receive the weekly digest"
      />
    </Form>
  );
};

describe('Form declarative WebMCP attributes', () => {
  it('maps the props onto the lowercase attributes', () => {
    expect(
      getFormWebMCPAttributes({
        toolName: 'searchProducts',
        toolDescription: 'Search',
        toolAutoSubmit: true,
      })
    ).toEqual({
      toolname: 'searchProducts',
      tooldescription: 'Search',
      toolautosubmit: '',
    });
    expect(getFormWebMCPAttributes({})).toEqual({});
  });

  it('renders toolname, tooldescription and toolparamdescription', () => {
    const { container } = render(<NewsletterForm />);
    const form = container.querySelector('form');
    const input = container.querySelector('input[name="email"]');

    expect(form?.getAttribute('toolname')).toBe('subscribeToNewsletter');
    expect(form?.getAttribute('tooldescription')).toBe(
      'Subscribe an email address'
    );
    expect(form?.hasAttribute('toolautosubmit')).toBe(false);
    expect(input?.getAttribute('toolparamdescription')).toBe(
      'Address to subscribe'
    );
  });

  it('names the checkbox, so the browser adds it to the input schema', () => {
    const { container } = render(<NewsletterForm />);
    const checkbox = container.querySelector('input[type="checkbox"]');

    expect(checkbox?.getAttribute('name')).toBe('isWeekly');
    expect(checkbox?.getAttribute('toolparamdescription')).toBe(
      'Whether to receive the weekly digest'
    );
  });

  it('emits toolautosubmit as a boolean attribute', () => {
    const { container } = render(<NewsletterForm autoSubmit />);

    expect(
      container.querySelector('form')?.getAttribute('toolautosubmit')
    ).toBe('');
  });
});
