
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: 'blue' | 'red' | 'pink' | 'emerald' | 'orange';
}

const variantClasses = {
  blue: 'bg-blue-600',
  red: 'bg-red-600',
  pink: 'bg-pink-600',
  emerald: 'bg-emerald-600',
  orange: 'bg-orange-600'
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, subtitle, children, footer, variant = 'blue' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center z-[100] p-0 sm:p-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-t-[45px] sm:rounded-[45px] w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-full sm:zoom-in-95 duration-500">
        <div className={`p-8 border-b flex justify-between items-center text-white relative ${variantClasses[variant]}`}>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/20 rounded-full sm:hidden"></div>
          <div>
            <h2 className="text-xl font-black tracking-tight">{title}</h2>
            {subtitle && <p className="text-[10px] text-white/70 font-bold uppercase mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="bg-white/20 p-2.5 rounded-2xl hover:bg-white/30 transition-all active:scale-90">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-8 overflow-y-auto flex-1 space-y-6 scrollbar-hide">
          {children}
        </div>

        {footer && (
          <div className="p-8 bg-gray-50 border-t">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
