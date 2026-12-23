'use client';

import { editorTheme, extensionIdHighlighter } from './editor-extensions';
import { cn } from '@/lib/utils';
import { EditorView, lineNumbers } from '@codemirror/view';
import CodeMirror from '@uiw/react-codemirror';

interface ExtensionIdEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  invalid?: boolean;
}

const BASE_EXTENSIONS = [
  extensionIdHighlighter,
  editorTheme,
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({
    'aria-label': 'Extension IDs',
    spellcheck: 'false',
  }),
];

const BASIC_SETUP = {
  lineNumbers: false,
  highlightActiveLineGutter: false,
  highlightActiveLine: false,
  foldGutter: false,
  indentOnInput: false,
  bracketMatching: false,
  closeBrackets: false,
  autocompletion: false,
  crosshairCursor: false,
  highlightSelectionMatches: false,
  closeBracketsKeymap: false,
  searchKeymap: false,
  foldKeymap: false,
  completionKeymap: false,
  lintKeymap: false,
};

const LINE_NUMBERS = [lineNumbers(), ...BASE_EXTENSIONS];

export default function ExtensionIdEditor({
  value,
  onChange,
  readOnly = false,
  invalid = false,
}: ExtensionIdEditorProps) {
  return (
    <div
      className={cn(
        'h-48 overflow-hidden rounded-lg border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30 lg:h-auto lg:min-h-40 lg:flex-1',
        invalid &&
          'border-destructive focus-within:border-destructive focus-within:ring-destructive/30',
        readOnly && 'opacity-70',
      )}
    >
      <CodeMirror
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        placeholder="One ID per line, or any text with IDs in it. You can drop a text file here too."
        theme="none"
        indentWithTab={false}
        extensions={value ? LINE_NUMBERS : BASE_EXTENSIONS}
        basicSetup={BASIC_SETUP}
        className="h-full text-[13px]"
        height="100%"
      />
    </div>
  );
}
