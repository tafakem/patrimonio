import React, { useState } from 'react';
import {
  Building2,
  QrCode,
  ChevronDown,
  LayoutDashboard,
  Boxes,
  UserCheck2,
  Repeat,
  FileSpreadsheet,
  BarChart3,
  Users,
  Building,
  Database,
  History,
  Settings,
  FileDown,
  Clock,
  Plus,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  User
} from 'lucide-react';
import { Usuario } from '../../types';
import { StorageService } from '../../services/storage';
import { AuthService } from '../../services/authService';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  currentModule: string;
  onSelectModule: (module: string) => void;
  currentUser: Usuario;
  onUserChanged: (user: Usuario) => void;
  onOpenQRScanner: () => void;
  onOpenNuevoBien: () => void;
  onLogout?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentModule,
  onSelectModule,
  currentUser,
  onUserChanged,
  onOpenQRScanner,
  onOpenNuevoBien,
  onLogout
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const allUsers = StorageService.getUsuarios();
  const config = StorageService.getConfig();

  const isUser = AuthService.isRegularUser();
  const isPatrimonio = AuthService.isResponsablePatrimonio();
  const isAdmin = AuthService.isAdmin();
  const canAddBienes = AuthService.canCreateBienes();

  const handleNavigate = (module: string) => {
    onSelectModule(module);
    setIsMobileMenuOpen(false);
  };

  const handleSwitchUser = (u: Usuario) => {
    AuthService.setCurrentUser(u);
    onUserChanged(u);
    setShowUserDropdown(false);
    setIsMobileMenuOpen(false);
    if (u.rol === 'USUARIO') {
      onSelectModule('mis-bienes');
    } else {
      onSelectModule('dashboard');
    }
  };

  return (
    <>
      {/* Institutional Top Bar Header */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-[1500px] mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* ZONE 1: BRAND TITLE & MOBILE HAMBURGER BUTTON */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Hamburger Button for Mobile & Tablets */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center justify-center cursor-pointer"
              title="Abrir Menú de Navegación"
              aria-label="Abrir Menú"
            >
              <Menu className="w-5 h-5 text-blue-400" />
            </button>

            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-sm shrink-0">
              <Building2 className="w-5 h-5" />
            </div>

            <div className="block">
              <h1 className="text-xs sm:text-sm font-bold tracking-tight text-white leading-none">
                CONTROL PATRIMONIAL
              </h1>
              <p className="text-[9px] sm:text-[10px] text-slate-400 font-medium truncate max-w-[140px] sm:max-w-[210px] mt-0.5">
                {config.siglas} — {config.nombre_institucion}
              </p>
            </div>
          </div>

          {/* ZONE 2: DESKTOP NAVIGATION LINKS (FILTERED BY ROLE & PERMISSIONS) */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto py-1 text-xs font-medium scrollbar-none">
            <button
              onClick={() => handleNavigate('dashboard')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                currentModule === 'dashboard'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            {isUser && (
              <button
                onClick={() => handleNavigate('mis-bienes')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  currentModule === 'mis-bienes'
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Boxes className="w-3.5 h-3.5" />
                <span>Mis Bienes</span>
              </button>
            )}

            <button
              onClick={() => handleNavigate('catalogo')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                currentModule === 'catalogo'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Boxes className="w-3.5 h-3.5" />
              <span>{isUser ? 'Catálogo General' : 'Catálogo Bienes'}</span>
            </button>

            {/* DYNAMIC "+ AGREGAR BIEN" BUTTON IN NAVBAR */}
            {canAddBienes && (
              <button
                onClick={onOpenNuevoBien}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-xs whitespace-nowrap cursor-pointer"
                title="Registrar nuevo bien patrimonial"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Agregar bien</span>
              </button>
            )}

            {isPatrimonio && (
              <>
                <button
                  onClick={() => handleNavigate('asignaciones')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'asignaciones'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <UserCheck2 className="w-3.5 h-3.5" />
                  <span>Asignaciones</span>
                </button>

                <button
                  onClick={() => handleNavigate('transferencias')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'transferencias'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Transferencias</span>
                </button>

                <button
                  onClick={() => handleNavigate('import-excel')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'import-excel'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Importar Excel</span>
                </button>
              </>
            )}

            <button
              onClick={() => handleNavigate('reportes')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                currentModule === 'reportes'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Reportes</span>
            </button>

            {isPatrimonio && (
              <button
                onClick={() => handleNavigate('estadisticas')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  currentModule === 'estadisticas'
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Estadísticas</span>
              </button>
            )}

            {AuthService.canManagePermissions() && (
              <button
                onClick={() => handleNavigate('permisos-temporales')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  currentModule === 'permisos-temporales'
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Permisos</span>
              </button>
            )}

            {isAdmin && (
              <>
                <button
                  onClick={() => handleNavigate('usuarios')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'usuarios'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Usuarios</span>
                </button>

                <button
                  onClick={() => handleNavigate('areas')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'areas'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Áreas</span>
                </button>

                <button
                  onClick={() => handleNavigate('backups')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'backups'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Backups</span>
                </button>

                <button
                  onClick={() => handleNavigate('auditoria')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    currentModule === 'auditoria'
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Auditoría</span>
                </button>
              </>
            )}
          </nav>

          {/* ZONE 3: ACTIONS & USER PROFILE */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton />

            <button
              onClick={onOpenQRScanner}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
              title="Escanear Código QR"
            >
              <QrCode className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">QR</span>
            </button>

            {/* User Profile Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-[10px]">
                  {currentUser.nombres.charAt(0)}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="font-semibold leading-none text-white text-[11px] truncate max-w-[100px] md:max-w-[120px]">
                    {currentUser.nombres} {currentUser.apellidos.charAt(0)}.
                  </p>
                  <p className="text-[9px] text-blue-300 font-mono mt-0.5">
                    {currentUser.rol === 'ADMINISTRADOR'
                      ? 'ADMIN'
                      : currentUser.rol === 'RESPONSABLE_PATRIMONIO'
                      ? 'PATRIMONIO'
                      : 'USUARIO'}
                    {currentUser.puede_agregar_bienes && currentUser.rol === 'USUARIO' ? ' (AUTORIZADO)' : ''}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100 bg-slate-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Cambiar Perfil de Usuario (Prueba de Permisos)
                    </p>
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                    {allUsers.map(u => {
                      const uCanAdd = StorageService.usuarioTienePermisoAgregarBienes(u);
                      return (
                        <button
                          key={u.id}
                          onClick={() => handleSwitchUser(u)}
                          className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-blue-50 transition-colors cursor-pointer ${
                            u.id === currentUser.id ? 'bg-blue-50/70 font-semibold text-blue-900' : 'text-slate-700'
                          }`}
                        >
                          <div className="truncate">
                            <p className="font-medium text-slate-900 truncate">
                              {u.nombres} {u.apellidos}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">{u.cargo}</p>
                          </div>
                          <div className="flex flex-col items-end shrink-0 ml-2">
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                                u.rol === 'ADMINISTRADOR'
                                  ? 'bg-purple-100 text-purple-800'
                                  : u.rol === 'RESPONSABLE_PATRIMONIO'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {u.rol === 'ADMINISTRADOR' ? 'ADMIN' : u.rol === 'RESPONSABLE_PATRIMONIO' ? 'PATRIMONIO' : 'USUARIO'}
                            </span>
                            {u.rol === 'USUARIO' && (
                              <span className={`text-[8px] font-bold ${uCanAdd ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {uCanAdd ? '✅ Permiso Reg.' : '❌ Sin Permiso'}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-2 border-t border-slate-100 bg-slate-50 space-y-1.5">
                    {isAdmin && (
                      <button
                        onClick={() => {
                          handleNavigate('configuracion');
                          setShowUserDropdown(false);
                        }}
                        className="w-full py-1.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-slate-500" />
                        <span>Configuración Institucional</span>
                      </button>
                    )}
                    {onLogout && (
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          onLogout();
                        }}
                        className="w-full py-1.5 px-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Cerrar Sesión</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout button in TopBar */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 bg-slate-800 hover:bg-red-950/50 hover:text-red-300 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
                title="Cerrar Sesión"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden md:inline">Salir</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE & TABLET SLIDE-OVER DRAWER MENU */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop blur */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Slide Drawer Content */}
          <div className="relative w-80 max-w-[85vw] h-full bg-slate-900 border-r border-slate-800 text-white p-5 flex flex-col justify-between overflow-y-auto shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <div className="space-y-5">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-xs">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xs font-black tracking-wide text-white uppercase">MENÚ DEL SISTEMA</h2>
                    <p className="text-[10px] text-slate-400 truncate max-w-[160px]">{config.nombre_institucion}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Profile Card */}
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-xs text-white truncate">
                      {currentUser.nombres} {currentUser.apellidos}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{currentUser.cargo || 'Funcionario'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-700/50 text-[10px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono font-bold ${
                      currentUser.rol === 'ADMINISTRADOR'
                        ? 'bg-purple-900/60 text-purple-200 border border-purple-700'
                        : currentUser.rol === 'RESPONSABLE_PATRIMONIO'
                        ? 'bg-blue-900/60 text-blue-200 border border-blue-700'
                        : 'bg-emerald-900/60 text-emerald-200 border border-emerald-700'
                    }`}
                  >
                    {currentUser.rol}
                  </span>

                  {currentUser.rol === 'USUARIO' && (
                    <span className={`font-semibold ${canAddBienes ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {canAddBienes ? '✅ Puede registrar' : 'Modo consulta'}
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Action: Add Asset button if authorized */}
              {canAddBienes && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenNuevoBien();
                  }}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-950/40 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ AGREGAR BIEN PATRIMONIAL</span>
                </button>
              )}

              {/* Navigation Categories */}
              <div className="space-y-4 text-xs">
                {/* Category 1: Main */}
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-2">
                    Navegación Principal
                  </p>
                  <div className="space-y-1">
                    <button
                      onClick={() => handleNavigate('dashboard')}
                      className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentModule === 'dashboard'
                          ? 'bg-blue-600 text-white font-bold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4 text-blue-400" />
                      <span>Dashboard / Panel Principal</span>
                    </button>

                    {isUser && (
                      <button
                        onClick={() => handleNavigate('mis-bienes')}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          currentModule === 'mis-bienes'
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Boxes className="w-4 h-4 text-emerald-400" />
                        <span>Mis Bienes Asignados</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleNavigate('catalogo')}
                      className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentModule === 'catalogo'
                          ? 'bg-blue-600 text-white font-bold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Boxes className="w-4 h-4 text-blue-400" />
                      <span>{isUser ? 'Catálogo General de Bienes' : 'Catálogo e Inventario'}</span>
                    </button>
                  </div>
                </div>

                {/* Category 2: Asset Management for Managers / Admins */}
                {isPatrimonio && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-2">
                      Operaciones Patrimoniales
                    </p>
                    <div className="space-y-1">
                      <button
                        onClick={() => handleNavigate('asignaciones')}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          currentModule === 'asignaciones'
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <UserCheck2 className="w-4 h-4 text-blue-400" />
                        <span>Asignaciones y Kits de Cómputo</span>
                      </button>

                      <button
                        onClick={() => handleNavigate('transferencias')}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          currentModule === 'transferencias'
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Repeat className="w-4 h-4 text-amber-400" />
                        <span>Transferencias y Reasignaciones</span>
                      </button>

                      <button
                        onClick={() => handleNavigate('import-excel')}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          currentModule === 'import-excel'
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <FileDown className="w-4 h-4 text-emerald-400" />
                        <span>Importar Archivo Excel</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Category 3: Reports & Analytics */}
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-2">
                    Reportes y Análisis
                  </p>
                  <div className="space-y-1">
                    <button
                      onClick={() => handleNavigate('reportes')}
                      className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentModule === 'reportes'
                          ? 'bg-blue-600 text-white font-bold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                      <span>Reportes Patrimoniales (PDF / Excel)</span>
                    </button>

                    {isPatrimonio && (
                      <button
                        onClick={() => handleNavigate('estadisticas')}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          currentModule === 'estadisticas'
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <BarChart3 className="w-4 h-4 text-purple-400" />
                        <span>Estadísticas e Indicadores</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Category 4: Administration (Admin & Manager) */}
                {(isAdmin || AuthService.canManagePermissions()) && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-2">
                      Control y Administración
                    </p>
                    <div className="space-y-1">
                      {AuthService.canManagePermissions() && (
                        <button
                          onClick={() => handleNavigate('permisos-temporales')}
                          className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                            currentModule === 'permisos-temporales'
                              ? 'bg-blue-600 text-white font-bold shadow-xs'
                              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>Permisos Temporales de Registro</span>
                        </button>
                      )}

                      {isAdmin && (
                        <>
                          <button
                            onClick={() => handleNavigate('usuarios')}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                              currentModule === 'usuarios'
                                ? 'bg-blue-600 text-white font-bold shadow-xs'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <Users className="w-4 h-4 text-blue-400" />
                            <span>Gestión de Usuarios y Cuentas</span>
                          </button>

                          <button
                            onClick={() => handleNavigate('areas')}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                              currentModule === 'areas'
                                ? 'bg-blue-600 text-white font-bold shadow-xs'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <Building className="w-4 h-4 text-indigo-400" />
                            <span>Áreas y Oficinas Institucionales</span>
                          </button>

                          <button
                            onClick={() => handleNavigate('backups')}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                              currentModule === 'backups'
                                ? 'bg-blue-600 text-white font-bold shadow-xs'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <Database className="w-4 h-4 text-emerald-400" />
                            <span>Copias de Seguridad (Backups)</span>
                          </button>

                          <button
                            onClick={() => handleNavigate('auditoria')}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                              currentModule === 'auditoria'
                                ? 'bg-blue-600 text-white font-bold shadow-xs'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <History className="w-4 h-4 text-slate-400" />
                            <span>Trazabilidad y Auditoría</span>
                          </button>

                          <button
                            onClick={() => handleNavigate('configuracion')}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                              currentModule === 'configuracion'
                                ? 'bg-blue-600 text-white font-bold shadow-xs'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <Settings className="w-4 h-4 text-slate-400" />
                            <span>Configuración de Institución</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="pt-4 border-t border-slate-800 space-y-2 mt-6">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenQRScanner();
                }}
                className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700 cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-blue-400" />
                <span>Escanear Código QR</span>
              </button>

              {onLogout && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full py-2 px-3 bg-red-950/40 hover:bg-red-900/60 border border-red-800/60 text-red-200 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Cerrar Sesión</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR (FIXED ON SCREENS < LG) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white px-3 py-2 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => handleNavigate('dashboard')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            currentModule === 'dashboard' ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Inicio</span>
        </button>

        <button
          onClick={() => handleNavigate(isUser ? 'mis-bienes' : 'catalogo')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
            currentModule === 'mis-bienes' || currentModule === 'catalogo'
              ? 'text-blue-400 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>{isUser ? 'Mis Bienes' : 'Catálogo'}</span>
        </button>

        {canAddBienes ? (
          <button
            onClick={onOpenNuevoBien}
            className="flex flex-col items-center justify-center -mt-5 w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/60 border-2 border-slate-900 cursor-pointer transition-transform active:scale-95"
            title="Agregar Bien"
          >
            <Plus className="w-6 h-6" />
          </button>
        ) : (
          <button
            onClick={() => handleNavigate('reportes')}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              currentModule === 'reportes' ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Reportes</span>
          </button>
        )}

        <button
          onClick={onOpenQRScanner}
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-blue-400" />
          <span>QR</span>
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4 text-blue-400" />
          <span>Menú</span>
        </button>
      </div>
    </>
  );
};
