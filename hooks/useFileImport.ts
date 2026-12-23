import { type DragEvent, useCallback, useState } from 'react';
import { toast } from 'sonner';

const MAX_FILE_BYTES = 5_000_000;

const hasFiles = (event: DragEvent) =>
  event.dataTransfer.types.includes('Files');

/** Reads text files that are chosen, or dropped on the element with `dropProps`. */
export function useFileImport(addText: (text: string) => void) {
  const [dragging, setDragging] = useState(false);

  const importFiles = useCallback(
    async (files: File[]) => {
      if (files.some((file) => file.size > MAX_FILE_BYTES)) {
        toast.error('Files can be up to 5 MB');
        return;
      }
      try {
        const texts = await Promise.all(files.map((file) => file.text()));
        addText(texts.join('\n'));
      } catch {
        toast.error('Could not read the file');
      }
    },
    [addText],
  );

  // Capturing keeps the editor from handling the same drop, and the browser
  // from leaving the page for a file dropped beside it.
  const dropProps = {
    onDragOverCapture: (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setDragging(false);
      }
    },
    onDropCapture: (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.stopPropagation();
      setDragging(false);
      void importFiles([...event.dataTransfer.files]);
    },
  };

  return { dragging, importFiles, dropProps };
}
