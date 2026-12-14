import React from 'react';
import { BarChart3, TrendingUp, Boxes, ShieldAlert, KeyRound, UserCheck } from 'lucide-react';
import { StorageService } from '../../services/storage';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export const EstadisticasModule: React.FC = () => {
  const bienes = StorageService.getBienes();
  const areas = StorageService.getAreas();
  const usuarios = StorageService.getUsuarios();

  const totalBienes = bienes.length;
  const asignados = bienes.filter(b => b.estado_asignacion === 'Asignado').length;
  const operativos = bienes.filter(b => b.estado === 'Bueno').length;
  const tasaOperatividad = totalBienes > 0 ? Math.round((operativos / totalBienes) * 100) : 0;
  const usuariosConPermiso = usuarios.filter(u => StorageService.usuarioTienePermisoAgregarBienes(u)).length;

  // Asset Count breakdown by Area
  const areaCountData = areas.map(a => {
    const count = bienes.filter(b => b.area_id === a.id && b.estado !== 'Dado de Baja').length;
    return {
      name: a.codigo,
      nombreCompleto: a.nombre,
      bienes: count
    };
  });

  // State distribution data
  const estadoData = [
    { name: 'Bueno', valor: bienes.filter(b => b.estado === 'Bueno').length, color: '#10b981' },
    { name: 'Regular', valor: bienes.filter(b => b.estado === 'Regular').length, color: '#f59e0b' },
    { name: 'Malo', valor: bienes.filter(b => b.estado === 'Malo').length, color: '#ef4444' },
    { name: 'Inoperativo', valor: bienes.filter(b => b.estado === 'Inoperativo').length, color: '#9333ea' },
    { name: 'Dado de Baja', valor: bienes.filter(b => b.estado === 'Dado de Baja').length, color: '#64748b' }
  ].filter(e => e.valor > 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Módulo de Estadísticas y Métrica Patrimonial</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Análisis cuantitativo del volumen de bienes, tasa de operatividad y distribución por dependencia.
          </p>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white p-5 rounded-2xl shadow-md border border-slate-800">
          <div className="flex items-center justify-between text-blue-300 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Registrado</span>
            <Boxes className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{totalBienes} bienes</p>
          <p className="text-xs text-slate-300 mt-1">Activos en inventario</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Tasa de Operatividad</span>
            <ShieldAlert className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600 font-mono">{tasaOperatividad}%</p>
          <p className="text-xs text-slate-500 mt-1">{operativos} bienes en estado óptimo</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Porcentaje Asignado</span>
            <UserCheck className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-600 font-mono">
            {totalBienes > 0 ? `${Math.round((asignados / totalBienes) * 100)}%` : '0%'}
          </p>
          <p className="text-xs text-slate-500 mt-1">{asignados} bienes con custodia</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Usuarios Habilitados</span>
            <KeyRound className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-600 font-mono">{usuariosConPermiso}</p>
          <p className="text-xs text-slate-500 mt-1">Con permiso de registro</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Cantidad de Bienes por Área</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaCountData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: any) => [`${val} bienes`, 'Cantidad']}
                  labelFormatter={(label: any) => areaCountData.find(a => a.name === label)?.nombreCompleto || label}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="bienes" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Proporción por Estado Físico</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={estadoData}
                  dataKey="valor"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {estadoData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
