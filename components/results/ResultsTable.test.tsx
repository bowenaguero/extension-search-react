import ResultsTable from './ResultsTable';
import type { ExtensionResult } from '@/types/extension';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const found: ExtensionResult = {
  id: 'a'.repeat(32),
  status: 'found',
  title: 'Test Extension',
  store: 'Chrome',
  url: `https://chromewebstore.google.com/detail/${'a'.repeat(32)}`,
};

describe('ResultsTable', () => {
  it('links a found extension to its listing', () => {
    render(<ResultsTable results={[found]} />);

    expect(
      screen.getByRole('link', { name: 'Test Extension' }),
    ).toHaveAttribute('href', found.url);
    expect(screen.getByRole('img', { name: 'Chrome' })).toBeInTheDocument();
  });

  it('tells a missing extension from one that could not be checked', () => {
    render(
      <ResultsTable
        results={[
          found,
          { id: 'b'.repeat(32), status: 'not_found' },
          { id: 'c'.repeat(32), status: 'error' },
        ]}
      />,
    );

    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('Not Found')).toBeInTheDocument();
    expect(screen.getByText('Could not check')).toBeInTheDocument();
  });
});
