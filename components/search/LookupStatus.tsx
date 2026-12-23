import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { cn } from '@/lib/utils';
import { ChevronsRight, Loader2 } from 'lucide-react';

interface LookupStatusProps {
  loading: boolean;
  idCount: number;
  overLimit: boolean;
}

export default function LookupStatus({
  loading,
  idCount,
  overLimit,
}: LookupStatusProps) {
  return (
    <div className="flex shrink-0 flex-col items-center justify-center md:w-20">
      {loading ? (
        <Loader2 className="size-10 animate-spin" />
      ) : (
        // The panels are stacked on phones, so the arrow points down.
        <ChevronsRight className="size-10 rotate-90 md:rotate-0" />
      )}
      <p
        className={cn(
          'text-sm font-medium tabular-nums',
          overLimit && 'text-destructive',
        )}
      >
        {idCount} / {MAX_EXTENSION_IDS}
      </p>
    </div>
  );
}
