import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-espresso/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-elevated ${maxWidth} w-full max-h-[90vh] flex flex-col animate-slide-up border border-sand/50`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand/50 flex-shrink-0">
          <h3 className="font-serif text-lg font-semibold text-espresso">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-beige transition-colors"
          >
            <X size={18} className="text-warm-gray" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1 min-h-0">
          {children}
        </div>
      </div>
    </div>
  );
}
