import React, { useState, useEffect } from 'react';
import { TopBar } from './components/common/TopBar';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { QRScannerModal } from './components/common/QRScannerModal';
import { DashboardModule } from './components/dashboard/DashboardModule';
import { CatalogoModule } from './components/catalogo/CatalogoModule';
import { NuevoBienWizardModal } from './components/bienes/NuevoBienWizardModal';
import { FichaPatrimonialModal } from './components/fichas/FichaPatrimonialModal';
import { TransferenciaModal } from './components/transferencias/TransferenciaModal';
import { AsignacionModule } from './components/asignaciones/AsignacionModule';
import { ImportExcelModule } from './components/import/ImportExcelModule';
import { ReportesModule } from './components/reportes/ReportesModule';
import { EstadisticasModule } from './components/estadisticas/EstadisticasModule';
import { UsuariosManager } from './components/usuarios/UsuariosManager';
import { PermisosTemporalesModule } from './components/permisos/PermisosTemporalesModule';
import { LimpiezaDemoModal } from './components/admin/LimpiezaDemoModal';
import { LoginModule } from './components/auth/LoginModule';
import { AreasManager } from './components/areas/AreasManager';
import { BackupsModule } from './components/backups/BackupsModule';
import { AuditoriaModule } from './components/auditoria/AuditoriaModule';
import { ConfiguracionModule } from './components/configuracion/ConfiguracionModule';
import { StorageService } from './services/storage';
import { AuthService } from './services/authService';
import { Usuario, BienPatrimonial } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<Usuario | null>(() => AuthService.getSessionUser());
  const [currentModule, setCurrentModule] = useState<string>(() => {
    const user = AuthService.getSessionUser();
    return user?.rol === 'USUARIO' ? 'mis-bienes' : 'dashboard';
  });

  // Modals state
  const [selectedBienForFicha, setSelectedBienForFicha] = useState<BienPatrimonial | null>(null);
  const [selectedBienForTransfer, setSelectedBienForTransfer] = useState<BienPatrimonial | null>(null);
  const [isNuevoBienOpen, setIsNuevoBienOpen] = useState<boolean>(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);
  const [isLimpiezaDemoOpen, setIsLimpiezaDemoOpen] = useState<boolean>(false);

  useEffect(() => {
    StorageService.init();
    const user = AuthService.getSessionUser();
    if (user && !currentUser) {
      setCurrentUser(user);
      setCurrentModule(user.rol === 'USUARIO' ? 'mis-bienes' : 'dashboard');
    }
  }, []);

  const handleLoginSuccess = (user: Usuario) => {
    setCurrentUser(user);
    setCurrentModule(user.rol === 'USUARIO' ? 'mis-bienes' : 'dashboard');
  };

  const handleLogout = () => {
    AuthService.logout();
    setCurrentUser(null);
  };

  const handleUserChanged = (newUser: Usuario) => {
    setCurrentUser(newUser);
  };

  const handleDevolucion = (bien: BienPatrimonial) => {
    if (confirm(`¿Confirma el registro de devolución del bien ${bien.codigo_patrimonial} al Almacén Central?`)) {
      StorageService.devolverBien(bien.id, 'Devolución rutinaria de bien asignado', 'Acta de Devolución N° 001-2026');
      alert(`El bien ${bien.codigo_patrimonial} se encuentra ahora DISPONIBLE en Almacén.`);
      setSelectedBienForFicha(null);
    }
  };

  const handleBaja = (bien: BienPatrimonial) => {
    const motivo = prompt(`Ingrese el motivo formal para dar de baja el bien ${bien.codigo_patrimonial}:`);
    if (motivo) {
      StorageService.anularOBajaBien(bien.id, motivo, 'Resolución Directoral de Baja N° 045-2026');
      alert(`El bien ${bien.codigo_patrimonial} ha sido dado de baja formalmente.`);
      setSelectedBienForFicha(null);
    }
  };

  // If user is not authenticated, show institutional Login screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 font-sans selection:bg-blue-600 selection:text-white">
        <OfflineIndicator />
        <LoginModule onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <OfflineIndicator />

      {/* Institutional Top Bar Navigation */}
      <TopBar
        currentModule={currentModule}
        onSelectModule={setCurrentModule}
        currentUser={currentUser}
        onUserChanged={handleUserChanged}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOpenNuevoBien={() => setIsNuevoBienOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Container Area */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto p-3 sm:p-6 pb-24 lg:pb-8">
        {currentModule === 'dashboard' && (
          <DashboardModule
            onSelectModule={setCurrentModule}
            onOpenNuevoBien={() => setIsNuevoBienOpen(true)}
            onSelectBien={b => setSelectedBienForFicha(b)}
          />
        )}

        {currentModule === 'catalogo' && (
          <CatalogoModule
            onOpenFicha={b => setSelectedBienForFicha(b)}
            onOpenNuevoBien={() => setIsNuevoBienOpen(true)}
            onOpenTransferencia={b => setSelectedBienForTransfer(b)}
          />
        )}

        {currentModule === 'mis-bienes' && (
          <CatalogoModule
            onOpenFicha={b => setSelectedBienForFicha(b)}
            onOpenNuevoBien={() => setIsNuevoBienOpen(true)}
            onlyUserBienes={true}
          />
        )}

        {currentModule === 'asignaciones' && <AsignacionModule />}

        {currentModule === 'transferencias' && (
          <CatalogoModule
            onOpenFicha={b => setSelectedBienForFicha(b)}
            onOpenNuevoBien={() => setIsNuevoBienOpen(true)}
            onOpenTransferencia={b => setSelectedBienForTransfer(b)}
          />
        )}

        {currentModule === 'import-excel' && (
          <ImportExcelModule onImportCompleted={() => setCurrentModule('catalogo')} />
        )}

        {currentModule === 'reportes' && <ReportesModule />}

        {currentModule === 'estadisticas' && <EstadisticasModule />}

        {currentModule === 'usuarios' && (
          <UsuariosManager onOpenLimpiezaDemo={() => setIsLimpiezaDemoOpen(true)} />
        )}

        {currentModule === 'permisos-temporales' && <PermisosTemporalesModule />}

        {currentModule === 'areas' && <AreasManager />}

        {currentModule === 'backups' && <BackupsModule />}

        {currentModule === 'auditoria' && <AuditoriaModule />}

        {currentModule === 'configuracion' && <ConfiguracionModule />}
      </main>

      {/* Global Modals */}
      <NuevoBienWizardModal
        isOpen={isNuevoBienOpen}
        onClose={() => setIsNuevoBienOpen(false)}
        onBienCreated={b => setSelectedBienForFicha(b)}
      />

      <FichaPatrimonialModal
        bien={selectedBienForFicha}
        onClose={() => setSelectedBienForFicha(null)}
        onOpenTransferencia={b => setSelectedBienForTransfer(b)}
        onOpenDevolucion={b => handleDevolucion(b)}
        onOpenBaja={b => handleBaja(b)}
      />

      <TransferenciaModal
        bien={selectedBienForTransfer}
        isOpen={selectedBienForTransfer !== null}
        onClose={() => setSelectedBienForTransfer(null)}
        onTransferCompleted={() => setCurrentModule('catalogo')}
      />

      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onSelectBien={b => setSelectedBienForFicha(b)}
      />

      <LimpiezaDemoModal
        isOpen={isLimpiezaDemoOpen}
        onClose={() => setIsLimpiezaDemoOpen(false)}
        onCleanCompleted={() => {
          setCurrentUser(AuthService.getCurrentUser());
          setCurrentModule('usuarios');
        }}
      />
    </div>
  );
}
