import { cn } from '@/lib/utils';
import { Puzzle } from 'lucide-react';

/** Stand-in logo. Swap the icon here once the project has its own mark. */
export default function BrandMark({ className }: { className?: string }) {
  return (
    <Puzzle
      className={cn('shrink-0 text-gray-50', className)}
      aria-hidden="true"
    />
  );
}
