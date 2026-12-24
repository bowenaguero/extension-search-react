import {
  parseThreatList,
  THREAT_SOURCES,
  type ThreatEntry,
  type ThreatSource,
} from './sources';
import type { ExtensionResult, ThreatFlag } from '@/types/extension';
import { getCache } from '@vercel/functions';
import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';

type ThreatList = Map<string, ThreatEntry>;

/** The lists are updated about once a day. */
const TTL_SECONDS = 12 * 60 * 60;
const TIMEOUT_MS = 20_000;
/** After a failure, so an outage does not slow down every lookup. */
const RETRY_MS = 60_000;

/**
 * Shared by every server instance. Change the version when `ThreatEntry`
 * changes shape. Compressed, because an item can hold 2 MB at most.
 */
const shared = () => getCache({ namespace: 'threat-list-v1' });

async function readShared(source: ThreatSource): Promise<ThreatList | null> {
  try {
    const packed = await shared().get(source.name);
    if (typeof packed !== 'string') return null;
    const json = await promisify(gunzip)(Buffer.from(packed, 'base64'));
    return new Map(JSON.parse(json.toString()));
  } catch (error) {
    console.error(`Could not read the kept ${source.name}:`, error);
    return null;
  }
}

async function saveShared(source: ThreatSource, list: ThreatList) {
  try {
    const packed = await promisify(gzip)(JSON.stringify([...list]));
    await shared().set(source.name, packed.toString('base64'), {
      ttl: TTL_SECONDS,
      name: 'threat list',
    });
  } catch (error) {
    console.error(`Could not keep ${source.name}:`, error);
  }
}

async function download(source: ThreatSource): Promise<ThreatList> {
  const response = await fetch(source.dataUrl, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`${source.name} responded with ${response.status}`);
  }
  return parseThreatList(source, await response.text());
}

interface Kept {
  list: ThreatList | null;
  /** When to load it again. */
  staleAt: number;
  loading?: Promise<ThreatList | null>;
}

const kept = new Map<ThreatSource, Kept>();

/** The list, an older copy if it cannot be refreshed, or null. */
async function load(source: ThreatSource): Promise<ThreatList | null> {
  const current = kept.get(source) ?? { list: null, staleAt: 0 };
  if (Date.now() < current.staleAt) return current.list;
  if (current.loading) return current.loading;

  current.loading = (async () => {
    let { list } = current;
    let staleAt = Date.now() + TTL_SECONDS * 1000;
    try {
      const fromCache = await readShared(source);
      list = fromCache ?? (await download(source));
      if (!fromCache) await saveShared(source, list);
    } catch (error) {
      console.error(`Could not load ${source.name}:`, error);
      staleAt = Date.now() + RETRY_MS;
    }
    kept.set(source, { list, staleAt });
    return list;
  })();
  kept.set(source, current);
  return current.loading;
}

export interface ThreatLists {
  /** Adds what the lists say to a result. */
  flag: (result: ExtensionResult) => ExtensionResult;
  /** The lists that could not be loaded. */
  unchecked: string[];
}

export async function loadThreatLists(): Promise<ThreatLists> {
  const lists = await Promise.all(
    THREAT_SOURCES.map(async (source) => ({
      source,
      list: await load(source),
    })),
  );

  return {
    unchecked: lists
      .filter(({ list }) => list === null)
      .map(({ source }) => source.name),
    flag: (result) => {
      const flags: ThreatFlag[] = [...(result.flags ?? [])];
      let knownAs: string | undefined;
      for (const { source, list } of lists) {
        const entry = list?.get(result.id);
        if (!entry) continue;
        const { name, ...report } = entry;
        flags.push({ source: source.name, ...report });
        knownAs ??= name;
      }
      if (flags.length === 0) return result;
      // The worst first.
      flags.sort(
        (a, b) =>
          Number(b.level === 'malicious') - Number(a.level === 'malicious'),
      );
      return result.status === 'found' || !knownAs
        ? { ...result, flags }
        : { ...result, knownAs, flags };
    },
  };
}
