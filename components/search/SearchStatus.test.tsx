import SearchStatus from './SearchStatus';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const idle = { text: '', idCount: 0, overLimit: false, error: null };

describe('SearchStatus', () => {
  it('says how many IDs to remove when over the limit', () => {
    render(<SearchStatus {...idle} text="ids" idCount={104} overLimit />);
    expect(screen.getByText(/Remove 4 to continue/)).toBeInTheDocument();
  });

  it('shows a failed lookup', () => {
    render(
      <SearchStatus {...idle} text="ids" idCount={1} error="Try again." />,
    );
    expect(screen.getByText('Try again.')).toBeInTheDocument();
  });

  it('explains the ID format when the text has none', () => {
    render(<SearchStatus {...idle} text="hello" />);
    expect(screen.getByText(/32 letters/)).toBeInTheDocument();
  });
});
