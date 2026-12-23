import { EXTENSION_ID_REGEX } from '@/lib/extensions/ids';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  MatchDecorator,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view';

const matcher = new MatchDecorator({
  regexp: EXTENSION_ID_REGEX,
  decoration: Decoration.mark({ class: 'cm-extension-id' }),
});

/** Colors every valid extension ID in the text. */
export const extensionIdHighlighter = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = matcher.createDeco(view);
    }

    update(update: ViewUpdate) {
      this.decorations = matcher.updateDeco(update, this.decorations);
    }
  },
  { decorations: (plugin) => plugin.decorations },
);

export const editorTheme = EditorView.theme(
  {
    '&.cm-editor': {
      height: '100%',
      backgroundColor: 'transparent',
      color: 'var(--color-gray-300)',
    },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': { fontFamily: 'var(--font-geist-mono), monospace' },
    '.cm-content': {
      padding: '10px 0',
      caretColor: 'var(--color-gray-50)',
    },
    '.cm-line': { padding: '0 12px' },
    '.cm-extension-id': { color: '#6ee7b7' },
    '.cm-gutters': { backgroundColor: 'transparent', border: 'none' },
    '.cm-lineNumbers .cm-gutterElement': {
      color: 'var(--color-gray-500)',
      minWidth: '36px',
      padding: '0 4px 0 8px',
    },
    '.cm-cursor': { borderLeftColor: 'var(--color-gray-50)' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
      backgroundColor: 'rgb(255 255 255 / 0.16)',
    },
  },
  { dark: true },
);
