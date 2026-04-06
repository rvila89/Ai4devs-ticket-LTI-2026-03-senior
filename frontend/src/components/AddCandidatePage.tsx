import React, { useCallback, useState } from 'react';
import { CandidateForm } from './CandidateForm';
import { Toast } from './Toast';
import type { ToastVariant } from './Toast';

type AddCandidatePageProps = {
  onBack: () => void;
};

export const AddCandidatePage = ({ onBack }: AddCandidatePageProps) => {
  const [toast, setToast] = useState<{
    message: string;
    variant: ToastVariant;
  } | null>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const showToast = useCallback((message: string, variant: ToastVariant) => {
    setToast({ message, variant });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      {toast ? (
        <Toast
          message={toast.message}
          variant={toast.variant}
          onDismiss={dismissToast}
        />
      ) : null}

      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 text-sm font-medium text-slate-600 transition hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded"
        >
          ← Volver al panel
        </button>

        <header className="mb-10">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Añadir candidato
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Completa los datos del candidato, su formación y experiencia. Puedes
            adjuntar un CV en PDF o DOCX.
          </p>
        </header>

        <CandidateForm onShowToast={showToast} />
      </div>
    </div>
  );
};
