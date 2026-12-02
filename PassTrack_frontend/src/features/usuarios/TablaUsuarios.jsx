import { Pencil, UserX } from 'lucide-react';

const ROLE_STYLES = {
  DIRECTOR: 'bg-slate-900 text-white',
  DOCENTE: 'bg-sky-50 text-sky-700 border border-sky-200',
  ALUMNO: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export default function TablaUsuarios({
  usuarios,
  loading,
  usuarioActualId,
  onEditar,
  onSolicitarBaja,
}) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 text-center text-sm text-slate-500">
        Cargando usuarios...
      </div>
    );
  }

  if (!usuarios.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 text-center text-sm text-slate-500">
        No se encontraron usuarios activos con el filtro seleccionado.
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Correo electrónico
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                Rol
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {usuarios.map((u) => {
              const esActual = u.id === usuarioActualId;
              const iniciales = (u.nombre || u.email || 'U')
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase();

              return (
              <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                      {iniciales}
                    </span>
                    <span className="truncate">{u.nombre}</span>
                    {esActual && (
                      <span className="inline-flex items-center rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-semibold text-sky-700 shrink-0">
                        Tú
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                      ROLE_STYLES[u.rol] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {u.rol}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEditar(u)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap hover:bg-slate-50 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onSolicitarBaja(u)}
                      disabled={esActual}
                      title={
                        esActual
                          ? 'No puedes dar de baja tu propia cuenta'
                          : 'Dar de baja usuario'
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 whitespace-nowrap hover:bg-rose-100 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-rose-50 transition-colors"
                    >
                      <UserX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Dar de baja
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
