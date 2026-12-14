import React, { useState } from 'react';
import { Settings, ShieldCheck } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { ConfiguracionInstitucion } from '../../types';

export const ConfiguracionModule: React.FC = () => {
  const [config, setConfig] = useState<ConfiguracionInstitucion>(StorageService.getConfig());
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.updateConfig(config);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Configuración Institucional del Sistema</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Datos institucionales para actas oficiales, fichas patrimoniales, RUC y correlativos de códigos.
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl font-bold text-xs">
          ¡Configuración guardada correctamente! Los cambios se aplicarán a todas las actas y fichas.
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Nombre Completo de la Institución *</label>
            <input
              type="text"
              value={config.nombre_institucion}
              onChange={e => setConfig({ ...config, nombre_institucion: e.target.value })}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">RUC *</label>
            <input
              type="text"
              value={config.ruc}
              onChange={e => setConfig({ ...config, ruc: e.target.value })}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Siglas Institucionales *</label>
            <input
              type="text"
              value={config.siglas}
              onChange={e => setConfig({ ...config, siglas: e.target.value })}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Prefijo de Código Patrimonial *</label>
            <input
              type="text"
              value={config.prefijo_codigo_patrimonial}
              onChange={e => setConfig({ ...config, prefijo_codigo_patrimonial: e.target.value })}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-blue-900"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Dirección Institucional</label>
            <input
              type="text"
              value={config.direccion}
              onChange={e => setConfig({ ...config, direccion: e.target.value })}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Pie de Página Oficial para Actas</label>
            <textarea
              value={config.actas_pie_pagina}
              onChange={e => setConfig({ ...config, actas_pie_pagina: e.target.value })}
              rows={2}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>GUARDAR CONFIGURACIÓN</span>
          </button>
        </div>
      </form>
    </div>
  );
};
