import React, { useState } from 'react';
import { AddCandidatePage } from './components/AddCandidatePage';

const Dashboard = ({ onAddCandidate }: { onAddCandidate: () => void }) => (
  <div className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            ATS — Reclutamiento
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Panel principal del reclutador
          </p>
        </div>
        <button
          type="button"
          onClick={onAddCandidate}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Añadir Candidato
        </button>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm text-slate-600">
          Desde aquí podrás gestionar candidatos. Usa el botón «Añadir
          Candidato» para registrar una nueva ficha.
        </p>
      </div>
    </main>
  </div>
);

const App = () => {
  const [view, setView] = useState<'dashboard' | 'add'>('dashboard');

  if (view === 'add') {
    return <AddCandidatePage onBack={() => setView('dashboard')} />;
  }

  return <Dashboard onAddCandidate={() => setView('add')} />;
};

export default App;
