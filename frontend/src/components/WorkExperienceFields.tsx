import React from 'react';
import { createEntryId } from '../lib/id';
import type { WorkExperienceEntry } from '../types/candidate-form';

const newEntry = (): WorkExperienceEntry => ({
  id: createEntryId(),
  company: '',
  position: '',
  startDate: '',
  endDate: '',
  description: '',
});

type WorkExperienceFieldsProps = {
  entries: WorkExperienceEntry[];
  onChange: (entries: WorkExperienceEntry[]) => void;
};

export const WorkExperienceFields = ({
  entries,
  onChange,
}: WorkExperienceFieldsProps) => {
  const update = (
    id: string,
    patch: Partial<Omit<WorkExperienceEntry, 'id'>>,
  ) => {
    onChange(
      entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    );
  };

  const remove = (id: string) => {
    onChange(entries.filter((e) => e.id !== id));
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-base font-semibold text-slate-900">
          Experiencia laboral
        </h3>
        <button
          type="button"
          onClick={() => onChange([...entries, newEntry()])}
          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Añadir experiencia
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 py-8 text-center text-sm text-slate-500">
          No hay experiencias laborales registradas. Usa «Añadir experiencia»
          para añadir puestos anteriores.
        </p>
      ) : (
        <ul className="space-y-4">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => remove(entry.id)}
                  className="rounded text-sm font-medium text-red-600 transition hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                >
                  Eliminar
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor={`work-co-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Empresa
                  </label>
                  <input
                    id={`work-co-${entry.id}`}
                    type="text"
                    value={entry.company}
                    onChange={(e) =>
                      update(entry.id, { company: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Nombre de la empresa"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`work-pos-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Puesto
                  </label>
                  <input
                    id={`work-pos-${entry.id}`}
                    type="text"
                    value={entry.position}
                    onChange={(e) =>
                      update(entry.id, { position: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Cargo desempeñado"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`work-start-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Fecha inicio
                  </label>
                  <input
                    id={`work-start-${entry.id}`}
                    type="date"
                    value={entry.startDate}
                    onChange={(e) =>
                      update(entry.id, { startDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`work-end-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Fecha fin
                  </label>
                  <input
                    id={`work-end-${entry.id}`}
                    type="date"
                    value={entry.endDate}
                    onChange={(e) =>
                      update(entry.id, { endDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div className="md:col-span-2">
                  <label
                    htmlFor={`work-desc-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Descripción
                  </label>
                  <textarea
                    id={`work-desc-${entry.id}`}
                    rows={4}
                    value={entry.description}
                    onChange={(e) =>
                      update(entry.id, { description: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Responsabilidades y logros relevantes"
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
