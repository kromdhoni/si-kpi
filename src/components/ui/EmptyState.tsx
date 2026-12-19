import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ icon: Icon, title, description, action, className = '' }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold/25 bg-surface-dark/60 px-5 py-8 text-center ${className}`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 text-gold">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <p className="mt-3 text-base font-bold text-primary">{title}</p>
      {description ? <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
