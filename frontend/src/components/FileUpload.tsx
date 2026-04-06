import React, { useEffect, useId, useRef, useState } from 'react';

const MAX_BYTES = 5 * 1024 * 1024;

type FileUploadProps = {
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  describedBy?: string;
};

export const FileUpload = ({
  file,
  onChange,
  error,
  describedBy,
}: FileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalError, setInternalError] = useState<string | undefined>();
  const errorId = useId();
  const displayError = error ?? internalError;
  const hasError = Boolean(displayError);

  useEffect(() => {
    if (!file) setInternalError(undefined);
  }, [file]);
  const describedByIds = [describedBy, hasError ? errorId : '']
    .filter(Boolean)
    .join(' ');

  const handlePick = () => inputRef.current?.click();

  const handleFile = (list: FileList | null) => {
    setInternalError(undefined);
    const next = list?.[0] ?? null;
    if (!next) {
      onChange(null);
      return;
    }
    const lower = next.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      setInternalError('Solo se admiten archivos PDF o DOCX.');
      onChange(null);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (next.size > MAX_BYTES) {
      setInternalError('El archivo supera el tamaño máximo de 5 MB.');
      onChange(null);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    onChange(next);
  };

  const borderClass = hasError
    ? 'border-red-400 bg-red-50/30'
    : 'border-slate-300 bg-white hover:border-indigo-300 hover:bg-slate-50/80';

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="sr-only"
        onChange={(e) => handleFile(e.target.files)}
        aria-describedby={describedByIds || undefined}
      />
      {!file ? (
        <button
          type="button"
          onClick={handlePick}
          className={`flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${borderClass}`}
        >
          <span className="text-sm font-medium text-slate-700">
            Haz clic para seleccionar tu CV
          </span>
          <span className="mt-2 text-xs text-slate-500">
            PDF o DOCX · tamaño máximo 5&nbsp;MB
          </span>
        </button>
      ) : (
        <div
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 ${
            hasError ? 'border-red-400 bg-red-50/30' : 'border-slate-200 bg-white'
          }`}
        >
          <span className="truncate text-sm text-slate-800">{file.name}</span>
          <button
            type="button"
            onClick={() => {
              setInternalError(undefined);
              onChange(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Quitar
          </button>
        </div>
      )}
      {hasError ? (
        <p id={errorId} className="mt-1.5 text-sm text-red-600" role="alert">
          {displayError}
        </p>
      ) : null}
    </div>
  );
};
