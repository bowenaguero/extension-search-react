import ResultCards from './ResultCards';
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

const mixed: ExtensionResult[] = [
  found,
  { id: 'b'.repeat(32), status: 'not_found' },
  { id: 'c'.repeat(32), status: 'error' },
];

describe.each([
  ['ResultsTable', ResultsTable],
  ['ResultCards', ResultCards],
])('%s', (_name, Results) => {
  it('links a found extension to its listing', () => {
    render(<Results results={[found]} />);

    expect(
      screen.getByRole('link', { name: /Test Extension/ }),
    ).toHaveAttribute('href', found.url);
    expect(screen.getByText('Chrome')).toBeInTheDocument();
  });

  it('tells a missing extension from one that could not be checked', () => {
    render(<Results results={mixed} />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText('Not found')).toBeInTheDocument();
    expect(screen.getByText('Not checked')).toBeInTheDocument();
  });
});
