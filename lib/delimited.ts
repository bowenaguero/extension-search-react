export interface Cell {
  value: string;
  /** Where the cell starts and ends in the text, quotes included. */
  from: number;
  to: number;
}

/**
 * Reads CSV and the like: quoted cells may hold the delimiter, line breaks and
 * doubled quotes. Blank lines are left out.
 */
export function* readDelimited(
  text: string,
  delimiter = ',',
): Generator<Cell[]> {
  let row: Cell[] = [];
  let at = text.charCodeAt(0) === 0xfeff ? 1 : 0;

  while (at < text.length) {
    const from = at;
    let value = '';
    if (text[at] === '"') {
      at++;
      while (at < text.length) {
        const quote = text.indexOf('"', at);
        const end = quote === -1 ? text.length : quote;
        value += text.slice(at, end);
        at = end + 1;
        if (text[at] !== '"') break;
        value += '"';
        at++;
      }
    }
    // The whole cell, or what follows a closing quote.
    const rest = at;
    while (at < text.length && text[at] !== delimiter && text[at] !== '\n') {
      at++;
    }
    value += text.slice(rest, at);
    row.push({ value: value.trim(), from, to: Math.min(at, text.length) });

    if (text[at] === delimiter) {
      at++;
      if (at < text.length) continue;
      row.push({ value: '', from: at, to: at });
    }
    at++;
    if (row.length > 1 || row[0].value) yield row;
    row = [];
  }
}
