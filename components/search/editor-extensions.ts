import { parseInput } from '@/lib/extensions/input';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view';

const idMark = Decoration.mark({ class: 'cm-extension-id' });

/** Marks exactly the IDs that would be submitted, where they are visible. */
function markIds(view: EditorView): DecorationSet {
  const { from, to } = view.viewport;
  let end = 0;
  return Decoration.set(
    parseInput(view.state.doc.toString())
      .matches.filter((match) => {
        // The same ID can be recognized in two ways.
        if (match.to < from || match.from > to || match.from < end) {
          return false;
        }
        end = match.to;
        return true;
      })
      .map((match) => idMark.range(match.from, match.to)),
  );
}

const extensionIdPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = markIds(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = markIds(update.view);
      }
    }
  },
  {
    decorations: (instance) => instance.decorations,
  },
);

// Base theme for the editor
const baseTheme = EditorView.baseTheme({
  '&.cm-editor': {
    height: '100%',
    fontSize: 'inherit',
  },
  '.cm-scroller': {
    fontFamily: 'var(--font-geist-mono), ui-monospace, monospace',
  },
  '.cm-content': {
    padding: '8px 0',
  },
  '.cm-line': {
    padding: '0 8px',
  },
  // Extension ID highlighting (valid IDs)
  '.cm-extension-id': {
    color: 'var(--extension-id)',
    fontWeight: '500',
  },
  // Line numbers
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
  },
  '.cm-lineNumbers .cm-gutterElement': {
    color: 'hsl(240, 5%, 64.9%)', // muted-foreground
    minWidth: '28px',
    padding: '0 4px',
  },
  // Cursor
  '.cm-cursor': {
    borderLeftColor: 'hsl(240, 5.9%, 10%)', // foreground
  },
  // Selection
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
    backgroundColor: 'hsl(240, 4.8%, 95.9%)', // accent
  },
});

// Dark theme overrides
const darkTheme = EditorView.theme(
  {
    '&.cm-editor': {
      backgroundColor: 'transparent',
    },
    '.cm-content': {
      caretColor: 'hsl(240, 5%, 96%)', // foreground in dark mode
    },
    // Line numbers in dark mode
    '.cm-lineNumbers .cm-gutterElement': {
      color: 'hsl(240, 5%, 64.9%)', // muted-foreground
    },
    // Cursor in dark mode
    '.cm-cursor': {
      borderLeftColor: 'hsl(240, 5%, 96%)', // foreground
    },
    // Selection in dark mode
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
      backgroundColor: 'hsl(240, 3.7%, 15.9%)', // accent in dark
    },
  },
  { dark: true },
);

export { extensionIdPlugin, baseTheme, darkTheme };
