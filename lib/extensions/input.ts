import {
  type IdMatch,
  isFirefoxId,
  matchChromiumIds,
  matchFirefoxIds,
} from './ids';
import { type Cell, readDelimited } from '@/lib/delimited';

export interface ParsedInput {
  /** Every ID in the text, in order. The same ID can be there many times. */
  matches: IdMatch[];
  /** The unique IDs, in order of appearance. */
  ids: string[];
  /** The machines each ID is on, if the text is an export that says so. */
  machines: Map<string, string[]>;
  /** How many different machines the text names an extension on. */
  machineCount: number;
}

const simplify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

const MACHINE_FIELDS = new Set(
  `host hostname hostidentifier computer computername computerdnsname device
  devicename machine machinename endpoint endpointname asset assetname system
  systemname workstation workstationname node nodename dvc agentname
  agenthostname srchost desthost`.split(/\s+/),
);

const isMachineField = (name: string) => MACHINE_FIELDS.has(simplify(name));

const EXTENSION_ID_FIELD =
  /^(?:browser)?(?:extension|addon|ext|crx)(?:id|identifier|guid)$/;

/** Too common to trust, unless the table is about extensions. */
const PLAIN_ID_FIELD = /^(?:id|identifier|guid)$/;

type AddMachine = (id: string, machine: string) => void;

/** The delimiter of a table whose header names a machine or an ID column. */
function findTable(text: string) {
  const header = /^\uFEFF?\s*(.+)/.exec(text)?.[1] ?? '';
  for (const delimiter of ['\t', ',', ';', '|']) {
    if (!header.includes(delimiter)) continue;
    const [cells] = readDelimited(header, delimiter);
    const names = (cells ?? []).map((cell) => simplify(cell.value));
    const machine = names.findIndex(isMachineField);
    let id = names.findIndex((name) => EXTENSION_ID_FIELD.test(name));
    if (id === -1 && names.some((name) => /extension|addon/.test(name))) {
      id = names.findIndex((name) => PLAIN_ID_FIELD.test(name));
    }
    if (machine !== -1 || id !== -1) return { delimiter, machine, id };
  }
  return null;
}

/** Reads a table's rows, returning the Firefox IDs in its ID column. */
function readTable(
  text: string,
  { delimiter, machine, id }: NonNullable<ReturnType<typeof findTable>>,
  addMachine: AddMachine,
): IdMatch[] {
  const found: IdMatch[] = [];
  for (const row of readDelimited(text, delimiter)) {
    const inRow = new Set<string>();
    const idCell: Cell | undefined = row[id];
    if (idCell && isFirefoxId(idCell.value)) {
      const from = text.indexOf(idCell.value, idCell.from);
      found.push({
        id: idCell.value,
        from,
        to: from + idCell.value.length,
      });
      inRow.add(idCell.value);
    }
    const name = row[machine]?.value;
    if (!name) continue;
    row.forEach((cell, index) => {
      if (index === machine) return;
      for (const match of matchChromiumIds(cell.value)) inRow.add(match.id);
    });
    for (const found of inRow) addMachine(found, name);
  }
  return found;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** One JSON document, or one on each line. */
function* readJson(text: string): Generator<unknown> {
  const start = text.trimStart()[0];
  if (start !== '{' && start !== '[') return;
  const whole = parseJson(text);
  if (whole !== undefined) {
    yield whole;
    return;
  }
  for (const line of text.split('\n')) {
    if (/^\s*[{[]/.test(line)) yield parseJson(line);
  }
}

/** Links the IDs in a JSON value to the nearest machine named above them. */
function readMachines(
  value: unknown,
  ids: ReadonlySet<string>,
  addMachine: AddMachine,
  machine?: string,
) {
  if (typeof value === 'string') {
    if (!machine || value === machine) return;
    if (ids.has(value)) addMachine(value, machine);
    else {
      for (const match of matchChromiumIds(value)) {
        addMachine(match.id, machine);
      }
    }
  } else if (Array.isArray(value)) {
    for (const item of value) readMachines(item, ids, addMachine, machine);
  } else if (value && typeof value === 'object') {
    const named = Object.entries(value).find(
      ([key, name]) => isMachineField(key) && typeof name === 'string' && name,
    );
    const nearest = (named?.[1] as string | undefined) ?? machine;
    for (const [key, item] of Object.entries(value)) {
      // An ID can be a key too, as in a browser's preferences or policies.
      if (nearest && ids.has(key)) addMachine(key, nearest);
      readMachines(item, ids, addMachine, nearest);
    }
  }
}

function parse(text: string): ParsedInput {
  const machines = new Map<string, Set<string>>();
  const allMachines = new Set<string>();
  const addMachine: AddMachine = (id, machine) => {
    allMachines.add(machine);
    const known = machines.get(id);
    if (known) known.add(machine);
    else machines.set(id, new Set([machine]));
  };

  const matches = [...matchChromiumIds(text), ...matchFirefoxIds(text)];
  const table = findTable(text);
  if (table) matches.push(...readTable(text, table, addMachine));
  matches.sort((a, b) => a.from - b.from);

  const ids = new Set(matches.map((match) => match.id));
  if (!table && ids.size > 0) {
    for (const value of readJson(text)) readMachines(value, ids, addMachine);
  }

  return {
    matches,
    ids: [...ids],
    machines: new Map(
      Array.from(machines, ([id, names]) => [
        id,
        [...names].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })),
      ]),
    ),
    machineCount: allMachines.size,
  };
}

let last: { text: string; parsed: ParsedInput } | undefined;

/**
 * Finds the extension IDs in free text, and the machines they are on. Keeps
 * the last answer, because the editor and the page ask about the same text.
 */
export function parseInput(text: string): ParsedInput {
  if (last?.text !== text) last = { text, parsed: parse(text) };
  return last.parsed;
}
