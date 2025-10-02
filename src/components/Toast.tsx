'use client';

import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'error' | 'success';
  onClose: () => void;
}

export default function Toast({ message, type = 'error', onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div
        className={`rounded-xl shadow-lg p-4 flex items-center gap-3 ${
          type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
        } text-white min-w-[300px]`}
      >
        {type === 'error' ? (
          <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-red-500 font-bold">
            !
          </div>
        ) : (
          <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-emerald-500 font-bold">
            ✓
          </div>
        )}
        <p className="flex-1 text-sm font-medium">{message}</p>
        <button onClick={onClose} className="text-white hover:text-gray-200">
          ✕
        </button>
      </div>
    </div>
  );
}