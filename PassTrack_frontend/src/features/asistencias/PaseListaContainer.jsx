import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CalendarCheck2, CheckCircle2, Clock, Save } from 'lucide-react';
import { formatearHorarioResumen } from '../grupos/horarioUtils';
import {
  obtenerAsistenciasHoy,
  obtenerGruposDocente,
  obtenerNominaGrupo,
  registrarPaseLista,
} from './asistenciasService';
import TablaPaseLista from './TablaPaseLista';

function obtenerFechaLocalIso() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export default function PaseListaContainer() {
  const [grupos, setGrupos] = useState([]);
  const [grupoActivoId, setGrupoActivoId] = useState(null);
  const [loadingGrupos, setLoadingGrupos] = useState(true);

  const [alumnos, setAlumnos] = useState([]);
  const [estados, setEstados] = useState({});
  const [yaRegistrado, setYaRegistrado] = useState(false);
  const [loadingNomina, setLoadingNomina] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const fechaHoy = obtenerFechaLocalIso();
  const grupoActivo = grupos.find((g) => g.id === grupoActivoId) || null;
  const tieneClaseHoy = grupoActivo ? grupoActivo.claseHoy !== false : true;

  useEffect(() => {
    let activo = true;
    (async () => {
      setLoadingGrupos(true);
      setError('');
      try {
        const lista = await obtenerGruposDocente();
        if (!activo) return;
        const gruposSeguros = Array.isArray(lista) ? lista : [];
        setGrupos(gruposSeguros);
        if (gruposSeguros.length > 0) {
          setGrupoActivoId(gruposSeguros[0].id);
        }
      } catch (err) {
        if (activo) {
          setError(err?.response?.data?.message || 'No fue posible cargar tus grupos asignados.');
        }
      } finally {
        if (activo) setLoadingGrupos(false);
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  const cargarGrupo = useCallback(async (grupoId) => {
    if (!grupoId) return;
    setLoadingNomina(true);
    setError('');
    setMensaje('');
    try {
      const [nomina, asistenciasHoy] = await Promise.all([
        obtenerNominaGrupo(grupoId),
        obtenerAsistenciasHoy(grupoId),
      ]);

      const listaNomina = Array.isArray(nomina) ? nomina : [];
      const listaHoy = Array.isArray(asistenciasHoy) ? asistenciasHoy : [];
      setAlumnos(listaNomina);

      if (listaHoy.length > 0) {
        const mapaExistente = {};
        listaHoy.forEach((registro) => {
          mapaExistente[registro.alumnoId] = registro.estado;
        });
        setEstados(mapaExistente);
        setYaRegistrado(true);
      } else {
        // Preselección optimista en PRESENTE (P-01)
        const mapaInicial = {};
        listaNomina.forEach((ins) => {
          mapaInicial[ins.alumnoId] = 'PRESENTE';
        });
        setEstados(mapaInicial);
        setYaRegistrado(false);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'No fue posible cargar la nómina del grupo.');
    } finally {
      setLoadingNomina(false);
    }
  }, []);

  useEffect(() => {
    if (grupoActivoId) {
      cargarGrupo(grupoActivoId);
    }
  }, [grupoActivoId, cargarGrupo]);

  const handleCambiarEstado = (alumnoId, nuevoEstado) => {
    if (yaRegistrado) return;
    setEstados((prev) => ({ ...prev, [alumnoId]: nuevoEstado }));
  };

  const handleGuardar = async () => {
    if (!grupoActivoId || !alumnos.length || yaRegistrado || !tieneClaseHoy) return;
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      const lista = alumnos.map((ins) => ({
        alumnoId: ins.alumnoId,
        estado: estados[ins.alumnoId] || 'PRESENTE',
      }));
      await registrarPaseLista(grupoActivoId, { fecha: fechaHoy, lista });
      setYaRegistrado(true);
      setMensaje('Pase de lista registrado exitosamente.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Ocurrió un error al guardar el pase de lista.');
    } finally {
      setGuardando(false);
    }
  };

  const resumenConteo = alumnos.reduce(
    (acc, ins) => {
      const est = estados[ins.alumnoId] || 'PRESENTE';
      if (est === 'PRESENTE') acc.presentes += 1;
      else if (est === 'RETARDO') acc.retardos += 1;
      else if (est === 'FALTA') acc.faltas += 1;
      else if (est === 'JUSTIFICADO') acc.justificados += 1;
      return acc;
    },
    { presentes: 0, retardos: 0, faltas: 0, justificados: 0 },
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Pase de Lista del Día
          </h1>
          <p className="mt-1 text-sm text-slate-600 inline-flex items-center gap-1.5">
            <CalendarCheck2 className="w-4 h-4 text-sky-600" aria-hidden="true" />
            Fecha de sesión: <span className="font-medium text-slate-900">{fechaHoy}</span>
          </p>
        </div>

        {grupoActivoId && alumnos.length > 0 && (
          <button
            type="button"
            disabled={yaRegistrado || !tieneClaseHoy || guardando || loadingNomina}
            onClick={handleGuardar}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {guardando
              ? 'Guardando...'
              : yaRegistrado
                ? 'Pase ya registrado'
                : !tieneClaseHoy
                  ? 'Sin clase hoy'
                  : 'Guardar pase de lista'}
          </button>
        )}
      </div>

      {loadingGrupos ? (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 text-sm text-slate-500">
          Cargando tus grupos...
        </div>
      ) : !grupos.length ? (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 text-sm text-slate-600">
          No tienes grupos asignados actualmente. Contacta a Dirección para la asignación de grupos.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Mis grupos asignados">
            {grupos.map((g) => {
              const activo = g.id === grupoActivoId;
              const tocaHoy = g.claseHoy !== false;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={activo}
                  onClick={() => setGrupoActivoId(g.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                    activo
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    <span className="font-semibold">{g.clave}</span> · {g.nombre}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      tocaHoy
                        ? activo
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : activo
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {tocaHoy ? 'Hoy' : 'Sin clase'}
                  </span>
                </button>
              );
            })}
          </div>

          {grupoActivo && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-sm">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
                <span>Horario del grupo:</span>
                <span className="font-medium text-slate-900">
                  {formatearHorarioResumen(grupoActivo)}
                </span>
              </span>
            </div>
          )}

          {!tieneClaseHoy && !yaRegistrado && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Hoy no corresponde pase de lista para este grupo según su horario configurado (
              {formatearHorarioResumen(grupoActivo)}).
            </div>
          )}

          {yaRegistrado && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              El pase de lista de hoy para este grupo ya fue registrado y está en modo solo lectura.
            </div>
          )}

          {mensaje && (
            <div
              role="status"
              className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {mensaje}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          {!loadingNomina && alumnos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Presentes</p>
                <p className="mt-0.5 text-xl font-bold text-emerald-600 tabular-nums">
                  {resumenConteo.presentes}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Retardos</p>
                <p className="mt-0.5 text-xl font-bold text-amber-600 tabular-nums">
                  {resumenConteo.retardos}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Faltas</p>
                <p className="mt-0.5 text-xl font-bold text-rose-600 tabular-nums">
                  {resumenConteo.faltas}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <p className="text-xs font-medium text-slate-500">Justificados</p>
                <p className="mt-0.5 text-xl font-bold text-sky-600 tabular-nums">
                  {resumenConteo.justificados}
                </p>
              </div>
            </div>
          )}

          <TablaPaseLista
            alumnos={alumnos}
            estados={estados}
            yaRegistrado={yaRegistrado || !tieneClaseHoy}
            loading={loadingNomina}
            onCambiarEstado={handleCambiarEstado}
          />
        </>
      )}
    </div>
  );
}
