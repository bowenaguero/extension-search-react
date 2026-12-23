import ExtensionList from './ExtensionList';
import { countLabel } from './ListActions';
import type { ExtensionItem } from '@/hooks/useExtensionList';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const items: ExtensionItem[] = [
  {
    id: 'a'.repeat(32),
    status: 'found',
    title: 'Test Extension',
    store: 'Chrome',
    url: `https://chromewebstore.google.com/detail/${'a'.repeat(32)}`,
  },
  { id: 'b'.repeat(32), status: 'not_found' },
  { id: 'c'.repeat(32), status: 'error' },
];

describe('ExtensionList', () => {
  it('links a found extension to its listing', () => {
    render(<ExtensionList items={items} />);

    expect(
      screen.getByRole('link', { name: 'Test Extension' }),
    ).toHaveAttribute(
      'href',
      `https://chromewebstore.google.com/detail/${items[0].id}`,
    );
    expect(screen.getByRole('img', { name: 'Chrome' })).toBeInTheDocument();
  });

  it('tells an unlisted extension from one that could not be checked', () => {
    render(<ExtensionList items={items} />);

    expect(screen.getByText('Not listed')).toBeInTheDocument();
    expect(screen.getByText('Couldn’t check')).toBeInTheDocument();
  });
});

describe('countLabel', () => {
  it('names only the problems there are', () => {
    expect(countLabel(items)).toBe('3 extensions, 1 not listed, 1 not checked');
    expect(countLabel(items.slice(0, 1))).toBe('1 extension');
  });
});
