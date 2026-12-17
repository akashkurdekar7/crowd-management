interface LoaderProps {
  label?: string;
  fullScreen?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function AppLoader({ label = 'Loading...', fullScreen = false, size = 'md' }: LoaderProps) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-[3px]',
    lg: 'h-10 w-10 border-4',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-3 ${fullScreen ? 'min-h-screen' : 'min-h-40'}`}
    >
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-teal-600 border-t-transparent ${sizeClasses[size]}`}
      />

      <span className="text-sm font-medium text-slate-500">{label}</span>
    </div>
  );
}
