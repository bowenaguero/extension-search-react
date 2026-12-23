interface ButtonProps {
  /** Names the action for the tooltip and for screen readers. */
  label: string;
  children: React.ReactNode;
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}

export default function IconButton({
  label,
  children,
  onClick,
  disabled,
}: ButtonProps) {
  return (
    <button
      type="button"
      className="flex size-10 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}
