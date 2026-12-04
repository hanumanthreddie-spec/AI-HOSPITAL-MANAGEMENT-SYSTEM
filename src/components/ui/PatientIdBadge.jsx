import { clsx } from 'clsx';

export default function PatientIdBadge({ id, className }) {
  if (!id) return null;
  return (
    <span className={clsx(
      "inline-flex items-center font-mono-id text-sm px-2.5 py-1",
      "bg-surface-hover border-l-4 border-sage rounded-r text-ink",
      "transition-transform duration-150 ease-out hover:scale-[1.02]",
      className
    )}>
      {id}
    </span>
  );
}
