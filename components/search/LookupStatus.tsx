import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { Loader2, ChevronsRight } from 'lucide-react';

interface LookupStatusProps {
  loading: boolean;
  idCount: number;
}

export default function LookupStatus({ loading, idCount }: LookupStatusProps) {
  return (
    <div className="flex items-center">
      {loading ? (
        <div className="flex flex-col items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin" />
        </div>
      ) : (
        <div className="hidden md:flex flex-col items-center justify-center">
          <ChevronsRight className="h-10 w-10" />
          <p className="text-sm font-medium">
            {idCount} / {MAX_EXTENSION_IDS}
          </p>
        </div>
      )}
    </div>
  );
}
