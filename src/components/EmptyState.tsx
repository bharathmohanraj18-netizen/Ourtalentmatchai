import { Upload, Database } from 'lucide-react';
import type { PageId } from '../types';

interface EmptyStateProps {
  title: string;
  description: string;
  onNavigate: (page: PageId) => void;
  onSwitchToDemo?: () => void;
}

export function EmptyState({
  title,
  description,
  onNavigate,
  onSwitchToDemo,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-[#57303D] bg-[#321923] px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-[#57303D] bg-[#25121A] text-[#FF6B6B]">
        <Upload className="h-5 w-5" />
      </div>
      <h3 className="font-display text-lg font-semibold text-[#FFF1F2]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#D6BFC5]">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('upload')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-4 py-2 text-sm font-medium text-[#FFF1F2] transition-colors hover:bg-[#B91C32] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="h-4 w-4" />
          Upload Resume
        </button>
        {onSwitchToDemo && (
          <button
            type="button"
            onClick={onSwitchToDemo}
            className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-4 py-2 text-sm font-medium text-[#FFF1F2] transition-colors hover:border-[#E63946]/60 hover:bg-[#650D1B]/40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="h-4 w-4 text-[#FF6B6B]" />
            Explore Synthetic Demo Data
          </button>
        )}
      </div>
    </div>
  );
}
