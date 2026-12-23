import { Button } from '@/components/ui/button';

/** Same track as Backtrack's upload bar. Lookups return together, so it only sweeps. */
export default function LookupProgress({
  count,
  onCancel,
}: {
  count: number;
  onCancel: () => void;
}) {
  return (
    <div className="w-full max-w-sm">
      <p id="lookup-progress" role="status" className="text-sm text-gray-200">
        {`Checking the stores for ${count} ${count === 1 ? 'extension' : 'extensions'}…`}
      </p>
      <div
        role="progressbar"
        aria-labelledby="lookup-progress"
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-700"
      >
        <div className="save-indeterminate h-full bg-gray-200" />
      </div>
      <Button
        variant="ghost"
        onClick={onCancel}
        className="mt-2 h-11 font-normal text-gray-300 md:h-9"
      >
        Cancel
      </Button>
    </div>
  );
}
