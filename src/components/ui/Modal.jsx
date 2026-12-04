import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function Modal({ isOpen = true, onClose, title, children }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />
      {/* Modal Dialog Card */}
      <div className="relative bg-surface text-ink rounded-xl shadow-2xl w-full max-w-lg border border-default flex flex-col max-h-[90vh] z-10 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-default bg-surface-hover/50">
          <h2 className="text-lg font-semibold text-ink font-display">{title}</h2>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate hover:text-ink p-1 rounded-lg hover:bg-surface-hover transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
