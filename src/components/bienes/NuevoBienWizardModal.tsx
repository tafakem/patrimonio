import React, { useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Laptop,
  Printer,
  Armchair,
  Tv,
  Box,
  Sparkles,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { PDFService } from '../../services/pdfService';
import { AuthService } from '../../services/authService';
import { BienPatrimonial, EstadoBien } from '../../types';

interface NuevoBienWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBienCreated: (bien: BienPatrimonial) => void;
}

export const NuevoBienWizardModal: React.FC<NuevoBienWizardModalProps> = ({
  isOpen,
  onClose,
  onBienCreated
}) => {
  const [step, setStep] = useState<number>(1);

  const currentUser = AuthService.getCurrentUser();
  const canAdd = AuthService.canCreateBienes();

  // Storage data
  const categorias = StorageService.getCategorias();
  const tiposBien = StorageService.getTiposBien();
  const areas = StorageService.getAreas();
  const ubicaciones = StorageService.getUbicaciones();
  const usuarios = StorageService.getUsuarios();
  const config = StorageService.getConfig();

  // Wizard state
  const [selectedCatId, setSelectedCatId] = useState<string>('cat-computo');
  const [selectedTipoId, setSelectedTipoId] = useState<string>('tb-laptop');

  // Form Fields (PRICE EXCLUDED)
  const [denominacion, setDenominacion] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [numeroSerie, setNumeroSerie] = useState('');
  const [codigoInterno, setCodigoInterno] = useState('');
  const [color, setColor] = useState('Negro/Gris');
  const [estadoFisico, setEstadoFisico] = useState<EstadoBien>('Bueno');
  const [fechaAdquisicion, setFechaAdquisicion] = useState(new Date().toISOString().slice(0, 10));
  const [documentoAdquisicion, setDocumentoAdquisicion] = useState<'Factura' | 'Orden de Compra' | 'Pecosa' | 'Donación'>('Factura');
  const [numeroDocumento, setNumeroDocumento] = useState('F001-000000');
  const [proveedor, setProveedor] = useState('PROVEEDOR TECNOLÓGICO S.A.C.');
  const [fotografiaUrl, setFotografiaUrl] = useState('https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80');

  // Specs dynamic map
  const [specMap, setSpecMap] = useState<Record<string, string>>({
    procesador: 'Intel Core i7 13va Gen',
    ram: '16 GB DDR4',
    disco: '512 GB SSD NVMe',
    pantalla: '15.6" Full HD IPS'
  });

  // Assignment step
  const [areaId, setAreaId] = useState<string>(currentUser.area_id || areas[0]?.id || '');
  const [ubicacionId, setUbicacionId] = useState<string>(ubicaciones[0]?.id || '');
  const [usuarioId, setUsuarioId] = useState<string>(currentUser.id); // Default to current user for decentralized registration!
  const [observaciones, setObservaciones] = useState('Registrado mediante descentralización patrimonial.');

  if (!isOpen) return null;

  // STRICT PERMISSION CHECK AT BACKEND LEVEL (REQUIREMENT #5)
  if (!canAdd) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-red-200 text-center space-y-4">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Acceso Denegado</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            El usuario <strong>{currentUser.nombres} {currentUser.apellidos}</strong> no cuenta con el permiso activo de <strong>"Registrar / Añadir bienes"</strong>. Solicite la habilitación al Administrador o Responsable de Patrimonio.
          </p>
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            Entendido
          </button>
        </div>
      </div>
    );
  }

  const currentCat = categorias.find(c => c.id === selectedCatId) || categorias[0];
  const currentTipo = tiposBien.find(t => t.id === selectedTipoId) || tiposBien[0];
  const filteredTipos = tiposBien.filter(t => t.categoria_id === selectedCatId);

  const handleNextStep = () => {
    if (step === 1 && !selectedCatId) return;
    if (step === 2 && !selectedTipoId) return;
    if (step === 3 && !denominacion.trim()) {
      alert('Por favor ingrese la denominación o descripción del bien.');
      return;
    }
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => setStep(prev => prev - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const areaObj = areas.find(a => a.id === areaId) || areas[0];
      const ubicObj = ubicaciones.find(u => u.id === ubicacionId) || ubicaciones[0];
      const userObj = usuarios.find(u => u.id === usuarioId);

      const count = StorageService.getBienes().length + 101;
      const autoCode = `${config.prefijo_codigo_patrimonial}${count.toString().padStart(6, '0')}`;

      const nuevoBien: BienPatrimonial = {
        id: 'bien-' + Date.now(),
        codigo_patrimonial: autoCode,
        codigo_interno: codigoInterno || autoCode,
        tipo_bien_id: currentTipo.id,
        tipo_bien_nombre: currentTipo.nombre,
        categoria_id: currentCat.id,
        categoria_nombre: currentCat.nombre,
        denominacion,
        marca: marca || 'Genérica',
        modelo: modelo || 'Estándar',
        numero_serie: numeroSerie || 'S/N',
        color,
        caracteristicas_tecnicas: specMap,
        estado: estadoFisico,
        estado_asignacion: userObj ? 'Asignado' : 'Disponible',
        fecha_adquisicion: fechaAdquisicion,
        fecha_ingreso: new Date().toISOString().slice(0, 10),
        documento_adquisicion: documentoAdquisicion,
        numero_documento: numeroDocumento,
        proveedor,
        area_id: areaObj.id,
        area_nombre: areaObj.nombre,
        ubicacion_id: ubicObj.id,
        ubicacion_nombre: ubicObj.nombre,
        usuario_asignado_id: userObj?.id,
        usuario_asignado_nombre: userObj ? `${userObj.nombres} ${userObj.apellidos}` : undefined,
        usuario_asignado_dni: userObj?.dni,
        usuario_asignado_cargo: userObj?.cargo,
        fotografia_url: fotografiaUrl,
        observaciones,
        creado_en: new Date().toISOString(),
        actualizado_en: new Date().toISOString(),
        es_demo: false
      };

      const saved = StorageService.saveBien(nuevoBien);
      onBienCreated(saved);

      if (confirm('¡Bien patrimonial registrado exitosamente! ¿Desea descargar e imprimir la Ficha Patrimonial PDF ahora?')) {
        PDFService.generateFichaPatrimonial(saved);
      }

      onClose();
    } catch (err: any) {
      alert(err.message || 'Error al registrar bien.');
    }
  };

  const getCatIcon = (iconName: string) => {
    switch (iconName) {
      case 'Laptop': return <Laptop className="w-8 h-8" />;
      case 'Printer': return <Printer className="w-8 h-8" />;
      case 'Armchair': return <Armchair className="w-8 h-8" />;
      case 'Tv': return <Tv className="w-8 h-8" />;
      default: return <Box className="w-8 h-8" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full my-8 shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Wizard Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div>
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">
              ASISTENTE PASO {step} DE 5
            </span>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>REGISTRO DIRECTO DE BIEN PATRIMONIAL</span>
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-full bg-slate-100 h-1.5 flex">
          <div className="bg-blue-600 h-1.5 transition-all duration-300" style={{ width: `${(step / 5) * 100}%` }} />
        </div>

        {/* Wizard Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="text-center mb-6">
                <h3 className="text-base font-bold text-slate-900">Paso 1: Seleccionar Categoría del Bien</h3>
                <p className="text-xs text-slate-500 mt-1">Elija el rubro al que pertenece el activo patrimonial</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {categorias.map(cat => (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCatId(cat.id);
                      const firstTipo = tiposBien.find(t => t.categoria_id === cat.id);
                      if (firstTipo) setSelectedTipoId(firstTipo.id);
                    }}
                    className={`p-5 rounded-2xl border-2 text-center cursor-pointer transition-all ${
                      selectedCatId === cat.id
                        ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-md ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="w-14 h-14 mx-auto mb-3 bg-white rounded-xl shadow-xs border border-slate-100 flex items-center justify-center text-blue-600">
                      {getCatIcon(cat.icono)}
                    </div>
                    <h4 className="text-xs font-bold">{cat.nombre}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">{cat.descripcion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="text-center mb-6">
                <h3 className="text-base font-bold text-slate-900">Paso 2: Seleccionar Tipo Específico de Bien</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Categoría seleccionada: <strong className="text-blue-600">{currentCat.nombre}</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredTipos.map(tipo => (
                  <div
                    key={tipo.id}
                    onClick={() => {
                      setSelectedTipoId(tipo.id);
                      setDenominacion(`${tipo.nombre} ${marca}`.trim());
                    }}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedTipoId === tipo.id
                        ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-sm font-bold'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-600 shrink-0" />
                      <span className="text-xs">{tipo.nombre}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-900">Paso 3: Ficha Técnica y Características Especificas</h3>
                <p className="text-xs text-slate-500">
                  Formulario adaptado para: <strong className="text-blue-600">{currentTipo.nombre}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Denominación / Nombre del Bien *
                  </label>
                  <input
                    type="text"
                    value={denominacion}
                    onChange={e => setDenominacion(e.target.value)}
                    placeholder="Ej. Laptop Lenovo ThinkPad E14 Gen 4"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-blue-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Marca *</label>
                  <input
                    type="text"
                    value={marca}
                    onChange={e => setMarca(e.target.value)}
                    placeholder="Ej. Lenovo / HP / Dell"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Modelo *</label>
                  <input
                    type="text"
                    value={modelo}
                    onChange={e => setModelo(e.target.value)}
                    placeholder="Ej. ThinkPad E14"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Número de Serie *</label>
                  <input
                    type="text"
                    value={numeroSerie}
                    onChange={e => setNumeroSerie(e.target.value)}
                    placeholder="Ej. PF3X892A (o S/N)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:bg-white focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Estado de Conservación *</label>
                  <select
                    value={estadoFisico}
                    onChange={e => setEstadoFisico(e.target.value as EstadoBien)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Bueno">Bueno (Operativo)</option>
                    <option value="Regular">Regular (Desgaste menor)</option>
                    <option value="Malo">Malo (Requiere reparación)</option>
                    <option value="Inoperativo">Inoperativo</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-800">
                  Especificaciones Técnicas para {currentTipo.nombre}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {currentTipo.campos_especificos.map(fieldKey => (
                    <div key={fieldKey}>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1 uppercase">
                        {fieldKey.replace(/_/g, ' ')}
                      </label>
                      <input
                        type="text"
                        value={specMap[fieldKey] || ''}
                        onChange={e => setSpecMap({ ...specMap, [fieldKey]: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-900">Paso 4: Documentación y Fotografía del Bien</h3>
                <p className="text-xs text-slate-500">Documento de ingreso e imagen del catálogo</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fecha de Ingreso / Adquisición</label>
                  <input
                    type="date"
                    value={fechaAdquisicion}
                    onChange={e => setFechaAdquisicion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Documento de Ingreso</label>
                  <select
                    value={documentoAdquisicion}
                    onChange={e => setDocumentoAdquisicion(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  >
                    <option value="Factura">Factura</option>
                    <option value="Orden de Compra">Orden de Compra</option>
                    <option value="Pecosa">PECOSA</option>
                    <option value="Donación">Donación / Resolución</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Número de Documento</label>
                  <input
                    type="text"
                    value={numeroDocumento}
                    onChange={e => setNumeroDocumento(e.target.value)}
                    placeholder="Ej. F001-001248"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Proveedor / Origen</label>
                  <input
                    type="text"
                    value={proveedor}
                    onChange={e => setProveedor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">URL Fotografía del Bien</label>
                  <input
                    type="text"
                    value={fotografiaUrl}
                    onChange={e => setFotografiaUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-900">Paso 5: Ubicación y Asignación de Responsabilidad</h3>
                <p className="text-xs text-slate-500">Asigne el bien bajo su propia custodia o de otro usuario</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Área / Dependencia *</label>
                  <select
                    value={areaId}
                    onChange={e => setAreaId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                  >
                    {areas.map(a => (
                      <option key={a.id} value={a.id}>{a.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Ubicación / Oficina *</label>
                  <select
                    value={ubicacionId}
                    onChange={e => setUbicacionId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                  >
                    {ubicaciones.map(u => (
                      <option key={u.id} value={u.id}>{u.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Usuario Responsable Asignado *
                  </label>
                  <select
                    value={usuarioId}
                    onChange={e => setUsuarioId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    {usuarios.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.nombres} {u.apellidos} — DNI: {u.dni} ({u.cargo})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Observaciones</label>
                  <textarea
                    value={observaciones}
                    onChange={e => setObservaciones(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Controls */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between">
          <button
            type="button"
            onClick={step === 1 ? onClose : handlePrevStep}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{step === 1 ? 'Cancelar' : 'Anterior'}</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1 shadow-sm transition-colors"
            >
              <span>Siguiente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>REGISTRAR Y GUARDAR BIEN</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
