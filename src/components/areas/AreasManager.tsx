import React, { useState } from 'react';
import { Building, MapPin, Plus, X, ShieldCheck } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { Area, Ubicacion } from '../../types';

export const AreasManager: React.FC = () => {
  const [areas, setAreas] = useState<Area[]>(StorageService.getAreas());
  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>(StorageService.getUbicaciones());

  const [showAreaModal, setShowAreaModal] = useState(false);
  const [codigoArea, setCodigoArea] = useState('');
  const [nombreArea, setNombreArea] = useState('');
  const [pisoArea, setPisoArea] = useState('');

  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    const newArea: Area = {
      id: 'area-' + Date.now(),
      codigo: codigoArea.toUpperCase(),
      nombre: nombreArea,
      piso_edificio: pisoArea,
      estado: 'ACTIVO',
      total_bienes: 0
    };

    StorageService.saveArea(newArea);
    setAreas(StorageService.getAreas());
    setShowAreaModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Gestión de Áreas y Ubicaciones Físicas</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Estructura organizacional de la institución, oficinas, almacenes y salas de trabajo.
          </p>
        </div>

        <button
          onClick={() => setShowAreaModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>+ Crear Área</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Areas List */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
            Áreas / Dependencias ({areas.length})
          </h3>

          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {areas.map(a => (
              <div key={a.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-900 bg-blue-100 px-1.5 py-0.5 rounded">{a.codigo}</span>
                    <h4 className="text-xs font-bold text-slate-900">{a.nombre}</h4>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">{a.piso_edificio}</p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-700">{a.total_bienes || 0} bienes</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ubicaciones List */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>Ubicaciones Físicas y Oficinas ({ubicaciones.length})</span>
          </h3>

          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {ubicaciones.map(u => (
              <div key={u.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900">{u.codigo}</span>
                  <span className="text-[10px] text-slate-500">{u.piso}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 mt-0.5">{u.nombre}</h4>
                <p className="text-[10px] text-slate-500">{u.area_nombre}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Area Modal */}
      {showAreaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">Crear Nueva Área</h3>
              <button onClick={() => setShowAreaModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveArea} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Código del Área *</label>
                <input
                  type="text"
                  value={codigoArea}
                  onChange={e => setCodigoArea(e.target.value)}
                  placeholder="Ej. LOG, RRHH, FIN"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nombre Completo del Área *</label>
                <input
                  type="text"
                  value={nombreArea}
                  onChange={e => setNombreArea(e.target.value)}
                  placeholder="Ej. Oficina de Asesoria Jurídica"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Piso / Edificio</label>
                <input
                  type="text"
                  value={pisoArea}
                  onChange={e => setPisoArea(e.target.value)}
                  placeholder="Ej. Piso 3 - Bloque B"
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAreaModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Guardar Área</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
