'use client';

import { editorTheme, extensionIdHighlighter } from './editor-extensions';
import { cn } from '@/lib/utils';
import { EditorView, lineNumbers } from '@codemirror/view';
import CodeMirror from '@uiw/react-codemirror';
import { ClipboardPaste } from 'lucide-react';
import { useMemo } from 'react';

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

/** Backtrack's drop zone, except you can also type and paste into it. */
export default function ExtensionIdEditor({
  value,
  onChange,
  readOnly = false,
  invalid = false,
}: ExtensionIdEditorProps) {
  const empty = value.length === 0;
  const extensions = useMemo(
    () => (empty ? BASE_EXTENSIONS : [lineNumbers(), ...BASE_EXTENSIONS]),
    [empty],
  );

  return (
    <div
      className={cn(
        'relative h-[200px] w-full overflow-hidden rounded-lg border-2 border-dashed bg-gray-900 text-left transition-colors duration-200 focus-within:border-gray-300 sm:h-[250px] md:h-[300px]',
        empty ? 'border-gray-500 hover:border-gray-300' : 'border-white/15',
        invalid && 'border-red-400/70 focus-within:border-red-400',
        readOnly && 'opacity-60',
      )}
    >
      <CodeMirror
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        theme="none"
        indentWithTab={false}
        extensions={extensions}
        basicSetup={BASIC_SETUP}
        className="h-full text-[13px]"
        height="100%"
      />
      {empty && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
          <ClipboardPaste
            className="size-10 text-gray-300"
            aria-hidden="true"
          />
          <p className="text-sm text-gray-400">
            Paste extension IDs or drop a text file
            <span className="mt-1 block text-xs text-gray-500">
              Any text works. IDs are picked out for you
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
