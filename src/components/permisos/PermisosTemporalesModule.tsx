import React, { useState } from 'react';
import { KeyRound, Plus, ShieldCheck, X, Clock, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { AuthService } from '../../services/authService';
import { PermisoTemporal } from '../../types';

export const PermisosTemporalesModule: React.FC = () => {
  const [permisos, setPermisos] = useState<PermisoTemporal[]>(StorageService.getPermisosTemporales());
  const usuarios = StorageService.getUsuarios();
  const currentUser = AuthService.getCurrentUser();

  const [showModal, setShowModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(usuarios[0]?.id || '');
  const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().slice(0, 10));
  const [fechaVencimiento, setFechaVencimiento] = useState(
    new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  const handleGrant = (e: React.FormEvent) => {
    e.preventDefault();
    const user = usuarios.find(u => u.id === selectedUserId);
    if (!user) return;

    const newPermiso: PermisoTemporal = {
      id: 'perm-temp-' + Date.now(),
      usuario_id: user.id,
      usuario_nombre: `${user.nombres} ${user.apellidos}`,
      permiso: 'AGREGAR_BIENES',
      fecha_inicio: fechaInicio,
      fecha_vencimiento: fechaVencimiento,
      otorgado_por: `${currentUser.nombres} ${currentUser.apellidos}`,
      estado: 'ACTIVO',
      creado_en: new Date().toISOString()
    };

    StorageService.savePermisoTemporal(newPermiso);
    setPermisos(StorageService.getPermisosTemporales());
    setShowModal(false);
  };

  const handleRevoke = (id: string) => {
    if (confirm('¿Confirma que desea revocar inmediatamente este permiso temporal?')) {
      StorageService.revocarPermisoTemporal(id);
      setPermisos(StorageService.getPermisosTemporales());
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Módulo de Permisos Temporales</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Autorización de permisos por un periodo determinado (e.g. levantamiento patrimonial temporal). Al vencer la fecha, el permiso se retira automáticamente.
          </p>
        </div>

        {AuthService.canManagePermissions() && (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Otorgar Permiso Temporal</span>
          </button>
        )}
      </div>

      {/* Permissions List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <span className="text-xs font-bold flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-400" />
            <span>Historial y Control de Permisos Temporales ({permisos.length})</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 font-semibold border-b border-slate-200 text-slate-800">
              <tr>
                <th className="p-3">Usuario Beneficiario</th>
                <th className="p-3">Permiso Otorgado</th>
                <th className="p-3">Fecha Inicio</th>
                <th className="p-3">Fecha Vencimiento</th>
                <th className="p-3">Otorgado Por</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permisos.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{p.usuario_nombre}</td>
                  <td className="p-3 font-mono font-bold text-blue-900">Registrar/Añadir Bienes</td>
                  <td className="p-3 font-mono text-slate-600">{p.fecha_inicio}</td>
                  <td className="p-3 font-mono font-bold text-slate-800">{p.fecha_vencimiento}</td>
                  <td className="p-3 text-slate-600">{p.otorgado_por}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.estado === 'ACTIVO'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.estado === 'VENCIDO'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {p.estado}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    {p.estado === 'ACTIVO' && AuthService.canManagePermissions() && (
                      <button
                        onClick={() => handleRevoke(p.id)}
                        className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-[11px] font-semibold"
                      >
                        Revocar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grant Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">Otorgar Permiso Temporal de Registro</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGrant} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Usuario Beneficiario *</label>
                <select
                  value={selectedUserId}
                  onChange={e => setSelectedUserId(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                >
                  {usuarios.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.nombres} {u.apellidos} — {u.cargo} ({u.area_nombre})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Permiso A Otorgar</label>
                <input
                  type="text"
                  value="Registrar / Añadir Bienes Patrimoniales"
                  disabled
                  className="w-full py-2 px-3 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fecha de Inicio *</label>
                  <input
                    type="date"
                    value={fechaInicio}
                    onChange={e => setFechaInicio(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fecha de Vencimiento *</label>
                  <input
                    type="date"
                    value={fechaVencimiento}
                    onChange={e => setFechaVencimiento(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold"
                    required
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Activar Permiso Temporal</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
