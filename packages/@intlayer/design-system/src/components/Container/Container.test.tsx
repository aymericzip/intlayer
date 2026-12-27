import { describe, expect, it } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { PopoverStatic } from '../Popover/static';
import { Container } from './index';

describe('Container', () => {
  it('renders the children directly by default', () => {
    render(<Container data-testid="container">Content</Container>);

    expect(screen.getByTestId('container').innerHTML).toBe('Content');
  });

  it('scrolls the children between the header and the footer', () => {
    render(
      <Container
        data-testid="container"
        isScrollable
        scrollClassName="p-3"
        header={<h4>Title</h4>}
        footer={<button type="button">Create</button>}
      >
        <p>Content</p>
      </Container>
    );
    const container = screen.getByTestId('container');
    const scrollArea = screen.getByText('Content').parentElement;

    expect(scrollArea?.parentElement).toBe(container);
    expect(scrollArea?.className).toContain('overflow-y-auto');
    expect(scrollArea?.className).toContain('p-3');
    expect(screen.getByText('Title').parentElement).toBe(container);
    expect(screen.getByText('Create').parentElement).toBe(container);
  });

  it('keeps the arrow of a scrollable popover out of the scroll area', () => {
    render(
      <PopoverStatic identifier="history">
        <PopoverStatic.Detail
          identifier="history"
          data-testid="panel"
          isScrollable
        >
          <p>Content</p>
        </PopoverStatic.Detail>
      </PopoverStatic>
    );
    const panel = screen.getByTestId('panel');

    expect(panel.querySelector('svg')?.parentElement as Element).toBe(panel);
  });
});
