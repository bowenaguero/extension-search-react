'use client';

import { extensionIdPlugin, baseTheme, darkTheme } from './editor-extensions';
import { useMounted } from '@/hooks/useMounted';
import { cn } from '@/lib/utils';
import { EditorView, lineNumbers } from '@codemirror/view';
import CodeMirror from '@uiw/react-codemirror';
import { useTheme } from 'next-themes';

const EXTENSIONS = [
  lineNumbers(),
  extensionIdPlugin,
  baseTheme,
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({ 'aria-label': 'Extension IDs' }),
];

interface ExtensionIdEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function ExtensionIdEditor({
  value,
  onChange,
  placeholder,
  className,
}: ExtensionIdEditorProps) {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();

  return (
    <div
      className={cn(
        'border-input placeholder:text-muted-foreground focus-within:border-ring focus-within:ring-ring/50 dark:bg-input/30 flex w-full rounded-md border bg-transparent text-base shadow-xs transition-[color,box-shadow] outline-none focus-within:ring-[3px] overflow-hidden',
        className,
      )}
    >
      <CodeMirror
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        theme={mounted && resolvedTheme === 'dark' ? darkTheme : undefined}
        extensions={EXTENSIONS}
        indentWithTab={false}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: false,
          highlightActiveLine: false,
          foldGutter: false,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: false,
          bracketMatching: false,
          closeBrackets: false,
          autocompletion: false,
          rectangularSelection: true,
          crosshairCursor: false,
          highlightSelectionMatches: false,
          closeBracketsKeymap: false,
          searchKeymap: false,
          foldKeymap: false,
          completionKeymap: false,
          lintKeymap: false,
        }}
        style={{
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
}
