import type { FoundExtension, NotFoundExtension } from '@/types/extension';
import { getCache } from '@vercel/functions';

/** An answer the stores gave. Failed lookups are never kept. */
export type StoreAnswer = FoundExtension | NotFoundExtension;

const HOUR_SECONDS = 60 * 60;
const TTL_SECONDS: Record<StoreAnswer['status'], number> = {
  found: 24 * HOUR_SECONDS,
  // Shorter, so a newly published extension shows up soon.
  not_found: HOUR_SECONDS,
};

/**
 * Shared by every visitor through Vercel's Runtime Cache, and in memory
 * elsewhere. Change the version when `StoreAnswer` changes shape.
 */
const answers = () => getCache({ namespace: 'extension-v2' });

/** The cache only saves work, so a lookup goes on without it if it fails. */
export async function readAnswer(id: string): Promise<StoreAnswer | null> {
  try {
    return ((await answers().get(id)) as StoreAnswer | undefined) ?? null;
  } catch (error) {
    console.error('Could not read the lookup cache:', error);
    return null;
  }
}

export async function saveAnswer(answer: StoreAnswer): Promise<void> {
  try {
    await answers().set(answer.id, answer, {
      ttl: TTL_SECONDS[answer.status],
      name: 'extension',
    });
  } catch (error) {
    console.error('Could not write the lookup cache:', error);
  }
}
