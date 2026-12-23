import type { ExtensionResult } from '@/types/extension';

const HEADER = ['Extension ID', 'Name', 'Store', 'URL'];

/**
 * Store titles are written by extension authors, so keep one from adding
 * cells or being run as a formula when it is pasted into a spreadsheet.
 */
function toCell(value: string): string {
  const text = value.replace(/\s+/g, ' ').trim();
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

function toRow(result: ExtensionResult): string[] {
  switch (result.status) {
    case 'found':
      return [result.id, toCell(result.title), result.store, result.url];
    case 'not_found':
      return [result.id, 'Not Found', '', ''];
    case 'error':
      return [result.id, 'Could not check', '', ''];
  }
}

/** Tab-separated, which pastes as a table into spreadsheets and tickets. */
export function formatAsTable(results: ExtensionResult[]): string {
  return [HEADER, ...results.map(toRow)]
    .map((row) => row.join('\t'))
    .join('\n');
}

/** Such as "6 found · 1 not found", leaving out what did not happen. */
export function summarizeResults(results: ExtensionResult[]): string {
  const count = (status: ExtensionResult['status']) =>
    results.filter((result) => result.status === status).length;

  return [
    `${count('found')} found`,
    count('not_found') > 0 && `${count('not_found')} not found`,
    count('error') > 0 && `${count('error')} not checked`,
  ]
    .filter(Boolean)
    .join(' · ');
}
