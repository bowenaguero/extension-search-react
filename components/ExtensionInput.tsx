'use client';

import type { AddOutcome } from '@/hooks/useExtensionList';
import { MAX_EXTENSION_IDS, parseExtensionIds } from '@/lib/extensions/ids';
import { Paperclip } from 'lucide-react';
import { type FormEvent, useEffect, useEffectEvent, useState } from 'react';

const MAX_FILE_BYTES = 1_000_000;

function messageFor({ found, leftOut }: AddOutcome): string {
  if (found === 0)
    return 'No extension IDs there. An ID is 32 letters, a to p.';
  if (leftOut > 0) {
    return `The list holds ${MAX_EXTENSION_IDS}, so ${leftOut} ${leftOut === 1 ? 'was' : 'were'} left out.`;
  }
  return '';
}

/**
 * Takes IDs by typing, or by pasting or dropping a file anywhere on the page.
 * They move to the list as soon as they are complete, so the field stays empty.
 */
export default function ExtensionInput({
  onAdd,
}: {
  onAdd: (text: string) => AddOutcome;
}) {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');

  const add = (text: string) => {
    const outcome = onAdd(text);
    setMessage(messageFor(outcome));
    if (outcome.found > 0) setValue('');
  };

  const addFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setMessage('That file is over 1 MB. Choose a smaller one.');
      return;
    }
    add(await file.text());
  };

  const change = (text: string) => {
    if (parseExtensionIds(text).length > 0) {
      add(text);
      return;
    }
    setValue(text);
    setMessage('');
  };

  // Read the clipboard here because a one-line field would drop line breaks.
  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    const text = event.clipboardData?.getData('text') ?? '';
    const typing = event.target instanceof HTMLInputElement;
    if (typing && parseExtensionIds(text).length === 0) return;
    event.preventDefault();
    if (text) add(text);
  });

  const onDrop = useEffectEvent((event: DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) void addFile(file);
    else add(event.dataTransfer?.getData('text') ?? '');
  });

  useEffect(() => {
    const paste = (event: ClipboardEvent) => onPaste(event);
    const drop = (event: DragEvent) => onDrop(event);
    const allowDrop = (event: DragEvent) => event.preventDefault();
    window.addEventListener('paste', paste);
    window.addEventListener('drop', drop);
    window.addEventListener('dragover', allowDrop);
    return () => {
      window.removeEventListener('paste', paste);
      window.removeEventListener('drop', drop);
      window.removeEventListener('dragover', allowDrop);
    };
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (value.trim()) add(value);
  };

  return (
    <form onSubmit={submit} className="mt-5">
      <div className="flex h-12 items-center rounded-lg bg-field focus-within:outline-2 focus-within:outline-text">
        <input
          value={value}
          onChange={(event) => change(event.target.value)}
          placeholder="Paste extension IDs"
          aria-label="Extension IDs"
          aria-describedby="input-message"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent pl-4 text-base outline-none placeholder:text-quiet"
        />
        <label
          title="Open a text file"
          className="flex size-12 cursor-pointer items-center justify-center rounded-lg text-quiet hover:text-text has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-text"
        >
          <Paperclip className="size-4" aria-hidden="true" />
          <input
            type="file"
            aria-label="Open a text file"
            className="sr-only"
            onChange={(event) => {
              void addFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
      </div>
      <p
        id="input-message"
        aria-live="polite"
        className="text-sm text-quiet not-empty:mt-3"
      >
        {message}
      </p>
    </form>
  );
}
