/** A puzzle piece in a scan frame: an extension being identified. */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path
        d="M2 9V5a3 3 0 0 1 3-3h4M23 2h4a3 3 0 0 1 3 3v4M30 23v4a3 3 0 0 1-3 3h-4M9 30H5a3 3 0 0 1-3-3v-4"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      {/* Lucide's puzzle icon. */}
      <path
        d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"
        transform="translate(4.96 4.96) scale(.92)"
        className="fill-extension-id/15 stroke-extension-id"
        strokeWidth="2.4"
      />
    </svg>
  );
}
