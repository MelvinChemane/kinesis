import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-gray-200 text-gray-900 border border-gray-300',
    success: 'bg-green-500 text-white border border-green-600 shadow-sm',
    warning: 'bg-amber-500 text-white border border-amber-600 shadow-sm',
    danger: 'bg-red-500 text-white border border-red-600 shadow-sm',
    info: 'bg-blue-500 text-white border border-blue-600 shadow-sm',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
