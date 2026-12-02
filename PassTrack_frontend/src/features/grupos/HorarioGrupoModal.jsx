import { useEffect, useState } from 'react';
import { Clock, X } from 'lucide-react';
import { DIAS_SEMANA, formatearHoraCorta } from './horarioUtils';

export default function HorarioGrupoModal({ grupo, submitting, apiError, onGuardar, onClose }) {
  const [diasSeleccionados, setDiasSeleccionados] = useState([]);
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (grupo) {
      setDiasSeleccionados(Array.isArray(grupo.diasClase) ? grupo.diasClase : []);
      setHoraInicio(formatearHoraCorta(grupo.horaInicio));
      setHoraFin(formatearHoraCorta(grupo.horaFin));
      setLocalError('');
    }
  }, [grupo]);

  if (!grupo) return null;

  const toggleDia = (codigo) => {
    setDiasSeleccionados((prev) =>
      prev.includes(codigo) ? prev.filter((d) => d !== codigo) : [...prev, codigo],
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLocalError('');

    if ((horaInicio && !horaFin) || (!horaInicio && horaFin)) {
      setLocalError('Debe indicar tanto la hora de inicio como la hora de fin.');
      return;
    }
    if (horaInicio && horaFin && horaInicio >= horaFin) {
      setLocalError('La hora de inicio debe ser anterior a la hora de fin.');
      return;
    }

    onGuardar(grupo.id, {
      diasClase: diasSeleccionados,
      horaInicio: horaInicio || null,
      horaFin: horaFin || null,
    });
  };

  const errorVisible = localError || apiError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-horario-titulo"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h2 id="modal-horario-titulo" className="text-base font-semibold text-slate-900">
              Configurar horario
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {grupo.clave} · {grupo.nombre}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorVisible && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              {errorVisible}
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Días de clase (dejar vacío para permitir cualquier día)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DIAS_SEMANA.map((dia) => {
                const activo = diasSeleccionados.includes(dia.codigo);
                return (
                  <button
                    key={dia.codigo}
                    type="button"
                    disabled={submitting}
                    onClick={() => toggleDia(dia.codigo)}
                    aria-pressed={activo}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activo
                        ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {dia.etiqueta}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="modal-hora-inicio" className="block text-xs font-medium text-slate-700">
                Hora inicio
              </label>
              <input
                id="modal-hora-inicio"
                type="time"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                disabled={submitting}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
              />
            </div>
            <div>
              <label htmlFor="modal-hora-fin" className="block text-xs font-medium text-slate-700">
                Hora fin
              </label>
              <input
                id="modal-hora-fin"
                type="time"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                disabled={submitting}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-60"
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {submitting ? 'Guardando...' : 'Guardar horario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
