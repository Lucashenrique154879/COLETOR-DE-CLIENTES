import React from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  onClose: () => void;
  children: React.ReactNode;
  /** Tailwind max-width class of the dialog */
  maxWidthClass?: string;
  /** Extra classes for the dialog container */
  className?: string;
  /** Renders the floating close button in the top-right corner */
  showCloseButton?: boolean;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
  className = 'p-6 space-y-5 my-8',
  showCloseButton = true
}) => (
  <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
    <div
      className={`bg-slate-900 border border-slate-800 rounded-3xl w-full shadow-2xl relative ${maxWidthClass} ${className}`}
    >
      {showCloseButton && (
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-100 bg-slate-800/60 hover:bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}
      {children}
    </div>
  </div>
);
