import { CheckCircle2, Eye } from 'lucide-react';

export default function TablaJustificantesPendientes({
  justificantes,
  loading,
  onRevisar,
}) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 text-center text-sm text-slate-500">
        Cargando solicitudes pendientes...
      </div>
    );
  }

  if (!justificantes.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-10 text-center flex flex-col items-center gap-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-slate-900">Bandeja al día</p>
        <p className="text-xs text-slate-500">
          No hay solicitudes de justificante pendientes por dictaminar.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Alumno
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Grupo
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Fecha falta
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Motivo
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                Acción
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {justificantes.map((j) => (
              <tr key={j.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900">{j.alumnoNombre}</td>
                <td className="px-4 py-3 text-slate-600">
                  <span className="font-semibold text-slate-800">{j.grupoClave}</span> ·{' '}
                  {j.grupoNombre}
                </td>
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{j.fechaAsistencia}</td>
                <td className="px-4 py-3 text-slate-600">
                  <div className="max-w-xs truncate" title={j.motivo}>
                    {j.motivo}
                  </div>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onRevisar(j)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap hover:bg-sky-700 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Revisar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
