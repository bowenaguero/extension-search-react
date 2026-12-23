import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';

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
  return (
    <p aria-live="polite" className="min-h-6 text-sm text-gray-300">
      {statusMessage(props)}
    </p>
  );
}
