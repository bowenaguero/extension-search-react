import ResultsTable from './ResultsTable';
import type { ExtensionResult, ReportEntry } from '@/types/extension';
import { fireEvent, render, screen } from '@testing-library/react';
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

  it('shows the worst report, and the rest when opened', () => {
    const flagged: ReportEntry = {
      id: 'd'.repeat(32),
      status: 'not_found',
      knownAs: 'Bad Extension',
      flags: [
        { source: 'List A', level: 'malicious', reason: 'Spyware' },
        { source: 'List B', level: 'caution', reason: 'Policy violation' },
      ],
      machines: ['WS-1', 'WS-2'],
    };
    render(<ResultsTable results={[flagged]} />);
    expect(screen.getByText('Bad Extension')).toBeInTheDocument();
    expect(screen.getByText('Spyware')).toBeInTheDocument();
    expect(screen.getByText('2 machines')).toBeInTheDocument();
    expect(screen.queryByText('Policy violation')).not.toBeInTheDocument();

    const button = screen.getByRole('button', { name: /bad extension/i });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Policy violation')).toBeInTheDocument();
    expect(screen.getByText('WS-1, WS-2')).toBeInTheDocument();
  });

  it('does not call unknown permissions harmless', () => {
    render(<ResultsTable results={[found]} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('The store did not say')).toBeInTheDocument();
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
