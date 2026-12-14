import React from 'react';
import { History, ShieldCheck, Eye, Lock } from 'lucide-react';
import { StorageService } from '../../services/storage';

export const AuditoriaModule: React.FC = () => {
  const auditLogs = StorageService.getAuditoria();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-bold text-slate-900">Control de Cambios y Registro de Auditoría</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Bitácora inalterable de acciones de usuarios, modificaciones de datos, transferencias y accesos.
          </p>
        </div>

        <span className="px-3 py-1 bg-purple-50 text-purple-800 border border-purple-200 font-mono text-xs font-bold rounded-xl">
          {auditLogs.length} registros auditados
        </span>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-semibold">
              <tr>
                <th className="p-3">Fecha / Hora</th>
                <th className="p-3">Usuario Responsable</th>
                <th className="p-3">Acción Auditada</th>
                <th className="p-3">Registro / Código Afectado</th>
                <th className="p-3">IP Origen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono text-slate-500 whitespace-nowrap">
                    {new Date(log.fecha_hora).toLocaleString('es-PE')}
                  </td>
                  <td className="p-3 font-bold text-slate-900">{log.usuario_nombre}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.accion.includes('CREAR')
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.accion.includes('EDITAR') || log.accion.includes('ASIGNAR')
                          ? 'bg-blue-100 text-blue-800'
                          : log.accion.includes('TRANSFERIR')
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {log.accion}
                    </span>
                  </td>
                  <td className="p-3 font-mono font-bold text-blue-900">{log.registro_afectado}</td>
                  <td className="p-3 font-mono text-slate-400">{log.ip_origen || '192.168.1.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
