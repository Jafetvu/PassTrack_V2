import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { obtenerUsuariosPorRol } from '../usuarios/usuariosService';
import AsignarAlumnoModal from './AsignarAlumnoModal';
import HorarioGrupoModal from './HorarioGrupoModal';
import { DIAS_SEMANA } from './horarioUtils';
import {
  actualizarHorarioGrupo,
  crearGrupo,
  inscribirAlumnoEnGrupo,
  obtenerGrupos,
  obtenerInscripcionesGrupo,
} from './gruposService';
import ListaGruposCard from './ListaGruposCard';

export default function GruposContainer() {
  const [grupos, setGrupos] = useState([]);
  const [docentes, setDocentes] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [clave, setClave] = useState('');
  const [nombre, setNombre] = useState('');
  const [docenteId, setDocenteId] = useState('');
  const [diasClase, setDiasClase] = useState(['LUN', 'MIE', 'VIE']);
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [formError, setFormError] = useState('');
  const [creandoGrupo, setCreandoGrupo] = useState(false);

  const [grupoSeleccionado, setGrupoSeleccionado] = useState(null);
  const [grupoHorarioEditando, setGrupoHorarioEditando] = useState(null);
  const [guardandoHorario, setGuardandoHorario] = useState(false);
  const [horarioModalError, setHorarioModalError] = useState('');
  const [inscripciones, setInscripciones] = useState([]);
  const [loadingInscripciones, setLoadingInscripciones] = useState(false);
  const [inscribiendo, setInscribiendo] = useState(false);
  const [modalError, setModalError] = useState('');

  const cargarDatosIniciales = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listaGrupos, listaDocentes, listaAlumnos] = await Promise.all([
        obtenerGrupos(),
        obtenerUsuariosPorRol('DOCENTE'),
        obtenerUsuariosPorRol('ALUMNO'),
      ]);
      setGrupos(Array.isArray(listaGrupos) ? listaGrupos : []);
      setDocentes(Array.isArray(listaDocentes) ? listaDocentes : []);
      setAlumnos(Array.isArray(listaAlumnos) ? listaAlumnos : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'No fue posible cargar la información de grupos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatosIniciales();
  }, [cargarDatosIniciales]);

  const handleCrearGrupo = async (event) => {
    event.preventDefault();
    setFormError('');
    setMensaje('');

    if (!clave.trim()) {
      setFormError('La clave del grupo es obligatoria.');
      return;
    }
    if (!nombre.trim()) {
      setFormError('El nombre de la materia o grupo es obligatorio.');
      return;
    }
    if (!docenteId) {
      setFormError('Debe asignar un docente titular.');
      return;
    }
    if ((horaInicio && !horaFin) || (!horaInicio && horaFin)) {
      setFormError('Debe indicar tanto la hora de inicio como la hora de fin.');
      return;
    }
    if (horaInicio && horaFin && horaInicio >= horaFin) {
      setFormError('La hora de inicio debe ser anterior a la hora de fin.');
      return;
    }

    setCreandoGrupo(true);
    try {
      await crearGrupo({
        clave: clave.trim().toUpperCase(),
        nombre: nombre.trim(),
        docenteId: Number(docenteId),
        diasClase,
        horaInicio: horaInicio || null,
        horaFin: horaFin || null,
      });
      setClave('');
      setNombre('');
      setDocenteId('');
      setDiasClase(['LUN', 'MIE', 'VIE']);
      setHoraInicio('');
      setHoraFin('');
      setMensaje('Grupo creado correctamente.');
      await cargarDatosIniciales();
    } catch (err) {
      setFormError(err?.response?.data?.message || 'No se pudo crear el grupo.');
    } finally {
      setCreandoGrupo(false);
    }
  };

  const toggleDiaCrear = (codigo) => {
    setDiasClase((prev) =>
      prev.includes(codigo) ? prev.filter((d) => d !== codigo) : [...prev, codigo],
    );
  };

  const handleGuardarHorario = async (grupoId, payload) => {
    setGuardandoHorario(true);
    setHorarioModalError('');
    setMensaje('');
    try {
      await actualizarHorarioGrupo(grupoId, payload);
      setGrupoHorarioEditando(null);
      setMensaje('Horario del grupo actualizado correctamente.');
      await cargarDatosIniciales();
    } catch (err) {
      setHorarioModalError(err?.response?.data?.message || 'No se pudo actualizar el horario.');
    } finally {
      setGuardandoHorario(false);
    }
  };

  const abrirModalAlumnos = async (grupo) => {
    setGrupoSeleccionado(grupo);
    setModalError('');
    setLoadingInscripciones(true);
    try {
      const lista = await obtenerInscripcionesGrupo(grupo.id);
      setInscripciones(Array.isArray(lista) ? lista : []);
    } catch (err) {
      setModalError(err?.response?.data?.message || 'No se pudieron obtener las inscripciones.');
      setInscripciones([]);
    } finally {
      setLoadingInscripciones(false);
    }
  };

  const alumnosDisponibles = useMemo(() => {
    const idsInscritos = new Set(inscripciones.map((i) => i.alumnoId));
    return alumnos.filter((a) => !idsInscritos.has(a.id));
  }, [alumnos, inscripciones]);

  const handleInscribirAlumno = async (alumnoId) => {
    if (!grupoSeleccionado) return;
    setInscribiendo(true);
    setModalError('');
    try {
      await inscribirAlumnoEnGrupo(grupoSeleccionado.id, alumnoId);
      const [listaActualizada, gruposActualizados] = await Promise.all([
        obtenerInscripcionesGrupo(grupoSeleccionado.id),
        obtenerGrupos(),
      ]);
      setInscripciones(Array.isArray(listaActualizada) ? listaActualizada : []);
      setGrupos(Array.isArray(gruposActualizados) ? gruposActualizados : []);
    } catch (err) {
      setModalError(err?.response?.data?.message || 'No fue posible inscribir al alumno.');
    } finally {
      setInscribiendo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Gestión de Grupos e Inscripciones
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Asigne docentes titulares a nuevos grupos y matricule alumnos activos.
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Crear nuevo grupo</h2>

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleCrearGrupo} className="grid grid-cols-1 md:grid-cols-4 gap-3" noValidate>
          <div className="min-w-0">
            <label htmlFor="grupo-clave" className="block text-xs font-medium text-slate-700">
              Clave
            </label>
            <input
              id="grupo-clave"
              type="text"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              disabled={creandoGrupo}
              placeholder="Ej. MAT-101"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="grupo-nombre" className="block text-xs font-medium text-slate-700">
              Nombre del grupo
            </label>
            <input
              id="grupo-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              disabled={creandoGrupo}
              placeholder="Ej. Cálculo Diferencial"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="grupo-docente" className="block text-xs font-medium text-slate-700">
              Docente titular
            </label>
            <select
              id="grupo-docente"
              value={docenteId}
              onChange={(e) => setDocenteId(e.target.value)}
              disabled={creandoGrupo}
              className="mt-1 block w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
            >
              <option value="">Seleccione un docente...</option>
              {docentes.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end min-w-0">
            <button
              type="submit"
              disabled={creandoGrupo}
              className="w-full whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 transition-colors"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              {creandoGrupo ? 'Creando...' : 'Crear grupo'}
            </button>
          </div>

          <div className="md:col-span-4 pt-3 mt-1 border-t border-slate-100 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Días de clase (opcional: vacío permite pase cualquier día)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {DIAS_SEMANA.map((dia) => {
                  const activo = diasClase.includes(dia.codigo);
                  return (
                    <button
                      key={dia.codigo}
                      type="button"
                      disabled={creandoGrupo}
                      onClick={() => toggleDiaCrear(dia.codigo)}
                      aria-pressed={activo}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        activo
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {dia.etiqueta}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div>
                <label htmlFor="grupo-hora-inicio" className="block text-xs font-medium text-slate-700">
                  Hora inicio
                </label>
                <input
                  id="grupo-hora-inicio"
                  type="time"
                  value={horaInicio}
                  onChange={(e) => setHoraInicio(e.target.value)}
                  disabled={creandoGrupo}
                  className="mt-1 block rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
                />
              </div>
              <div>
                <label htmlFor="grupo-hora-fin" className="block text-xs font-medium text-slate-700">
                  Hora fin
                </label>
                <input
                  id="grupo-hora-fin"
                  type="time"
                  value={horaFin}
                  onChange={(e) => setHoraFin(e.target.value)}
                  disabled={creandoGrupo}
                  className="mt-1 block rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
                />
              </div>
            </div>
          </div>
        </form>
      </section>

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

      <ListaGruposCard
        grupos={grupos}
        loading={loading}
        onGestionarAlumnos={abrirModalAlumnos}
        onConfigurarHorario={(grupo) => {
          setHorarioModalError('');
          setGrupoHorarioEditando(grupo);
        }}
      />

      {grupoSeleccionado && (
        <AsignarAlumnoModal
          grupo={grupoSeleccionado}
          alumnosDisponibles={alumnosDisponibles}
          inscripciones={inscripciones}
          loadingInscripciones={loadingInscripciones}
          submitting={inscribiendo}
          apiError={modalError}
          onInscribir={handleInscribirAlumno}
          onClose={() => setGrupoSeleccionado(null)}
        />
      )}

      {grupoHorarioEditando && (
        <HorarioGrupoModal
          grupo={grupoHorarioEditando}
          submitting={guardandoHorario}
          apiError={horarioModalError}
          onGuardar={handleGuardarHorario}
          onClose={() => setGrupoHorarioEditando(null)}
        />
      )}
    </div>
  );
}
