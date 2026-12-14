import React, { useState } from 'react';
import { Database, Download, Upload, ShieldCheck, RefreshCw, CheckCircle2, History } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { BackupRegistro } from '../../types';

export const BackupsModule: React.FC = () => {
  const [backups, setBackups] = useState<BackupRegistro[]>(StorageService.getBackups());
  const [restoreSuccess, setRestoreSuccess] = useState(false);

  const handleCreateBackup = () => {
    const backup = StorageService.crearBackup('MANUAL');
    setBackups(StorageService.getBackups());

    // Trigger download of JSON backup file
    if (backup.data_json) {
      const blob = new Blob([backup.data_json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = backup.nombre_archivo;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (confirm('¿Está seguro de que desea restaurar la base de datos desde este archivo? Se reemplazarán los datos actuales.')) {
          const success = StorageService.restaurarBackup(text);
          if (success) {
            setRestoreSuccess(true);
            setBackups(StorageService.getBackups());
            setTimeout(() => setRestoreSuccess(false), 5000);
          } else {
            alert('Error al restaurar respaldo. Formato no compatible.');
          }
        }
      };

      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Módulo de Respaldos y Restauración</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Generación de respaldos de seguridad de la base de datos y restauración ante desastres.
          </p>
        </div>

        <button
          onClick={handleCreateBackup}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all shrink-0"
        >
          <Database className="w-4 h-4" />
          <span>CREAR RESPALDO AHORA</span>
        </button>
      </div>

      {restoreSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="text-sm font-bold">¡Base de Datos Restaurada Exitosamente!</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              Todos los bienes, usuarios, áreas e historiales han sido restaurados con éxito.
            </p>
          </div>
        </div>
      )}

      {/* Drag & Drop Restore Box */}
      <div className="bg-white p-6 rounded-2xl border-2 border-dashed border-slate-300 text-center">
        <label htmlFor="restore-upload" className="cursor-pointer block">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-2">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-800">Cargar Archivo JSON de Respaldo para Restauración</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Haga clic aquí para seleccionar el archivo .json</p>
        </label>
        <input
          type="file"
          accept=".json"
          id="restore-upload"
          onChange={handleRestoreFile}
          className="hidden"
        />
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <span className="text-xs font-bold flex items-center gap-2">
            <History className="w-4 h-4 text-blue-400" />
            <span>Historial de Respaldos de Seguridad</span>
          </span>
          <span className="text-xs font-mono text-slate-400">Total: {backups.length} archivos</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 font-semibold border-b border-slate-200 text-slate-800">
              <tr>
                <th className="p-3">Nombre del Archivo</th>
                <th className="p-3">Fecha de Creación</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Tamaño</th>
                <th className="p-3">Registros Totales</th>
                <th className="p-3">Creado Por</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backups.map(b => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-slate-900">{b.nombre_archivo}</td>
                  <td className="p-3 font-mono text-slate-600">
                    {new Date(b.fecha_creacion).toLocaleString('es-PE')}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                      {b.tipo}
                    </span>
                  </td>
                  <td className="p-3 font-mono">{b.tamano_kb} KB</td>
                  <td className="p-3 font-bold text-slate-900">{b.registros_totales} bienes</td>
                  <td className="p-3 text-slate-600">{b.creado_por}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
