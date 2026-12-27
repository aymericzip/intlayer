import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

const IconStub = () => <svg data-testid="icon" />;

describe('Button isExpanding', () => {
  test('keeps its accessible name while the label is folded', () => {
    render(
      <Button label="Create a dictionary" Icon={IconStub} isExpanding>
        Create
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Create a dictionary' });

    expect(button.contains(screen.getByTestId('icon'))).toBe(true);
    expect(button.contains(screen.getByText('Create'))).toBe(true);
    expect(button.className).toContain('group/expanding');
    expect(button.className).not.toContain('px-6');
  });

  test('replaces the icon with the loader', () => {
    render(
      <Button label="Fill" Icon={IconStub} isExpanding isLoading>
        Fill
      </Button>
    );

    expect(screen.queryByTestId('icon')).toBeNull();
    expect(screen.getByTestId('loader')).toBeDefined();
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(
      true
    );
  });

  test('is a regular button without a label to reveal', () => {
    render(<Button label="Add" Icon={IconStub} isExpanding />);

    expect(screen.getByRole('button').className).not.toContain(
      'group/expanding'
    );
  });
});
