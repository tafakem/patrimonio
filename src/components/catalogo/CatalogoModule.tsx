import React, { useState } from 'react';
import {
  Search,
  Grid,
  List,
  QrCode,
  FileText,
  User,
  Plus,
  Repeat,
  Download,
  Boxes
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { AuthService } from '../../services/authService';
import { ExcelService } from '../../services/excelService';
import { PDFService } from '../../services/pdfService';
import { BienPatrimonial } from '../../types';

interface CatalogoModuleProps {
  onOpenFicha: (bien: BienPatrimonial) => void;
  onOpenNuevoBien: () => void;
  onOpenTransferencia?: (bien: BienPatrimonial) => void;
  onlyUserBienes?: boolean;
}

export const CatalogoModule: React.FC<CatalogoModuleProps> = ({
  onOpenFicha,
  onOpenNuevoBien,
  onOpenTransferencia,
  onlyUserBienes = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('ALL');
  const [selectedEstado, setSelectedEstado] = useState('ALL');
  const [selectedAsignacion, setSelectedAsignacion] = useState('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const allBienes = StorageService.getBienes();
  const categorias = StorageService.getCategorias();
  const currentUser = AuthService.getCurrentUser();

  const isRegularUser = AuthService.isRegularUser() || onlyUserBienes;
  const canAddBienes = AuthService.canCreateBienes();

  // STRICT ACCESS CONTROL
  const baseBienes = isRegularUser
    ? allBienes.filter(b => b.usuario_asignado_id === currentUser.id)
    : allBienes;

  const filteredBienes = baseBienes.filter(b => {
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !query ||
      b.codigo_patrimonial.toLowerCase().includes(query) ||
      (b.codigo_interno && b.codigo_interno.toLowerCase().includes(query)) ||
      b.denominacion.toLowerCase().includes(query) ||
      b.marca.toLowerCase().includes(query) ||
      b.modelo.toLowerCase().includes(query) ||
      b.numero_serie.toLowerCase().includes(query) ||
      b.area_nombre.toLowerCase().includes(query) ||
      (b.usuario_asignado_nombre && b.usuario_asignado_nombre.toLowerCase().includes(query)) ||
      (b.usuario_asignado_dni && b.usuario_asignado_dni.includes(query));

    const matchesCat = selectedCategoria === 'ALL' || b.categoria_id === selectedCategoria;
    const matchesEstado = selectedEstado === 'ALL' || b.estado === selectedEstado;
    const matchesAsignacion = selectedAsignacion === 'ALL' || b.estado_asignacion === selectedAsignacion;

    return matchesSearch && matchesCat && matchesEstado && matchesAsignacion;
  });

  const handleExportExcel = () => {
    ExcelService.exportBienesToExcel(filteredBienes, `INVENTARIO_PATRIMONIAL_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handleExportPDF = () => {
    PDFService.generateReporteGeneralPDF(filteredBienes, isRegularUser ? `BIENES ASIGNADOS A ${currentUser.nombres} ${currentUser.apellidos}` : 'INVENTARIO PATRIMONIAL GENERAL');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {isRegularUser ? 'Mis Bienes Patrimoniales Asignados' : 'Catálogo General de Bienes Patrimoniales'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isRegularUser
              ? `Relación oficial de ${filteredBienes.length} activos bajo su responsabilidad.`
              : `Catálogo visual e inventario de ${filteredBienes.length} activos patrimoniales.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* SHOW BUTTON ONLY IF USER HAS PERMISSION (REQUIREMENT #2 & #13) */}
          {canAddBienes && (
            <button
              onClick={onOpenNuevoBien}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>+ Agregar bien</span>
            </button>
          )}

          <button
            onClick={handleExportExcel}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-medium rounded-xl text-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-medium rounded-xl text-xs flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por código, serie, marca, modelo, usuario, DNI..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedCategoria}
              onChange={e => setSelectedCategoria(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-600"
            >
              <option value="ALL">Todas las Categorías</option>
              {categorias.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedEstado}
              onChange={e => setSelectedEstado(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-600"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="Bueno">Bueno</option>
              <option value="Regular">Regular</option>
              <option value="Malo">Malo</option>
              <option value="Inoperativo">Inoperativo</option>
              <option value="Dado de Baja">Dado de Baja</option>
            </select>
          </div>
        </div>
      </div>

      {/* CATALOG GRID VIEW */}
      {viewMode === 'grid' ? (
        filteredBienes.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <Boxes className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No se encontraron bienes patrimoniales</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBienes.map(bien => (
              <div
                key={bien.id}
                onClick={() => onOpenFicha(bien)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={bien.fotografia_url || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'}
                      alt={bien.denominacion}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-900/90 text-white backdrop-blur-xs">
                        {bien.codigo_patrimonial}
                      </span>
                    </div>

                    <div className="absolute top-2 right-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          bien.estado === 'Bueno'
                            ? 'bg-emerald-500/90 text-white'
                            : bien.estado === 'Regular'
                            ? 'bg-amber-500/90 text-white'
                            : 'bg-slate-700/90 text-white'
                        }`}
                      >
                        {bien.estado}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">
                      {bien.categoria_nombre} · {bien.tipo_bien_nombre}
                    </p>

                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
                      {bien.denominacion}
                    </h3>

                    <div className="text-[11px] text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Marca / Modelo:</span>
                        <span className="font-medium text-slate-800 truncate max-w-[130px]">
                          {bien.marca} {bien.modelo}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Serie:</span>
                        <span className="font-mono font-medium text-slate-800 text-[10px]">
                          {bien.numero_serie}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Área:</span>
                        <span className="font-medium text-slate-800 truncate max-w-[130px]">
                          {bien.area_nombre}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="text-[10px] font-medium text-slate-700 truncate">
                      {bien.usuario_asignado_nombre || 'Disponible en Almacén'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {onOpenTransferencia && AuthService.canAssignBienes() && bien.estado !== 'Dado de Baja' && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onOpenTransferencia(bien);
                        }}
                        className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="Reasignar / Transferir"
                      >
                        <Repeat className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <QrCode className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* TABLE VIEW (WITHOUT PRICE / VALUE COLUMN) */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-900 text-white font-semibold">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Bien / Descripción</th>
                  <th className="p-3">Marca / Modelo</th>
                  <th className="p-3">N° Serie</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Área</th>
                  <th className="p-3">Usuario Custodio</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBienes.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono font-bold text-blue-900">{b.codigo_patrimonial}</td>
                    <td className="p-3 font-medium text-slate-900 max-w-xs">{b.denominacion}</td>
                    <td className="p-3 text-slate-600">{b.marca} / {b.modelo}</td>
                    <td className="p-3 font-mono text-[11px]">{b.numero_serie}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {b.estado}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">{b.area_nombre}</td>
                    <td className="p-3 text-slate-800 font-medium">
                      {b.usuario_asignado_nombre || 'DISPONIBLE'}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onOpenFicha(b)}
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold rounded-lg text-[11px] transition-colors"
                      >
                        Ficha
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
