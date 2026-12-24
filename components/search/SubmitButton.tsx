import { useMounted } from '@/hooks/useMounted';
import { cn } from '@/lib/utils';
import { Loader2, Lock } from 'lucide-react';

interface SubmitButtonProps {
  loading: boolean;
  overLimit: boolean;
  /** There is text, but no extension ID in it. */
  noIds: boolean;
  disabled: boolean;
  onSubmit: () => void;
}

export default function SubmitButton({
  loading,
  overLimit,
  noIds,
  disabled,
  onSubmit,
}: SubmitButtonProps) {
  const mounted = useMounted();
  const isApple = mounted && /Mac|iPhone|iPad/.test(navigator.userAgent);

  return (
    <button
      type="button"
      className={cn(
        'relative flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary p-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        overLimit && 'bg-destructive/80 text-white dark:bg-destructive/60',
      )}
      onClick={onSubmit}
      disabled={disabled || loading || overLimit}
    >
      {loading ? (
        <>
          <Loader2 size="1em" className="animate-spin" aria-hidden />
          Checking the stores…
        </>
      ) : overLimit ? (
        <>
          <Lock size="1em" />
          Limit Reached
        </>
      ) : noIds ? (
        'No Extension IDs Found'
      ) : (
        <>
          Submit
          <kbd
            aria-hidden
            className="absolute right-3 hidden font-mono text-xs font-normal opacity-60 pointer-fine:lg:block"
          >
            {isApple ? '⌘ Enter' : 'Ctrl Enter'}
          </kbd>
        </>
      )}
    </button>
  );
}
