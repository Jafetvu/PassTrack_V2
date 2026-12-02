import { useCallback, useEffect, useMemo, useState } from 'react';
import { GraduationCap, Plus, Search, Shield, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ModalUsuarioForm from './ModalUsuarioForm';
import TablaUsuarios from './TablaUsuarios';
import {
  actualizarUsuario,
  crearUsuario,
  desactivarUsuario,
  obtenerUsuarios,
} from './usuariosService';

const FILTROS_ROL = ['TODOS', 'DOCENTE', 'ALUMNO', 'DIRECTOR'];

export default function UsuariosAdminContainer() {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEnEdicion, setUsuarioEnEdicion] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const [usuarioParaBaja, setUsuarioParaBaja] = useState(null);
  const [bajaEnProceso, setBajaEnProceso] = useState(false);

  const cargarUsuarios = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const pagina = await obtenerUsuarios({ page: 0, size: 100 });
      setUsuarios(Array.isArray(pagina?.content) ? pagina.content : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'No fue posible cargar la lista de usuarios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const conteoPorRol = useMemo(() => {
    const counts = { TODOS: usuarios.length, DIRECTOR: 0, DOCENTE: 0, ALUMNO: 0 };
    usuarios.forEach((u) => {
      if (counts[u.rol] !== undefined) counts[u.rol] += 1;
    });
    return counts;
  }, [usuarios]);

  const usuariosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return usuarios.filter((u) => {
      const matchRol = filtroRol === 'TODOS' || u.rol === filtroRol;
      const matchTexto =
        !q ||
        u.nombre?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchRol && matchTexto;
    });
  }, [usuarios, filtroRol, busqueda]);

  const abrirModalCrear = () => {
    setUsuarioEnEdicion(null);
    setModalError('');
    setModalAbierto(true);
  };

  const abrirModalEditar = (usuario) => {
    setUsuarioEnEdicion(usuario);
    setModalError('');
    setModalAbierto(true);
  };

  const handleGuardarUsuario = async (payload) => {
    setSubmitting(true);
    setModalError('');
    setMensaje('');
    try {
      if (usuarioEnEdicion) {
        await actualizarUsuario(usuarioEnEdicion.id, payload);
        setMensaje('Usuario actualizado correctamente.');
      } else {
        await crearUsuario(payload);
        setMensaje('Usuario registrado correctamente.');
      }
      setModalAbierto(false);
      await cargarUsuarios();
    } catch (err) {
      setModalError(err?.response?.data?.message || 'Ocurrió un error al guardar el usuario.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmarBajaLogica = async () => {
    if (!usuarioParaBaja) return;
    setBajaEnProceso(true);
    setError('');
    setMensaje('');
    try {
      await desactivarUsuario(usuarioParaBaja.id);
      setMensaje(`Usuario ${usuarioParaBaja.nombre} dado de baja lógicamente.`);
      setUsuarioParaBaja(null);
      await cargarUsuarios();
    } catch (err) {
      setError(err?.response?.data?.message || 'No se pudo desactivar el usuario.');
    } finally {
      setBajaEnProceso(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Administración de Usuarios
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Alta, edición y baja lógica de docentes, alumnos y directores.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirModalCrear}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-700 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Nuevo usuario
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total activos</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums">{conteoPorRol.TODOS}</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Directores</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums">{conteoPorRol.DIRECTOR}</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 border border-sky-100">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Docentes</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums">{conteoPorRol.DOCENTE}</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Alumnos</p>
            <p className="text-xl font-bold text-slate-900 tabular-nums">{conteoPorRol.ALUMNO}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por rol">
          {FILTROS_ROL.map((rolItem) => (
            <button
              key={rolItem}
              type="button"
              onClick={() => setFiltroRol(rolItem)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filtroRol === rolItem
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{rolItem}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                  filtroRol === rolItem
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {conteoPorRol[rolItem]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar nombre o correo..."
            aria-label="Buscar usuarios"
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          />
        </div>
      </div>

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

      <TablaUsuarios
        usuarios={usuariosFiltrados}
        loading={loading}
        usuarioActualId={user?.userId}
        onEditar={abrirModalEditar}
        onSolicitarBaja={(u) => {
          if (u.id === user?.userId) return;
          setUsuarioParaBaja(u);
        }}
      />

      {modalAbierto && (
        <ModalUsuarioForm
          key={usuarioEnEdicion?.id ?? 'nuevo'}
          usuarioInicial={usuarioEnEdicion}
          submitting={submitting}
          apiError={modalError}
          onSubmit={handleGuardarUsuario}
          onClose={() => setModalAbierto(false)}
        />
      )}

      {usuarioParaBaja && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-baja-titulo"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg space-y-4">
            <h2 id="modal-baja-titulo" className="text-lg font-semibold text-slate-900">
              Confirmar baja lógica
            </h2>
            <p className="text-sm text-slate-600 break-words">
              ¿Desea desactivar la cuenta de{' '}
              <span className="font-semibold text-slate-900">{usuarioParaBaja.nombre}</span>? Su
              historial académico permanecerá intacto, pero no podrá iniciar sesión.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUsuarioParaBaja(null)}
                disabled={bajaEnProceso}
                className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarBajaLogica}
                disabled={bajaEnProceso}
                className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {bajaEnProceso ? 'Desactivando...' : 'Confirmar baja'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
