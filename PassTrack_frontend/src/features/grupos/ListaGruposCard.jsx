import { Clock, GraduationCap, UserPlus, Users } from 'lucide-react';
import { formatearHorarioResumen } from './horarioUtils';

export default function ListaGruposCard({
  grupos,
  loading,
  onGestionarAlumnos,
  onConfigurarHorario,
}) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 text-center text-sm text-slate-500">
        Cargando grupos académicos...
      </div>
    );
  }

  if (!grupos.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 text-center text-sm text-slate-500">
        Aún no hay grupos registrados. Cree el primer grupo asignando un docente titular.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {grupos.map((grupo) => (
        <article
          key={grupo.id}
          className="bg-white border border-slate-200 rounded-xl shadow-sm hover:border-sky-200 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700 border border-sky-200 truncate">
                {grupo.clave}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 shrink-0 whitespace-nowrap">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                {grupo.totalAlumnos} {grupo.totalAlumnos === 1 ? 'alumno' : 'alumnos'}
              </span>
            </div>

            <h3 className="text-base font-semibold text-slate-900 break-words">{grupo.nombre}</h3>

            <p className="flex items-center gap-1.5 text-xs text-slate-600 min-w-0">
              <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="shrink-0">Titular:</span>
              <span className="font-medium text-slate-800 truncate">{grupo.docenteNombre}</span>
            </p>

            <p className="flex items-center gap-1.5 text-xs text-slate-600 min-w-0">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="truncate">{formatearHorarioResumen(grupo)}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => onGestionarAlumnos(grupo)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Alumnos
            </button>
            <button
              type="button"
              onClick={() => onConfigurarHorario(grupo)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Horario
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
