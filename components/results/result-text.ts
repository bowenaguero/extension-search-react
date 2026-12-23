import type { ExtensionResult } from '@/types/extension';

/** What the name column says when there is no name to show. */
export function missingReason(status: 'not_found' | 'error') {
  return status === 'error'
    ? 'A store could not be reached. Try again'
    : 'Not listed in either store';
}

export function resultCounts(results: ExtensionResult[]) {
  const count = (status: ExtensionResult['status']) =>
    results.filter((result) => result.status === status).length;
  const missing = count('not_found');
  const unchecked = count('error');
  return [
    `${count('found')} found`,
    missing > 0 && `${missing} not found`,
    unchecked > 0 && `${unchecked} not checked`,
  ]
    .filter(Boolean)
    .join(' · ');
}
