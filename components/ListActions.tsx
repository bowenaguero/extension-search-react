'use client';

import type { ExtensionItem } from '@/hooks/useExtensionList';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadJsonFile } from '@/lib/download';
import { type ComponentProps, useEffect, useState } from 'react';

function TextButton(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className="py-3 underline-offset-4 sm:py-2 hover:text-text hover:underline"
      {...props}
    />
  );
}

export function countLabel(items: ExtensionItem[]): string {
  const count = (status: ExtensionItem['status']) =>
    items.filter((item) => item.status === status).length;
  const missing = count('not_found');
  const failed = count('error');

  return [
    `${items.length} ${items.length === 1 ? 'extension' : 'extensions'}`,
    missing > 0 && `${missing} not listed`,
    failed > 0 && `${failed} not checked`,
  ]
    .filter(Boolean)
    .join(', ');
}

interface ListActionsProps {
  items: ExtensionItem[];
  onRetry: () => void;
  onClear: () => void;
}

export default function ListActions({
  items,
  onRetry,
  onClear,
}: ListActionsProps) {
  const [copyLabel, setCopyLabel] = useState('Copy');
  const results = items.filter((item) => item.status !== 'loading');
  const failed = items.some((item) => item.status === 'error');

  useEffect(() => {
    if (copyLabel === 'Copy') return;
    const reset = setTimeout(() => setCopyLabel('Copy'), 1500);
    return () => clearTimeout(reset);
  }, [copyLabel]);

  const copy = async () => {
    const copied = await copyToClipboard(JSON.stringify(results, null, 2));
    setCopyLabel(copied ? 'Copied' : 'Couldn’t copy');
  };

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 text-sm text-quiet">
      <p role="status" className="py-2 tabular-nums">
        {countLabel(items)}
      </p>
      <div className="flex w-full gap-5 sm:w-auto">
        {failed && <TextButton onClick={onRetry}>Try again</TextButton>}
        {results.length > 0 && (
          <>
            <TextButton onClick={copy} title="Copy the results as JSON">
              {copyLabel}
            </TextButton>
            <TextButton
              onClick={() => downloadJsonFile(results, 'extensions.json')}
              title="Download the results as JSON"
            >
              Download
            </TextButton>
          </>
        )}
        <TextButton onClick={onClear}>Clear</TextButton>
      </div>
    </div>
  );
}
