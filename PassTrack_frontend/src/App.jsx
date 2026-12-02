import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShellLayout from './components/AppShellLayout';
import DirectorLayout from './components/DirectorLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getHomeRouteByRole } from './context/roleRoutes';
import MisAsistenciasContainer from './features/asistencias/MisAsistenciasContainer';
import PaseListaContainer from './features/asistencias/PaseListaContainer';
import LoginContainer from './features/auth/LoginContainer';
import GruposContainer from './features/grupos/GruposContainer';
import BandejaJustificantesContainer from './features/justificantes/BandejaJustificantesContainer';
import SolicitarJustificanteContainer from './features/justificantes/SolicitarJustificanteContainer';
import UsuariosAdminContainer from './features/usuarios/UsuariosAdminContainer';

function RootRedirect() {
  const { isAuthenticated, rol } = useAuth();
  return <Navigate to={isAuthenticated ? getHomeRouteByRole(rol) : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/login" element={<LoginContainer />} />
          <Route
            path="/director"
            element={
              <ProtectedRoute allowedRoles={['DIRECTOR']}>
                <DirectorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/director/usuarios" replace />} />
            <Route path="usuarios" element={<UsuariosAdminContainer />} />
            <Route path="grupos" element={<GruposContainer />} />
            <Route path="justificantes" element={<BandejaJustificantesContainer />} />
          </Route>
          <Route
            path="/docente/*"
            element={
              <ProtectedRoute allowedRoles={['DOCENTE']}>
                <AppShellLayout>
                  <PaseListaContainer />
                </AppShellLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/alumno/*"
            element={
              <ProtectedRoute allowedRoles={['ALUMNO']}>
                <AppShellLayout>
                  <MisAsistenciasContainer
                    renderJustificanteModal={(modalProps) => (
                      <SolicitarJustificanteContainer {...modalProps} />
                    )}
                  />
                </AppShellLayout>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
