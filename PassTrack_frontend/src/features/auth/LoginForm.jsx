import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  Eye,
  EyeOff,
  FileCheck2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import PassTrackLogo from '../../components/PassTrackLogo';

const HIGHLIGHTS = [
  {
    icon: CalendarCheck2,
    title: 'Pase de lista en tiempo real',
    desc: 'Registro diario optimizado por grupo con validación de titularidad.',
  },
  {
    icon: FileCheck2,
    title: 'Justificantes digitales',
    desc: 'Carga de comprobantes PDF o imagen y dictamen directo por Dirección.',
  },
  {
    icon: ShieldCheck,
    title: 'Seguridad de mínimo privilegio',
    desc: 'Control estricto por rol (Director, Docente y Alumno) con JWT.',
  },
];

export default function LoginForm({
  email,
  password,
  error,
  isSubmitting,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}) {
  const [mostrarPassword, setMostrarPassword] = useState(false);

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Panel izquierdo corporativo (solo desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 relative overflow-hidden bg-slate-900 text-white flex-col justify-between p-10 xl:p-12">
        <div
          className="pointer-events-none absolute inset-0 bg-tech-grid opacity-80"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-sky-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-600/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <PassTrackLogo className="w-10 h-10" showWordmark dark />
          <p className="mt-2 text-xs font-medium uppercase tracking-widest text-sky-400">
            Plataforma de Control Escolar
          </p>
        </div>

        <div className="relative z-10 space-y-8 my-auto py-10">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold tracking-tight text-white leading-tight">
              Gestión académica de asistencias sin fricción.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Centraliza el pase de lista, el seguimiento porcentual por materia y la resolución de
              justificantes médicos en un entorno seguro.
            </p>
          </div>

          <ul className="space-y-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-400/25 text-sky-300">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          PassTrack · Sistema Institucional de Control Escolar
        </p>
      </aside>

      {/* Panel derecho: formulario */}
      <section className="lg:col-span-7 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-sm p-7 sm:p-9">
            <header className="mb-7">
              <div className="flex items-center gap-3 mb-5">
                <PassTrackLogo className="w-12 h-12 shadow-sm rounded-xl" />
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-sky-600">
                    Control Escolar
                  </span>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 leading-none mt-0.5">
                    Pass<span className="text-sky-600">Track</span>
                  </h1>
                </div>
              </div>
              <p className="text-sm text-slate-600">
                Inicia sesión con tu cuenta institucional para acceder a tu panel.
              </p>
            </header>

            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Correo institucional
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="usuario@passtrack.edu"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="password"
                    name="password"
                    type={mostrarPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((v) => !v)}
                    disabled={isSubmitting}
                    aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    {mostrarPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-600/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
              >
                {isSubmitting ? (
                  'Verificando credenciales...'
                ) : (
                  <>
                    Iniciar sesión
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-xs text-slate-500">
            Acceso exclusivo para personal docente, administrativo y estudiantes registrados.
          </p>
        </div>
      </section>
    </main>
  );
}
