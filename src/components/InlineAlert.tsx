import React from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export type InlineAlertTone = 'danger' | 'warning' | 'success' | 'info';

const toneClassName: Record<InlineAlertTone, string> = {
  danger: 'bg-danger-weak border-danger-weak text-danger',
  warning: 'bg-warning-weak border-warning-weak text-warning',
  success: 'bg-success-weak border-success-weak text-success',
  info: 'bg-tertiary border-weak text-primary',
};

const ToneIcon: Record<InlineAlertTone, typeof AlertTriangle> = {
  danger: AlertTriangle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

type InlineAlertProps = {
  tone?: InlineAlertTone;
  title: React.ReactNode;
  children?: React.ReactNode;
  /** Hide the leading icon (e.g. compact count banners). */
  icon?: boolean;
  className?: string;
};

/** Status box for warnings, errors and results inside pages, sheets and forms. */
export function InlineAlert({
  tone = 'danger',
  title,
  children,
  icon = true,
  className = '',
}: InlineAlertProps) {
  const Icon = ToneIcon[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-sm border p-3 ${toneClassName[tone]} ${className}`.trim()}
    >
      {icon ? <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : null}
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        {children ? <div className="mt-1 text-xs text-secondary">{children}</div> : null}
      </div>
    </div>
  );
}
