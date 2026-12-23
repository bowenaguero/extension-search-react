import ExtensionInput from './ExtensionInput';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const ID = 'a'.repeat(32);
const added = { found: 1, leftOut: 0 };

function setup(outcome = added) {
  const onAdd = vi.fn(() => outcome);
  render(<ExtensionInput onAdd={onAdd} />);
  return { onAdd, field: screen.getByRole('textbox') };
}

const clipboard = (text: string) => ({
  clipboardData: { getData: () => text },
});

describe('ExtensionInput', () => {
  it('adds a typed ID when it is complete, and empties the field', () => {
    const { onAdd, field } = setup();

    fireEvent.change(field, { target: { value: ID.slice(1) } });
    expect(onAdd).not.toHaveBeenCalled();

    fireEvent.change(field, { target: { value: ID } });
    expect(onAdd).toHaveBeenCalledWith(ID);
    expect(field).toHaveValue('');
  });

  it('takes a paste anywhere on the page, line breaks included', () => {
    const { onAdd } = setup();
    const text = `${ID}\n${'b'.repeat(32)}`;

    fireEvent.paste(document.body, clipboard(text));
    expect(onAdd).toHaveBeenCalledWith(text);
  });

  it('lets part of an ID be pasted into the field', () => {
    const { onAdd, field } = setup();

    expect(fireEvent.paste(field, clipboard('abc'))).toBe(true);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('says when there were no IDs, or too many', () => {
    const { onAdd, field } = setup({ found: 0, leftOut: 0 });
    fireEvent.change(field, { target: { value: 'hello' } });
    fireEvent.submit(field);
    expect(screen.getByText(/No extension IDs there/)).toBeInTheDocument();

    onAdd.mockReturnValue({ found: 104, leftOut: 4 });
    fireEvent.change(field, { target: { value: ID } });
    expect(screen.getByText(/4 were left out/)).toBeInTheDocument();
  });
});
