import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  FileText,
  ShieldCheck,
  X,
  KeyRound,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { PDFService } from '../../services/pdfService';
import { AuthService } from '../../services/authService';
import { Usuario, RolUsuario } from '../../types';

interface UsuariosManagerProps {
  onOpenLimpiezaDemo?: () => void;
}

export const UsuariosManager: React.FC<UsuariosManagerProps> = ({ onOpenLimpiezaDemo }) => {
  const [usuarios, setUsuarios] = useState<Usuario[]>(StorageService.getUsuarios());
  const areas = StorageService.getAreas();
  const bienes = StorageService.getBienes();

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);

  // Form Fields
  const [dni, setDni] = useState('');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [estado, setEstado] = useState<'ACTIVO' | 'INACTIVO'>('ACTIVO');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [email, setEmail] = useState('');
  const [cargo, setCargo] = useState('');
  const [oficina, setOficina] = useState('Oficina 201');
  const [areaId, setAreaId] = useState(areas[0]?.id || '');
  const [rol, setRol] = useState<RolUsuario>('USUARIO');
  const [puedeAgregarBienes, setPuedeAgregarBienes] = useState(false);

  const refreshList = () => {
    setUsuarios(StorageService.getUsuarios());
  };

  const handleOpenNew = () => {
    setEditingUser(null);
    setDni('');
    setUsuario('');
    setPassword('user123');
    setEstado('ACTIVO');
    setNombres('');
    setApellidos('');
    setEmail('');
    setCargo('Especialista');
    setOficina('Oficina 201');
    setRol('USUARIO');
    setPuedeAgregarBienes(false);
    setShowModal(true);
  };

  const handleOpenEdit = (u: Usuario) => {
    setEditingUser(u);
    setDni(u.dni);
    setUsuario(u.usuario || u.dni);
    setPassword(u.password || 'user123');
    setEstado(u.estado || 'ACTIVO');
    setNombres(u.nombres);
    setApellidos(u.apellidos);
    setEmail(u.email);
    setCargo(u.cargo);
    setOficina(u.oficina || 'Oficina 201');
    setAreaId(u.area_id);
    setRol(u.rol);
    setPuedeAgregarBienes(u.puede_agregar_bienes || false);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const areaObj = areas.find(a => a.id === areaId);

    const userObj: Usuario = {
      id: editingUser ? editingUser.id : 'usr-' + Date.now(),
      dni,
      usuario: usuario.trim() || dni.trim(),
      password: password.trim() || 'user123',
      nombres,
      apellidos,
      email,
      cargo,
      area_id: areaId,
      area_nombre: areaObj?.nombre,
      oficina,
      rol,
      estado,
      puede_agregar_bienes: rol === 'ADMINISTRADOR' || rol === 'RESPONSABLE_PATRIMONIO' ? true : puedeAgregarBienes,
      creado_en: editingUser ? editingUser.creado_en : new Date().toISOString(),
      es_demo: false
    };

    StorageService.saveUsuario(userObj);
    refreshList();
    setShowModal(false);
  };

  const handleToggleEstado = (user: Usuario) => {
    const nuevoEstado = user.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    if (user.id === 'usr-admin' && nuevoEstado === 'INACTIVO') {
      alert('No se puede desactivar la cuenta del Administrador Principal.');
      return;
    }
    user.estado = nuevoEstado;
    StorageService.saveUsuario(user);
    refreshList();
  };

  const handleTogglePermission = (user: Usuario, enabled: boolean) => {
    StorageService.togglePermisoAgregarBienes(user.id, enabled);
    refreshList();
  };

  const handleDownloadFichaUsuario = (u: Usuario) => {
    const userBienes = bienes.filter(b => b.usuario_asignado_id === u.id);
    PDFService.generateFichaUsuario(u, userBienes);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Gestión Descentralizada de Usuarios y Permisos</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Administración de cuentas, perfiles de acceso y habilitación del permiso para registrar bienes.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {AuthService.isAdmin() && onOpenLimpiezaDemo && (
            <button
              onClick={onOpenLimpiezaDemo}
              className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              title="Eliminar datos ficticios de prueba"
            >
              <Trash2 className="w-4 h-4" />
              <span>ELIMINAR DATOS FICTICIOS</span>
            </button>
          )}

          <button
            onClick={handleOpenNew}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Nuevo Usuario</span>
          </button>
        </div>
      </div>

      {/* Users Table with Decentralized Permission Toggle */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-semibold">
              <tr>
                <th className="p-3">DNI / Usuario</th>
                <th className="p-3">Nombres y Apellidos</th>
                <th className="p-3">Correo / Cargo</th>
                <th className="p-3">Área / Oficina</th>
                <th className="p-3">Rol</th>
                <th className="p-3 text-center">Estado</th>
                <th className="p-3 text-center">Permiso Registrar Bienes</th>
                <th className="p-3">Último Acceso</th>
                <th className="p-3 text-center">Bienes</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuarios.map(u => {
                const count = bienes.filter(b => b.usuario_asignado_id === u.id).length;
                const canAdd = StorageService.usuarioTienePermisoAgregarBienes(u);

                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <p className="font-mono font-bold text-slate-900">{u.dni}</p>
                      <p className="text-[10px] font-mono text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded inline-block mt-0.5">
                        @{u.usuario || u.dni}
                      </p>
                    </td>
                    <td className="p-3 font-bold text-slate-900">
                      {u.nombres} {u.apellidos}
                      {u.es_demo && <span className="ml-2 text-[9px] px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded">DEMO</span>}
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-slate-800">{u.email}</p>
                      <p className="text-[10px] text-slate-500">{u.cargo}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-slate-800">{u.area_nombre || 'Sin Área'}</p>
                      <p className="text-[10px] text-slate-500">{u.oficina || 'Oficina General'}</p>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.rol === 'ADMINISTRADOR'
                            ? 'bg-purple-100 text-purple-800'
                            : u.rol === 'RESPONSABLE_PATRIMONIO'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {u.rol}
                      </span>
                    </td>

                    {/* ESTADO DE USUARIO (ACTIVO / INACTIVO) */}
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleToggleEstado(u)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                          u.estado === 'ACTIVO'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                        }`}
                        title="Haga clic para cambiar estado de la cuenta"
                      >
                        {u.estado || 'ACTIVO'}
                      </button>
                    </td>

                    {/* PERMISO "REGISTRAR BIENES" TOGGLE (REQUIREMENT #1 & #2) */}
                    <td className="p-3 text-center">
                      {u.rol === 'ADMINISTRADOR' || u.rol === 'RESPONSABLE_PATRIMONIO' ? (
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                          Sí (Por Rol)
                        </span>
                      ) : (
                        <div className="flex flex-col items-center">
                          <button
                            onClick={() => handleTogglePermission(u, !canAdd)}
                            className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all ${
                              canAdd
                                ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                            }`}
                            title="Haga clic para activar/desactivar permiso de añadir bienes"
                          >
                            {canAdd ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3 text-slate-400" />}
                            <span>{canAdd ? 'HABILITADO' : 'DESACTIVADO'}</span>
                          </button>
                          {u.otorgado_por_usuario && (
                            <span className="text-[9px] text-slate-400 mt-1 truncate max-w-[120px]">
                              Por: {u.otorgado_por_usuario}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="p-3 text-[11px] text-slate-600 font-mono">
                      {u.ultimo_acceso ? new Date(u.ultimo_acceso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Sin ingresos'}
                    </td>

                    <td className="p-3 text-center font-bold text-slate-900 font-mono">{count} activos</td>

                    <td className="p-3 text-center flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleDownloadFichaUsuario(u)}
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold rounded-lg text-[11px] flex items-center gap-1 transition-colors"
                        title="Descargar Ficha del Usuario PDF"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Ficha</span>
                      </button>

                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold rounded-lg text-[11px]"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Form Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                {editingUser ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 mt-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">DNI N° *</label>
                  <input
                    type="text"
                    maxLength={8}
                    value={dni}
                    onChange={e => setDni(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nombre de Usuario *</label>
                  <input
                    type="text"
                    value={usuario}
                    onChange={e => setUsuario(e.target.value)}
                    placeholder="Ej: jperez"
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contraseña de Acceso *</label>
                  <input
                    type="text"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Clave de acceso"
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Estado de Cuenta *</label>
                  <select
                    value={estado}
                    onChange={e => setEstado(e.target.value as 'ACTIVO' | 'INACTIVO')}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                  >
                    <option value="ACTIVO">ACTIVO (Habilitado)</option>
                    <option value="INACTIVO">INACTIVO (Bloqueado)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nombres *</label>
                  <input
                    type="text"
                    value={nombres}
                    onChange={e => setNombres(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Apellidos *</label>
                  <input
                    type="text"
                    value={apellidos}
                    onChange={e => setApellidos(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Correo Institucional *</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cargo *</label>
                  <input
                    type="text"
                    value={cargo}
                    onChange={e => setCargo(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Oficina / Módulo</label>
                  <input
                    type="text"
                    value={oficina}
                    onChange={e => setOficina(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Área / Dependencia *</label>
                <select
                  value={areaId}
                  onChange={e => setAreaId(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                >
                  {areas.map(a => (
                    <option key={a.id} value={a.id}>{a.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Perfil de Acceso / Rol *</label>
                <select
                  value={rol}
                  onChange={e => setRol(e.target.value as RolUsuario)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                >
                  <option value="USUARIO">USUARIO REGULAR</option>
                  <option value="RESPONSABLE_PATRIMONIO">RESPONSABLE DE PATRIMONIO (Supervisión)</option>
                  <option value="ADMINISTRADOR">ADMINISTRADOR (Acceso Total)</option>
                </select>
              </div>

              {rol === 'USUARIO' && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">Permiso "Añadir / Registrar Bienes"</p>
                    <p className="text-[10px] text-slate-500">Permite al usuario registrar activos directamente</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={puedeAgregarBienes}
                    onChange={e => setPuedeAgregarBienes(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </div>
              )}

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
                  <span>Guardar Usuario</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
