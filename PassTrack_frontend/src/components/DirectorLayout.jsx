import { useCallback, useEffect, useState } from 'react';
import { BookOpen, FileCheck2, LogOut, Users } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  JUSTIFICANTES_UPDATED_EVENT,
  obtenerJustificantesPendientes,
} from '../features/justificantes/justificantesService';
import PassTrackLogo from './PassTrackLogo';

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function DirectorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [pendientesCount, setPendientesCount] = useState(0);

  const cargarConteoPendientes = useCallback(async () => {
    try {
      const lista = await obtenerJustificantesPendientes();
      setPendientesCount(Array.isArray(lista) ? lista.length : 0);
    } catch {
      // No interrumpir navegación si falla el sondeo de notificaciones
    }
  }, []);

  useEffect(() => {
    cargarConteoPendientes();
  }, [location.pathname, cargarConteoPendientes]);

  useEffect(() => {
    const handleActualizado = (event) => {
      const count = event?.detail?.count;
      if (typeof count === 'number') {
        setPendientesCount(count);
      } else {
        cargarConteoPendientes();
      }
    };

    window.addEventListener(JUSTIFICANTES_UPDATED_EVENT, handleActualizado);
    const intervalId = window.setInterval(cargarConteoPendientes, 30000);
    return () => {
      window.removeEventListener(JUSTIFICANTES_UPDATED_EVENT, handleActualizado);
      window.clearInterval(intervalId);
    };
  }, [cargarConteoPendientes]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all ${
      isActive
        ? 'bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-400/30'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800/90 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 md:py-0 md:h-16 flex flex-wrap md:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <PassTrackLogo className="w-8 h-8" showWordmark dark />
            <span className="hidden sm:inline-flex items-center rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-sky-300 border border-sky-400/20">
              DIRECTOR
            </span>
          </div>

          <nav
            className="order-3 md:order-2 w-full md:w-auto flex items-center gap-1.5 overflow-x-auto pt-2 md:pt-0 border-t border-slate-800 md:border-t-0"
            aria-label="Navegación de Dirección"
          >
            <NavLink to="/director/usuarios" className={navClass}>
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              Usuarios
            </NavLink>
            <NavLink to="/director/grupos" className={navClass}>
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              Grupos
            </NavLink>
            <NavLink to="/director/justificantes" className={navClass}>
              <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Justificantes</span>
              {pendientesCount > 0 && (
                <span
                  aria-label={`${pendientesCount} justificantes pendientes`}
                  className="ml-0.5 inline-flex min-w-[1.25rem] h-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white tabular-nums shadow-sm"
                >
                  {pendientesCount > 99 ? '99+' : pendientesCount}
                </span>
              )}
            </NavLink>
          </nav>

          <div className="order-2 md:order-3 flex items-center gap-3 shrink-0">
            <div className="hidden lg:flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-[11px] font-semibold text-sky-300">
                {getInitials(user?.nombre, user?.email)}
              </span>
              <span className="text-sm text-slate-200 max-w-[180px] truncate">
                {user?.nombre || user?.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white whitespace-nowrap transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 bg-white/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between text-xs text-slate-400">
          <span>PassTrack · Panel de Dirección</span>
          <span>Control Escolar de Asistencias</span>
        </div>
      </footer>
    </div>
  );
}
