import { clsx } from 'clsx';
import { ActivityIcon } from './Icons';

export default function EmptyState({ icon: Icon = ActivityIcon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-surface border border-default rounded-lg">
      <div className="w-16 h-16 mb-4 rounded-full bg-surface-hover flex items-center justify-center text-sage">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-display font-medium text-ink mb-2">{title}</h3>
      {description && <p className="text-slate mb-6 max-w-sm">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
