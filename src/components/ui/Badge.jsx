import { clsx } from 'clsx';

export default function Badge({ children, variant = 'slate', className }) {
  const variants = {
    sage: 'bg-sage/15 text-sage border border-sage/40 font-semibold',
    copper: 'bg-copper/15 text-copper border border-copper/40 font-semibold',
    rose: 'bg-rose/15 text-rose border border-rose/40 font-semibold',
    slate: 'bg-slate/15 text-slate border border-slate/40 font-semibold',
  };

  return (
    <span className={clsx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs tracking-wider", variants[variant], className)}>
      {children}
    </span>
  );
}
