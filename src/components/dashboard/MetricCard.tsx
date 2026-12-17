import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

export interface MetricComparison {
  percentage: number | null;
  label: string;
}

interface MetricCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
  comparison?: MetricComparison;
}

export default function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBackground,
  comparison,
}: MetricCardProps) {
  // Normalize undefined to null.
  const percentage = comparison?.percentage ?? null;

  const ComparisonIcon =
    percentage === null ? Minus : percentage > 0 ? ArrowUpRight : percentage < 0 ? ArrowDownRight : Minus;

  const comparisonText =
    percentage === null
      ? (comparison?.label ?? '')
      : `${Math.abs(percentage).toFixed(2)}% ${
          percentage > 0 ? 'increase' : percentage < 0 ? 'decrease' : 'change'
        } ${comparison?.label ?? ''}`;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>

          <p className="mt-2 text-xs text-slate-500">{description}</p>

          {comparison && (
            <div
              className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-600"
              aria-label={comparisonText}
            >
              <ComparisonIcon className="h-4 w-4 shrink-0" aria-hidden="true" />

              <span>{comparisonText}</span>
            </div>
          )}
        </div>

        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBackground}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} aria-hidden="true" />
        </div>
      </div>
    </article>
  );
}
