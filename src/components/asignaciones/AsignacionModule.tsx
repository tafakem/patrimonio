import React, { useState } from 'react';
import { UserCheck2, Cpu, Monitor, Keyboard, Mouse, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { BienPatrimonial } from '../../types';

export const AsignacionModule: React.FC = () => {
  const bienes = StorageService.getBienes();
  const usuarios = StorageService.getUsuarios();
  const areas = StorageService.getAreas();
  const ubicaciones = StorageService.getUbicaciones();

  const disponibles = bienes.filter(b => b.estado_asignacion === 'Disponible' && b.estado !== 'Dado de Baja');

  const [selectedBienId, setSelectedBienId] = useState(disponibles[0]?.id || '');
  const [selectedUserId, setSelectedUserId] = useState(usuarios[0]?.id || '');
  const [selectedAreaId, setSelectedAreaId] = useState(areas[0]?.id || '');
  const [selectedUbicId, setSelectedUbicId] = useState(ubicaciones[0]?.id || '');
  const [actaRef, setActaRef] = useState(`Acta de Entrega-Recepción N° 0${Math.floor(Math.random() * 80 + 10)}-2026`);
  const [observaciones, setObservaciones] = useState('Equipo entregado en perfecto estado operativo.');

  const handleAsignar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBienId || !selectedUserId) return;

    const res = StorageService.asignarBien(
      selectedBienId,
      selectedUserId,
      selectedAreaId,
      selectedUbicId,
      actaRef,
      observaciones
    );

    if (res) {
      alert(`¡Bien ${res.codigo_patrimonial} asignado exitosamente a ${res.usuario_asignado_nombre}!`);
      // reset
      setSelectedBienId(disponibles.find(b => b.id !== selectedBienId)?.id || '');
    }
  };

  // Grouping for IT Conjuntos / Kits (Requirement #8)
  const itKits = usuarios.map(u => {
    const userBienes = bienes.filter(b => b.usuario_asignado_id === u.id);
    const cpu = userBienes.find(b => b.tipo_bien_id === 'tb-cpu' || b.tipo_bien_id === 'tb-laptop');
    const monitor = userBienes.find(b => b.tipo_bien_id === 'tb-monitor');
    const impresora = userBienes.find(b => b.tipo_bien_id === 'tb-impresora');
    const silla = userBienes.find(b => b.tipo_bien_id === 'tb-silla');

    return {
      usuario: u,
      bienes: userBienes,
      cpu,
      monitor,
      impresora,
      silla
    };
  }).filter(k => k.bienes.length > 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <UserCheck2 className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">Módulo de Asignación de Bienes Patrimoniales</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Formalización de entrega-recepción de activos y gestión de conjuntos/kits informáticos asignados a usuarios.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            Formulario de Asignación Individual
          </h3>

          <form onSubmit={handleAsignar} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Bien Disponible en Almacén ({disponibles.length} disponibles) *
              </label>
              <select
                value={selectedBienId}
                onChange={e => setSelectedBienId(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                required
              >
                {disponibles.length === 0 ? (
                  <option value="">-- No hay bienes disponibles en almacén --</option>
                ) : (
                  disponibles.map(b => (
                    <option key={b.id} value={b.id}>
                      [{b.codigo_patrimonial}] {b.denominacion} — {b.marca} ({b.estado})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usuario Custodio Asignado *</label>
              <select
                value={selectedUserId}
                onChange={e => {
                  const uId = e.target.value;
                  setSelectedUserId(uId);
                  const u = usuarios.find(x => x.id === uId);
                  if (u && u.area_id) setSelectedAreaId(u.area_id);
                }}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                required
              >
                {usuarios.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.nombres} {u.apellidos} — DNI: {u.dni} ({u.cargo})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Área *</label>
                <select
                  value={selectedAreaId}
                  onChange={e => setSelectedAreaId(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                >
                  {areas.map(a => (
                    <option key={a.id} value={a.id}>{a.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ubicación *</label>
                <select
                  value={selectedUbicId}
                  onChange={e => setSelectedUbicId(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                >
                  {ubicaciones.map(u => (
                    <option key={u.id} value={u.id}>{u.nombre}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Acta de Entrega-Recepción N° *</label>
              <input
                type="text"
                value={actaRef}
                onChange={e => setActaRef(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Observaciones</label>
              <textarea
                value={observaciones}
                onChange={e => setObservaciones(e.target.value)}
                rows={2}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={disponibles.length === 0}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>CONFIRMAR Y REGISTRAR ASIGNACIÓN</span>
            </button>
          </form>
        </div>

        {/* IT Kits & Workstation Groups View (Requirement #8) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Vista de Equipos Informáticos Completo (Conjuntos)</h3>
            <p className="text-xs text-slate-500">Agrupación de CPU, Monitor, Teclado, Mouse e Impresora por estación de trabajo</p>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {itKits.map(kit => (
              <div key={kit.usuario.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {kit.usuario.nombres} {kit.usuario.apellidos}
                    </h4>
                    <p className="text-[10px] text-slate-500">
                      {kit.usuario.cargo} · {kit.usuario.area_nombre}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                    {kit.bienes.length} bienes asignados
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {kit.bienes.map(b => (
                    <div key={b.id} className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                      <div className="truncate">
                        <span className="font-mono text-[10px] font-bold text-blue-900 block">{b.codigo_patrimonial}</span>
                        <span className="font-medium text-slate-800 truncate block">{b.denominacion}</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-emerald-50 text-emerald-700 shrink-0">
                        {b.estado}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
