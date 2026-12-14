import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  Building2,
  LogIn,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Shield,
  FileCheck2,
  Users,
  Boxes,
  HelpCircle
} from 'lucide-react';
import { AuthService } from '../../services/authService';
import { StorageService } from '../../services/storage';
import { Usuario } from '../../types';

interface LoginModuleProps {
  onLoginSuccess: (user: Usuario) => void;
}

export const LoginModule: React.FC<LoginModuleProps> = ({ onLoginSuccess }) => {
  const config = StorageService.getConfig();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      const res = AuthService.login(identifier, password);
      setIsLoading(false);
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setErrorMessage(res.message);
      }
    }, 300);
  };

  const handleQuickLogin = (userLogin: string, pass: string) => {
    setIdentifier(userLogin);
    setPassword(pass);
    setErrorMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      const res = AuthService.login(userLogin, pass);
      setIsLoading(false);
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setErrorMessage(res.message);
      }
    }, 200);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col justify-between p-4 sm:p-6 lg:p-8 selection:bg-blue-600 selection:text-white">
      {/* Top Brand Bar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-lg shadow-blue-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide">
              {config.siglas || 'SGBP'} — SISTEMA DE GESTIÓN PATRIMONIAL
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">
              {config.nombre_institucion}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowHelpModal(true)}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-800 border border-slate-700/50"
        >
          <HelpCircle className="w-4 h-4 text-blue-400" />
          <span className="hidden sm:inline">Guía de Acceso</span>
        </button>
      </header>

      {/* Main Login Content Card */}
      <main className="max-w-5xl w-full mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side: Presentation and System Scope */}
        <div className="lg:col-span-6 space-y-6 text-slate-200">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-blue-400 text-xs font-semibold tracking-wide">
            <ShieldCheck className="w-4 h-4" />
            <span>Sistema Oficial Homologado — Ley N° 29151</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Control, Asignación y Trazabilidad de Bienes Patrimoniales
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Plataforma institucional integral para el registro, asignación individual, reasignación,
              transferencias y auditoría de los bienes muebles estatales.
            </p>
          </div>

          {/* Quick System Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3">
              <Boxes className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">Inventario y Fichas</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Control de código patrimonial, marca, serie y código QR.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3">
              <Users className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">Control Descentralizado</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Permisos para que usuarios registren sus bienes asignados.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3">
              <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">Actas y Reportes</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Generación de fichas patrimoniales en PDF y exportación Excel.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3">
              <Shield className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white">Auditoría Permanente</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Historial de movimientos, transferencias y trazabilidad.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Box */}
        <div className="lg:col-span-6 w-full">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 text-slate-900 relative">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                  Acceso Seguro
                </span>
                <span className="text-[10px] text-slate-400 font-mono">v2.4 — RUC: {config.ruc}</span>
              </div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Iniciar Sesión</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ingrese con su usuario institucional, número de DNI o correo.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 animate-in fade-in slide-in-from-top-1">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="leading-snug">{errorMessage}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Usuario, DNI o Correo Institucional
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    placeholder="Ej: admin, 10452389 o admin@institucion.gob.pe"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Contraseña de Acceso
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowHelpModal(true)}
                    className="text-[11px] text-blue-600 hover:text-blue-800 font-medium"
                  >
                    ¿Olvidó su contraseña?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>INGRESAR AL SISTEMA</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Access Buttons for Instant Testing */}
            <div className="mt-6 pt-5 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                  <span>Acceso Rápido por Perfil (Demostración)</span>
                </span>
                <span className="text-[10px] text-slate-400">Clic para ingresar</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {/* Admin */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin', 'admin123')}
                  className="p-2.5 bg-purple-50/80 hover:bg-purple-100/90 border border-purple-200 rounded-xl transition-all text-xs group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-950">👑 Administrador</span>
                    <span className="text-[9px] bg-purple-200 text-purple-900 px-1.5 py-0.5 rounded font-mono">admin</span>
                  </div>
                  <p className="text-[10px] text-purple-700 mt-0.5">Acceso total, configuración y usuarios</p>
                </button>

                {/* Responsable */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('patrimonio', 'patrimonio123')}
                  className="p-2.5 bg-blue-50/80 hover:bg-blue-100/90 border border-blue-200 rounded-xl transition-all text-xs group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-950">📋 Resp. Patrimonio</span>
                    <span className="text-[9px] bg-blue-200 text-blue-900 px-1.5 py-0.5 rounded font-mono">patrimonio</span>
                  </div>
                  <p className="text-[10px] text-blue-700 mt-0.5">Gestión de bienes, traslados y reportes</p>
                </button>

                {/* User with Add Assets permission */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('jperez', 'user123')}
                  className="p-2.5 bg-emerald-50/80 hover:bg-emerald-100/90 border border-emerald-200 rounded-xl transition-all text-xs group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-950">👤 Juan Pérez</span>
                    <span className="text-[9px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded font-mono">jperez</span>
                  </div>
                  <p className="text-[10px] text-emerald-700 mt-0.5">✅ Con permiso de registrar bienes</p>
                </button>

                {/* Regular User without permission */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('mlopez', 'user123')}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all text-xs group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">👤 María López</span>
                    <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">mlopez</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">❌ Solo consulta de bienes asignados</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto py-3 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800">
        <div>
          {config.nombre_institucion} © {new Date().getFullYear()} — Todos los derechos reservados.
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <span>Trazabilidad Cifrada</span>
          <span>•</span>
          <span>Control de Acceso RBAC</span>
          <span>•</span>
          <span>Ley N° 29151</span>
        </div>
      </footer>

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-slate-900 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm flex items-center gap-2 text-slate-900">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>Credenciales de Demostración y Acceso</span>
              </h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 mt-4 text-xs text-slate-600">
              <p>
                Para acceder al sistema de gestión patrimonial, puede utilizar su <strong>nombre de usuario</strong>,
                su <strong>DNI</strong> o su <strong>correo electrónico institucional</strong> junto a su clave.
              </p>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  Cuentas preconfiguradas:
                </p>
                <div className="space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-purple-700 font-bold">Administrador:</span>
                    <span>admin / admin123</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 font-bold">Resp. Patrimonio:</span>
                    <span>patrimonio / patrimonio123</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-700 font-bold">Usuario (c/permiso):</span>
                    <span>jperez / user123</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-700 font-bold">Usuario (s/permiso):</span>
                    <span>mlopez / user123</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Los administradores pueden crear o modificar usuarios, restablecer contraseñas y activar o revocar permisos desde el módulo de <strong>Usuarios</strong>.
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
