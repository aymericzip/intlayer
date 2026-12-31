// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'bun:test';
import type { VisitorFilter } from '@intlayer/backend-contract/analytics';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import type { FC } from 'react';
import { IntlayerProvider } from 'react-intlayer';

const toAttribute = (name: string, values: string[]) => ({
  name,
  rows: values.map((key) => ({ key, users: 1, views: 0 })),
});

const project = { id: 'project-1' };
const attributes = [
  toAttribute('age', ['25-34', '35-44']),
  toAttribute('country', ['FR']),
  toAttribute('plan', ['pro']),
];

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { project } }),
  useGetVisitorAttributes: () => ({ data: { data: attributes } }),
  useGetAnalyticsDomains: () => ({ data: { data: [] } }),
}));

const { useVisitorFilter } = await import('./useVisitorFilter');
const { VisitorFilterSections } = await import('./VisitorFilterMenu');

let otherSectionFilter: VisitorFilter | undefined;

const FilteredSection: FC = () => {
  const [visitors, setVisitors] = useVisitorFilter();

  return (
    <VisitorFilterSections filter={visitors} onFilterChange={setVisitors} />
  );
};

/** Another section of the page, which only reads the filter. */
const OtherSection: FC = () => {
  [otherSectionFilter] = useVisitorFilter();

  return null;
};

const renderSections = () =>
  render(
    <IntlayerProvider locale="en">
      <FilteredSection />
      <OtherSection />
    </IntlayerProvider>
  );

beforeEach(() => {
  cleanup();
  localStorage.clear();
  project.id = `project-${crypto.randomUUID()}`;
});

it('applies the filter of a section to the others', () => {
  const { getByLabelText } = renderSections();

  fireEvent.click(getByLabelText('pro'));
  expect(otherSectionFilter).toEqual({
    attributes: [{ name: 'plan', values: ['pro'] }],
  });

  fireEvent.click(getByLabelText('pro'));
  expect(otherSectionFilter).toBeUndefined();
});

it('names the country and shows the age as a range', () => {
  const { getByLabelText, queryByLabelText } = renderSections();

  expect(getByLabelText(/France/)).toBeTruthy();
  expect(getByLabelText('Minimum')).toBeTruthy();
  expect(getByLabelText('Maximum')).toBeTruthy();
  expect(queryByLabelText('25-34')).toBeNull();
});

it('ignores an invalid stored filter', () => {
  act(() =>
    localStorage.setItem(
      `intlayer:analytics:visitors:${project.id}`,
      '{"identity":"unknown"}'
    )
  );
  renderSections();

  expect(otherSectionFilter).toBeUndefined();
});
