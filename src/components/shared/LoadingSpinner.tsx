import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const LoadingSpinner = ({ size = 'md', text }: LoadingSpinnerProps) => {
  const sizeStyles = {
    sm: 24,
    md: 32,
    lg: 48,
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-8">
      <Loader2 size={sizeStyles[size]} className="animate-spin text-blue-500" />
      {text && <p className="text-slate-400 text-sm">{text}</p>}
    </div>
  );
};
