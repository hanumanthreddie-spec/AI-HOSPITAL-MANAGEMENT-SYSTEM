import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function Card({ children, className, title, footer }) {
  return (
    <div className={twMerge(clsx("bg-surface border border-default rounded-lg overflow-hidden flex flex-col", className))}>
      {title && (
        <div className="px-6 py-4 border-b border-default">
          <h3 className="font-semibold text-ink text-lg">{title}</h3>
        </div>
      )}
      <div className="p-6 flex-1">
        {children}
      </div>
      {footer && (
        <div className="px-6 py-4 border-t border-default bg-surface-hover">
          {footer}
        </div>
      )}
    </div>
  );
}
