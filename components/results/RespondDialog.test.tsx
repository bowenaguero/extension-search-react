import RespondDialog from './RespondDialog';
import type { ReportEntry } from '@/types/extension';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const flagged: ReportEntry = {
  id: 'a'.repeat(32),
  status: 'not_found',
  knownAs: 'Bad',
  flags: [{ source: 'List', level: 'malicious', reason: 'Malware' }],
};
const plain: ReportEntry = { id: 'b'.repeat(32), status: 'not_found' };
const firefox: ReportEntry = { id: 'x@y', status: 'not_found' };

describe('RespondDialog', () => {
  beforeEach(() => {
    // jsdom does not implement them.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  it('starts with what is flagged, and follows the choice', () => {
    render(<RespondDialog results={[flagged, plain]} onClose={vi.fn()} />);
    const output = screen.getByLabelText('Chrome and Edge policy');
    expect(output).toHaveTextContent(flagged.id);
    expect(output).not.toHaveTextContent(plain.id);

    fireEvent.click(screen.getByRole('checkbox', { name: /b{32}/ }));
    expect(output).toHaveTextContent(plain.id);
  });

  it('offers a Firefox policy only when there are Firefox add-ons', () => {
    const { rerender } = render(
      <RespondDialog results={[flagged]} onClose={vi.fn()} />,
    );
    expect(screen.queryByRole('button', { name: /firefox/i })).toBeNull();

    rerender(<RespondDialog results={[flagged, firefox]} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /firefox/i }));
    expect(screen.getByRole('button', { name: 'Copy' })).toBeDisabled();
    expect(screen.getByText(/none of the chosen/i)).toBeInTheDocument();
  });

  it('copies and closes', async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const onClose = vi.fn();
    render(<RespondDialog results={[flagged]} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining(flagged.id));
  });
});
