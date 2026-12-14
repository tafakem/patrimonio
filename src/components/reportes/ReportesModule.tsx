import React, { useState } from 'react';
import { FileSpreadsheet, Download, FileText, Filter } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { ExcelService } from '../../services/excelService';
import { PDFService } from '../../services/pdfService';

export const ReportesModule: React.FC = () => {
  const bienes = StorageService.getBienes();
  const usuarios = StorageService.getUsuarios();
  const areas = StorageService.getAreas();
  const categorias = StorageService.getCategorias();

  const [tipoReporte, setTipoReporte] = useState('GENERAL');
  const [selectedUser, setSelectedUser] = useState('ALL');
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [selectedEstado, setSelectedEstado] = useState('ALL');

  const filteredBienes = bienes.filter(b => {
    if (tipoReporte === 'DISPONIBLES' && b.estado_asignacion !== 'Disponible') return false;
    if (tipoReporte === 'ASIGNADOS' && b.estado_asignacion !== 'Asignado') return false;
    if (tipoReporte === 'BAJAS' && b.estado !== 'Dado de Baja') return false;

    if (selectedUser !== 'ALL' && b.usuario_asignado_id !== selectedUser) return false;
    if (selectedArea !== 'ALL' && b.area_id !== selectedArea) return false;
    if (selectedCat !== 'ALL' && b.categoria_id !== selectedCat) return false;
    if (selectedEstado !== 'ALL' && b.estado !== selectedEstado) return false;

    return true;
  });

  const handleExportExcel = () => {
    ExcelService.exportBienesToExcel(filteredBienes, `REPORTE_${tipoReporte}_PATRIMONIO.xlsx`);
  };

  const handleExportPDF = () => {
    PDFService.generateReporteGeneralPDF(filteredBienes, `REPORTE INSTITUCIONAL — ${tipoReporte}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Módulo de Reportes Patrimoniales</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Generación de reportes institucionales, filtrado avanzado y exportación en PDF y Excel.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Excel</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-blue-600" />
          <span>Configuración y Filtros del Reporte</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tipo de Reporte</label>
            <select
              value={tipoReporte}
              onChange={e => setTipoReporte(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
            >
              <option value="GENERAL">Reporte General de Patrimonio</option>
              <option value="ASIGNADOS">Bienes Asignados</option>
              <option value="DISPONIBLES">Bienes Disponibles (Almacén)</option>
              <option value="BAJAS">Bienes Dados de Baja</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Por Usuario Custodio</label>
            <select
              value={selectedUser}
              onChange={e => setSelectedUser(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            >
              <option value="ALL">Todos los Usuarios</option>
              {usuarios.map(u => (
                <option key={u.id} value={u.id}>{u.nombres} {u.apellidos}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Por Área / Dependencia</label>
            <select
              value={selectedArea}
              onChange={e => setSelectedArea(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            >
              <option value="ALL">Todas las Áreas</option>
              {areas.map(a => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Por Categoría</label>
            <select
              value={selectedCat}
              onChange={e => setSelectedCat(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            >
              <option value="ALL">Todas las Categorías</option>
              {categorias.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Por Estado Físico</label>
            <select
              value={selectedEstado}
              onChange={e => setSelectedEstado(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="Bueno">Bueno</option>
              <option value="Regular">Regular</option>
              <option value="Malo">Malo</option>
              <option value="Inoperativo">Inoperativo</option>
            </select>
          </div>
        </div>
      </div>

      {/* Report Preview Table (WITHOUT PRICE / VALUE COLUMN) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <span className="text-xs font-bold">
            Vista Previa de Reporte: {filteredBienes.length} registros encontrados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 font-semibold border-b border-slate-200 text-slate-800">
              <tr>
                <th className="p-3">N°</th>
                <th className="p-3">Código</th>
                <th className="p-3">Categoría</th>
                <th className="p-3">Bien / Descripción</th>
                <th className="p-3">Marca / Modelo</th>
                <th className="p-3">N° Serie</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Área</th>
                <th className="p-3">Usuario Custodio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBienes.map((b, i) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono text-slate-400">{i + 1}</td>
                  <td className="p-3 font-mono font-bold text-blue-900">{b.codigo_patrimonial}</td>
                  <td className="p-3 text-slate-500">{b.categoria_nombre}</td>
                  <td className="p-3 font-medium text-slate-900">{b.denominacion}</td>
                  <td className="p-3 text-slate-600">{b.marca} / {b.modelo}</td>
                  <td className="p-3 font-mono text-[11px]">{b.numero_serie}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                      {b.estado}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600">{b.area_nombre}</td>
                  <td className="p-3 font-medium text-slate-800">{b.usuario_asignado_nombre || 'ALMACÉN'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
