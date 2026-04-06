import React, { useEffect, useRef, useState } from 'react';

export type ToastVariant = 'success' | 'error';

type ToastProps = {
  message: string;
  variant: ToastVariant;
  onDismiss: () => void;
};

const variantStyles: Record<
  ToastVariant,
  { panel: string; border: string; text: string }
> = {
  success: {
    panel: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-900',
  },
  error: {
    panel: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-900',
  },
};

export const Toast = ({ message, variant, onDismiss }: ToastProps) => {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    const show = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(show);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(() => onDismissRef.current(), 300);
    }, 5000);
    return () => window.clearTimeout(t);
  }, []);

  const close = () => {
    setExiting(true);
    window.setTimeout(() => onDismissRef.current(), 300);
  };

  const s = variantStyles[variant];

  return (
    <div
      role="alert"
      className={`fixed right-4 top-4 z-50 max-w-sm rounded-lg border shadow-lg transition-all duration-300 ease-out ${s.panel} ${s.border} ${
        visible && !exiting
          ? 'translate-x-0 opacity-100'
          : 'translate-x-4 opacity-0'
      }`}
    >
      <div className={`flex items-start gap-3 px-4 py-3 ${s.text}`}>
        <p className="flex-1 text-sm leading-relaxed">{message}</p>
        <button
          type="button"
          onClick={close}
          className="shrink-0 rounded p-0.5 text-current opacity-70 transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Cerrar notificación"
        >
          ×
        </button>
      </div>
    </div>
  );
};
