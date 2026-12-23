import { hueOf } from '@/components/extension/fingerprint';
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
  decoration: ([id]) =>
    Decoration.mark({
      class: 'cm-extension-id',
      attributes: { style: `--id-hue: ${hueOf(id)}` },
    }),
});

/** Gives every valid extension ID in the text its own color. */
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

/** Colors come from CSS variables, so one theme covers light and dark. */
export const editorTheme = EditorView.theme({
  '&.cm-editor': { height: '100%', backgroundColor: 'transparent' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-spline-sans-mono), monospace' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--foreground)' },
  '.cm-line': { padding: '0 12px' },
  '.cm-placeholder': {
    color: 'var(--muted-foreground)',
    fontFamily: 'var(--font-spline-sans), sans-serif',
    fontSize: '14px',
    whiteSpace: 'normal',
  },
  '.cm-extension-id': { color: 'oklch(var(--id-text) var(--id-hue))' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--muted-foreground)',
  },
  '.cm-lineNumbers .cm-gutterElement': {
    minWidth: '36px',
    padding: '0 4px 0 8px',
  },
  '.cm-cursor': { borderLeftColor: 'var(--foreground)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
    backgroundColor: 'color-mix(in oklab, var(--ring) 30%, transparent)',
  },
});
