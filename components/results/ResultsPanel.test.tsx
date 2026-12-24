import ResultsPanel from './ResultsPanel';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const scrollIntoView = vi.fn();
const props = {
  results: [],
  uncheckedLists: [],
  loading: false,
  error: null,
  onClear: vi.fn(),
};

describe('ResultsPanel', () => {
  beforeEach(() => {
    scrollIntoView.mockClear();
    // jsdom does not implement it.
    Element.prototype.scrollIntoView = scrollIntoView;
  });

  it('says what it is waiting for', () => {
    const { rerender } = render(<ResultsPanel {...props} />);
    expect(screen.getByRole('status')).toHaveTextContent(/submit/i);

    rerender(<ResultsPanel {...props} loading />);
    expect(screen.getByRole('status')).toHaveTextContent(/checking/i);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('says when a threat list was not checked', () => {
    render(
      <ResultsPanel
        {...props}
        uncheckedLists={['MalExt Sentry']}
        results={[{ id: 'a'.repeat(32), status: 'not_found' }]}
      />,
    );
    expect(screen.getByText(/could not load MalExt Sentry/i)).toBeVisible();
  });

  it('shows an error as an alert', () => {
    render(<ResultsPanel {...props} error="It failed." />);
    expect(screen.getByRole('alert')).toHaveTextContent('It failed.');
  });

  it('brings the results into view and names its actions', () => {
    render(
      <ResultsPanel
        {...props}
        results={[{ id: 'a'.repeat(32), status: 'not_found' }]}
      />,
    );

    expect(scrollIntoView).toHaveBeenCalledOnce();
    for (const name of [/copy/i, /download/i, /block or hunt/i, /clear/i]) {
      expect(screen.getByRole('button', { name })).toBeEnabled();
    }
  });
});
