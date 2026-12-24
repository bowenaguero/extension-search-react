import ResultsPanel from './ResultsPanel';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const scrollIntoView = vi.fn();
const props = {
  results: [{ id: 'a'.repeat(32), status: 'not_found' as const }],
  uncheckedLists: [],
  loading: false,
  onClear: vi.fn(),
};

describe('ResultsPanel', () => {
  beforeEach(() => {
    scrollIntoView.mockClear();
    // jsdom does not implement it.
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });

  it('cannot be used while a new lookup replaces its results', () => {
    const { rerender } = render(<ResultsPanel {...props} />);
    expect(screen.getByRole('table').closest('[inert]')).toBeNull();

    rerender(<ResultsPanel {...props} loading />);
    expect(screen.getByRole('table').closest('[inert]')).not.toBeNull();
  });

  it('says when a threat list was not checked', () => {
    render(<ResultsPanel {...props} uncheckedLists={['MalExt Sentry']} />);
    expect(screen.getByText(/could not load MalExt Sentry/i)).toBeVisible();
  });

  it('brings the results into view and names its actions', () => {
    render(<ResultsPanel {...props} />);

    expect(scrollIntoView).toHaveBeenCalledOnce();
    for (const name of [/copy/i, /download/i, /block or hunt/i, /clear/i]) {
      expect(screen.getByRole('button', { name })).toBeEnabled();
    }
  });
});
