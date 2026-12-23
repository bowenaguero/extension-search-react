import ResultItem from './ResultItem';
import type { ResultRow } from './result-rows';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const id = 'a'.repeat(32);
const show = (row: ResultRow) => render(<ResultItem row={row} index={0} />);

describe('ResultItem', () => {
  it('links a found extension to its listing', () => {
    const url = `https://chromewebstore.google.com/detail/${id}`;
    show({
      id,
      status: 'found',
      title: 'Test Extension',
      store: 'Chrome',
      url,
    });

    expect(
      screen.getByRole('link', { name: 'Test Extension' }),
    ).toHaveAttribute('href', url);
    expect(
      screen.getByRole('img', { name: 'Chrome store' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['not_found', /Not listed/],
    ['error', /didn’t answer/],
    ['checking', /Checking/],
    ['waiting', /Not looked up yet/],
  ] as const)('explains %s without a link', (status, message) => {
    show({ id, status });

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
