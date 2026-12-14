import React, { useState } from 'react';
import { X, Repeat, UserCheck, ShieldCheck } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { PDFService } from '../../services/pdfService';
import { BienPatrimonial } from '../../types';

interface TransferenciaModalProps {
  bien: BienPatrimonial | null;
  isOpen: boolean;
  onClose: () => void;
  onTransferCompleted: () => void;
}

export const TransferenciaModal: React.FC<TransferenciaModalProps> = ({
  bien,
  isOpen,
  onClose,
  onTransferCompleted
}) => {
  if (!isOpen || !bien) return null;

  const usuarios = StorageService.getUsuarios();
  const areas = StorageService.getAreas();
  const ubicaciones = StorageService.getUbicaciones();

  const [usuarioDestinoId, setUsuarioDestinoId] = useState(usuarios[0]?.id || '');
  const [areaDestinoId, setAreaDestinoId] = useState(bien.area_id);
  const [ubicacionDestinoId, setUbicacionDestinoId] = useState(bien.ubicacion_id);
  const [motivo, setMotivo] = useState('Reorganización de personal y reasignación de funciones.');
  const [documentoRef, setDocumentoRef] = useState(`Acta de Transferencia N° 0${Math.floor(Math.random() * 80 + 10)}-2026`);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuarioDestinoId) {
      alert('Por favor seleccione el usuario destinatario.');
      return;
    }

    const updated = StorageService.transferirBien(
      bien.id,
      usuarioDestinoId,
      areaDestinoId,
      ubicacionDestinoId,
      motivo,
      documentoRef
    );

    if (updated) {
      alert(`¡Bien ${bien.codigo_patrimonial} reasignado correctamente a ${updated.usuario_asignado_nombre}!`);
      onTransferCompleted();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-900">
            <Repeat className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-sm">Transferencia / Reasignación de Bien</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bien Reference Banner */}
        <div className="my-4 p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs space-y-1">
          <p className="font-mono font-bold text-blue-900">{bien.codigo_patrimonial}</p>
          <p className="font-bold text-slate-900">{bien.denominacion}</p>
          <p className="text-slate-600">
            Custodio Actual: <strong>{bien.usuario_asignado_nombre || 'Disponible en Almacén'}</strong> ({bien.area_nombre})
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nuevo Usuario Destinatario *
            </label>
            <select
              value={usuarioDestinoId}
              onChange={e => {
                const uId = e.target.value;
                setUsuarioDestinoId(uId);
                // Auto sync area
                const u = usuarios.find(x => x.id === uId);
                if (u && u.area_id) setAreaDestinoId(u.area_id);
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
              <label className="block font-semibold text-slate-700 mb-1">Nueva Área *</label>
              <select
                value={areaDestinoId}
                onChange={e => setAreaDestinoId(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
              >
                {areas.map(a => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nueva Ubicación *</label>
              <select
                value={ubicacionDestinoId}
                onChange={e => setUbicacionDestinoId(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
              >
                {ubicaciones.map(u => (
                  <option key={u.id} value={u.id}>{u.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Documento de Referencia / Acta *</label>
            <input
              type="text"
              value={documentoRef}
              onChange={e => setDocumentoRef(e.target.value)}
              placeholder="Ej. Acta N° 001-2026"
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Motivo de la Transferencia *</label>
            <textarea
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              rows={2}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
              required
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Confirmar Transferencia</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
