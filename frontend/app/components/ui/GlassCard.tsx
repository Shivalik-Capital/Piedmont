import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function GlassCard({ children, className = '', onClick }: GlassCardProps) {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      onClick={onClick}
      className={`bg-white rounded-2xl border border-[#e4e1da] shadow-sm p-5 sm:p-6 min-w-0 ${
        onClick ? 'cursor-pointer text-left w-full hover:border-[#1d4ed8]/50 transition-colors' : ''
      } ${className}`}
    >
      {children}
    </Component>
  );
}
