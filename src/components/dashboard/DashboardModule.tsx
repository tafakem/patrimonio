import React from 'react';
import {
  Boxes,
  UserCheck,
  PackageCheck,
  AlertTriangle,
  Laptop,
  Printer,
  Armchair,
  Tv,
  Plus,
  ArrowUpRight,
  ShieldAlert,
  KeyRound
} from 'lucide-react';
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
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { StorageService } from '../../services/storage';
import { AuthService } from '../../services/authService';
import { BienPatrimonial } from '../../types';

interface DashboardModuleProps {
  onSelectModule: (module: string) => void;
  onOpenNuevoBien: () => void;
  onSelectBien: (bien: BienPatrimonial) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  onSelectModule,
  onOpenNuevoBien,
  onSelectBien
}) => {
  const bienes = StorageService.getBienes();
  const areas = StorageService.getAreas();
  const usuarios = StorageService.getUsuarios();
  const movimientos = StorageService.getMovimientos();
  const config = StorageService.getConfig();
  const currentUser = AuthService.getCurrentUser();

  const isUser = AuthService.isRegularUser();
  const canAddBienes = AuthService.canCreateBienes();

  const activeBienes = isUser
    ? bienes.filter(b => b.usuario_asignado_id === currentUser.id)
    : bienes;

  const totalBienes = activeBienes.length;
  const asignados = activeBienes.filter(b => b.estado_asignacion === 'Asignado').length;
  const disponibles = activeBienes.filter(b => b.estado_asignacion === 'Disponible').length;
  const enMantenimiento = activeBienes.filter(b => (b.estado as string) === 'En Mantenimiento' || b.estado_asignacion === 'En Transferencia').length;
  const bajas = activeBienes.filter(b => b.estado === 'Dado de Baja').length;

  const usuariosConPermisoCount = usuarios.filter(u => StorageService.usuarioTienePermisoAgregarBienes(u)).length;

  const computoCount = activeBienes.filter(b => b.categoria_id === 'cat-computo').length;
  const impresionCount = activeBienes.filter(b => b.categoria_id === 'cat-impresion').length;
  const mobiliarioCount = activeBienes.filter(b => b.categoria_id === 'cat-mobiliario').length;
  const equiposCount = activeBienes.filter(b => b.categoria_id === 'cat-equipos').length;

  const areaData = areas.map(a => {
    const count = activeBienes.filter(b => b.area_id === a.id && b.estado !== 'Dado de Baja').length;
    return {
      name: a.codigo,
      nombreCompleto: a.nombre,
      bienes: count
    };
  });

  const catData = [
    { name: 'Equipos Cómputo', value: computoCount, color: '#2563eb' },
    { name: 'Impresión y Escaneo', value: impresionCount, color: '#0284c7' },
    { name: 'Mobiliario y Enseres', value: mobiliarioCount, color: '#059669' },
    { name: 'Equipos Electrónicos', value: equiposCount, color: '#d97706' },
    { name: 'Varios', value: activeBienes.length - (computoCount + impresionCount + mobiliarioCount + equiposCount), color: '#64748b' }
  ].filter(c => c.value > 0);

  const estadoData = [
    { name: 'Bueno', count: activeBienes.filter(b => b.estado === 'Bueno').length, color: '#10b981' },
    { name: 'Regular', count: activeBienes.filter(b => b.estado === 'Regular').length, color: '#f59e0b' },
    { name: 'Malo', count: activeBienes.filter(b => b.estado === 'Malo').length, color: '#ef4444' },
    { name: 'Inoperativo', count: activeBienes.filter(b => b.estado === 'Inoperativo').length, color: '#9333ea' },
    { name: 'Dado de Baja', count: bajas, color: '#64748b' }
  ].filter(e => e.count > 0);

  const evolutionData = [
    { mes: 'Ene', altas: 12, asignaciones: 8 },
    { mes: 'Feb', altas: 8, asignaciones: 11 },
    { mes: 'Mar', altas: 15, asignaciones: 14 },
    { mes: 'Abr', altas: 6, asignaciones: 5 },
    { mes: 'May', altas: 10, asignaciones: 9 },
    { mes: 'Jun', altas: activeBienes.length, asignaciones: asignados }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30">
              {currentUser.rol === 'ADMINISTRADOR'
                ? 'Panel Administrador'
                : currentUser.rol === 'RESPONSABLE_PATRIMONIO'
                ? 'Panel de Control Patrimonial'
                : 'Panel de Usuario Responsable'}
            </span>
            <span className="text-xs text-slate-400">· {config.nombre_institucion}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Bienvenido, {currentUser.nombres} {currentUser.apellidos}
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
            {isUser
              ? 'Consulte y gestione la relación de bienes patrimoniales bajo su custodia individual.'
              : 'Sistema descentralizado de registro, trazabilidad e inventario patrimonial institucional.'}
          </p>
        </div>

        {canAddBienes && (
          <button
            onClick={onOpenNuevoBien}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ AGREGAR BIEN</span>
          </button>
        )}
      </div>

      {/* KPI METRICS (WITHOUT PRICE / COST FIELDS) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Bienes</span>
            <Boxes className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900 tracking-tight">{totalBienes}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-1">Registrados en sistema</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Asignados</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-600 tracking-tight">{asignados}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-1">
              {totalBienes > 0 ? `${Math.round((asignados / totalBienes) * 100)}% del total` : '0%'}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Disponibles</span>
            <PackageCheck className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <p className="text-2xl font-black text-sky-600 tracking-tight">{disponibles}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-1">En Almacén Central</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Mantenimiento</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-black text-amber-600 tracking-tight">{enMantenimiento}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-1">En servicio técnico</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Dados de Baja</span>
            <ShieldAlert className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-500 tracking-tight">{bajas}</p>
            <p className="text-[10px] text-slate-500 font-medium mt-1">Retirados del inventario</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white p-4 rounded-xl shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-blue-200 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Permisos Registro</span>
            <KeyRound className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-400 tracking-tight">{usuariosConPermisoCount}</p>
            <p className="text-[10px] text-slate-300 font-medium mt-1">Usuarios autorizados</p>
          </div>
        </div>
      </div>

      {/* QUICK CATEGORY STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Laptop className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Equipos de Cómputo</p>
            <p className="text-base font-bold text-slate-900">{computoCount} bienes</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-lg">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Impresión y Escaneo</p>
            <p className="text-base font-bold text-slate-900">{impresionCount} bienes</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <Armchair className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Mobiliario y Enseres</p>
            <p className="text-base font-bold text-slate-900">{mobiliarioCount} bienes</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Equipos Electrónicos</p>
            <p className="text-base font-bold text-slate-900">{equiposCount} bienes</p>
          </div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Bienes Patrimoniales por Área</h3>
              <p className="text-xs text-slate-500">Distribución física por dependencia</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: any) => [val, 'Cantidad de Bienes']}
                  labelFormatter={(label: any) => areaData.find(a => a.name === label)?.nombreCompleto || label}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="bienes" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Distribución por Tipo y Categoría</h3>
              <p className="text-xs text-slate-500">Proporción del patrimonio por rubro</p>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={catData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {catData.map((entry, index) => (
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
