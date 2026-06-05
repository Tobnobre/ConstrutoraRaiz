import React from 'react';

// Tipagem genérica para aceitar qualquer conteúdo dentro do Card
interface BaseProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: BaseProps) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }: BaseProps) {
  return (
    <div className={`p-5 border-b border-gray-100 bg-gray-50/50 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }: BaseProps) {
  return (
    <h3 className={`text-lg font-semibold text-gray-800 ${className}`}>
      {children}
    </h3>
  );
}

export function CardContent({ children, className = '' }: BaseProps) {
  return (
    <div className={`p-5 ${className}`}>
      {children}
    </div>
  );
}