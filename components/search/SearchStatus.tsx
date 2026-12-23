import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { cn } from '@/lib/utils';

interface SearchStatusProps {
  text: string;
  idCount: number;
  overLimit: boolean;
  error: string | null;
}

function statusMessage({ text, idCount, overLimit, error }: SearchStatusProps) {
  if (overLimit) {
    return `You can look up ${MAX_EXTENSION_IDS} at a time. Remove ${idCount - MAX_EXTENSION_IDS} to continue.`;
  }
  if (error) return error;
  if (text.trim() && idCount === 0) {
    return 'No extension IDs here yet. An ID is 32 letters, from a to p.';
  }
  return '';
}

export default function SearchStatus(props: SearchStatusProps) {
  const problem = props.overLimit || Boolean(props.error);

  return (
    <p
      aria-live="polite"
      className={cn(
        'text-sm text-pretty not-empty:mb-3',
        problem ? 'text-destructive' : 'text-muted-foreground',
      )}
    >
      {statusMessage(props)}
    </p>
  );
}
