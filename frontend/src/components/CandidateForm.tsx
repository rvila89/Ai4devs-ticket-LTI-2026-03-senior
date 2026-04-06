import React, { useCallback, useId, useState } from 'react';
import { EducationFields } from './EducationFields';
import { WorkExperienceFields } from './WorkExperienceFields';
import { FileUpload } from './FileUpload';
import type { EducationEntry, WorkExperienceEntry } from '../types/candidate-form';
import type { ToastVariant } from './Toast';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\-\s\d]*$/;
const MAX_CV_BYTES = 5 * 1024 * 1024;

type ApiErrorBody = {
  success?: boolean;
  error?: {
    message?: string;
    details?: Array<{ path?: string; msg?: unknown }>;
  };
};

const stripIds = (
  list: EducationEntry[],
): Array<Omit<EducationEntry, 'id'>> =>
  list.map(({ institution, degree, startDate, endDate }) => ({
    institution,
    degree,
    startDate,
    endDate,
  }));

const stripWorkIds = (
  list: WorkExperienceEntry[],
): Array<Omit<WorkExperienceEntry, 'id'>> =>
  list.map(
    ({ company, position, startDate, endDate, description }) => ({
      company,
      position,
      startDate,
      endDate,
      description,
    }),
  );

type CandidateFormProps = {
  onShowToast: (message: string, variant: ToastVariant) => void;
};

export const CandidateForm = ({ onShowToast }: CandidateFormProps) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperienceEntry[]>(
    [],
  );
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const errFirst = fieldErrors.firstName;
  const errLast = fieldErrors.lastName;
  const errEmail = fieldErrors.email;
  const errPhone = fieldErrors.phone;
  const errCv = fieldErrors.cv;

  const idFirst = useId();
  const idLast = useId();
  const idEmail = useId();
  const idPhone = useId();
  const idAddress = useId();
  const idCv = useId();

  const resetForm = useCallback(() => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setEducation([]);
    setWorkExperience([]);
    setCvFile(null);
    setFieldErrors({});
  }, []);

  const validateClient = (): boolean => {
    const next: Record<string, string> = {};
    const fn = firstName.trim();
    const ln = lastName.trim();
    const em = email.trim();

    if (!fn) next.firstName = 'El nombre es obligatorio.';
    if (!ln) next.lastName = 'Los apellidos son obligatorios.';
    if (!em) next.email = 'El correo electrónico es obligatorio.';
    else if (!EMAIL_RE.test(em))
      next.email = 'Introduce un correo electrónico válido.';

    const ph = phone.trim();
    if (ph && !PHONE_RE.test(ph)) {
      next.phone =
        'El teléfono solo puede incluir dígitos, espacios, guiones, + y paréntesis.';
    }

    if (cvFile) {
      const lower = cvFile.name.toLowerCase();
      if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
        next.cv = 'Solo se admiten archivos PDF o DOCX.';
      } else if (cvFile.size > MAX_CV_BYTES) {
        next.cv = 'El archivo supera el tamaño máximo de 5 MB.';
      }
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const applyServerErrors = (body: ApiErrorBody) => {
    const details = body.error?.details;
    if (!details?.length) return;
    const next: Record<string, string> = {};
    for (const d of details) {
      const path = d.path;
      const msg =
        typeof d.msg === 'string' ? d.msg : 'Revisa este campo.';
      if (path && ['firstName', 'lastName', 'email', 'phone', 'address'].includes(path)) {
        next[path] = msg;
      }
    }
    setFieldErrors((prev) => ({ ...prev, ...next }));
  };

  const buildToastFromValidation = (body: ApiErrorBody): string => {
    const details = body.error?.details;
    if (details?.length) {
      const msgs = details
        .map((d) => (typeof d.msg === 'string' ? d.msg : null))
        .filter(Boolean) as string[];
      if (msgs.length) return msgs.join(' ');
    }
    return body.error?.message ?? 'La validación ha fallado.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateClient()) return;

    const baseUrl = process.env.REACT_APP_API_URL?.replace(/\/$/, '');
    if (!baseUrl) {
      onShowToast(
        'Falta la variable REACT_APP_API_URL. Configura la URL del backend.',
        'error',
      );
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    const formData = new FormData();
    formData.append('firstName', firstName.trim());
    formData.append('lastName', lastName.trim());
    formData.append('email', email.trim());
    const ph = phone.trim();
    if (ph) formData.append('phone', ph);
    const addr = address.trim();
    if (addr) formData.append('address', addr);
    formData.append('education', JSON.stringify(stripIds(education)));
    formData.append(
      'workExperience',
      JSON.stringify(stripWorkIds(workExperience)),
    );
    if (cvFile) formData.append('cv', cvFile);

    const url = `${baseUrl}/api/candidates`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      let json: ApiErrorBody | null = null;
      try {
        json = (await res.json()) as ApiErrorBody;
      } catch {
        json = null;
      }

      if (res.status === 201) {
        onShowToast('Candidato añadido correctamente', 'success');
        resetForm();
        return;
      }

      if (res.status === 400) {
        if (json) applyServerErrors(json);
        onShowToast(buildToastFromValidation(json ?? {}), 'error');
        return;
      }

      if (res.status === 409) {
        onShowToast('Ya existe un candidato con este email', 'error');
        return;
      }

      onShowToast(
        'Error de conexión. Por favor, inténtalo de nuevo más tarde.',
        'error',
      );
    } catch {
      onShowToast(
        'Error de conexión. Por favor, inténtalo de nuevo más tarde.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase =
    'w-full rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
  const inputOk = 'border-slate-200 focus:border-indigo-500';
  const inputErr = 'border-red-500 focus:border-red-500 focus:ring-red-500/20';

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-lg font-semibold text-slate-900">
          Información personal
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor={idFirst}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Nombre{' '}
              <span className="text-red-500" aria-hidden>
                *
              </span>
            </label>
            <input
              id={idFirst}
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              aria-invalid={Boolean(errFirst)}
              aria-describedby={errFirst ? `${idFirst}-err` : undefined}
              className={`${inputBase} ${errFirst ? inputErr : inputOk}`}
            />
            {errFirst ? (
              <p id={`${idFirst}-err`} className="mt-1 text-sm text-red-600">
                {errFirst}
              </p>
            ) : null}
          </div>
          <div>
            <label
              htmlFor={idLast}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Apellidos{' '}
              <span className="text-red-500" aria-hidden>
                *
              </span>
            </label>
            <input
              id={idLast}
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              aria-invalid={Boolean(errLast)}
              aria-describedby={errLast ? `${idLast}-err` : undefined}
              className={`${inputBase} ${errLast ? inputErr : inputOk}`}
            />
            {errLast ? (
              <p id={`${idLast}-err`} className="mt-1 text-sm text-red-600">
                {errLast}
              </p>
            ) : null}
          </div>
          <div>
            <label
              htmlFor={idEmail}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Correo electrónico{' '}
              <span className="text-red-500" aria-hidden>
                *
              </span>
            </label>
            <input
              id={idEmail}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errEmail)}
              aria-describedby={errEmail ? `${idEmail}-err` : undefined}
              className={`${inputBase} ${errEmail ? inputErr : inputOk}`}
            />
            {errEmail ? (
              <p id={`${idEmail}-err`} className="mt-1 text-sm text-red-600">
                {errEmail}
              </p>
            ) : null}
          </div>
          <div>
            <label
              htmlFor={idPhone}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Teléfono
            </label>
            <input
              id={idPhone}
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={Boolean(errPhone)}
              aria-describedby={errPhone ? `${idPhone}-err` : undefined}
              className={`${inputBase} ${errPhone ? inputErr : inputOk}`}
            />
            {errPhone ? (
              <p id={`${idPhone}-err`} className="mt-1 text-sm text-red-600">
                {errPhone}
              </p>
            ) : null}
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor={idAddress}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Dirección
            </label>
            <input
              id={idAddress}
              type="text"
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={
                fieldErrors.address ? `${idAddress}-err` : undefined
              }
              className={`${inputBase} ${
                fieldErrors.address ? inputErr : inputOk
              }`}
            />
            {fieldErrors.address ? (
              <p
                id={`${idAddress}-err`}
                className="mt-1 text-sm text-red-600"
              >
                {fieldErrors.address}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <EducationFields entries={education} onChange={setEducation} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <WorkExperienceFields
          entries={workExperience}
          onChange={setWorkExperience}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold text-slate-900">
          Documentos
        </h2>
        <p id={`${idCv}-hint`} className="mb-4 text-sm text-slate-500">
          Curriculum vitae (opcional)
        </p>
        <FileUpload
          file={cvFile}
          onChange={(f) => {
            setCvFile(f);
            setFieldErrors((prev) => {
              const next = { ...prev };
              delete next.cv;
              return next;
            });
          }}
          error={errCv}
          describedBy={`${idCv}-hint`}
        />
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Guardando...' : 'Guardar Candidato'}
        </button>
      </div>
    </form>
  );
};
