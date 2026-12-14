import React, { useState } from 'react';
import { QrCode, Search, X, ShieldCheck } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { BienPatrimonial } from '../../types';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBien: (bien: BienPatrimonial) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onSelectBien
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchInput.trim()) return;

    const found = StorageService.getBienByCodigo(searchInput.trim());
    if (found) {
      setErrorMsg('');
      onSelectBien(found);
      onClose();
    } else {
      setErrorMsg(`No se encontró ningún bien con el código o serie "${searchInput}".`);
    }
  };

  const sampleCodes = ['PAT-2026-000101', 'PAT-2026-000106', 'PAT-2026-000108', 'PF3X892A'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-900">
            <QrCode className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-sm">Escáner / Búsqueda por Código QR</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-4 text-center p-6 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
          <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center">
            <QrCode className="w-10 h-10 animate-pulse" />
          </div>
          <p className="text-xs font-semibold text-slate-700">Simulador de Lectura de Código QR</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Escanee con la cámara o ingrese el Código Patrimonial / Serie del bien
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Código Patrimonial o Serie del Bien:
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Ej. PAT-2026-000101 o PF3X892A"
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                autoFocus
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 bg-red-50 text-red-700 rounded-lg text-xs border border-red-200">
              {errorMsg}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Ver Ficha
            </button>
          </div>
        </form>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <p className="text-[10px] text-slate-500 font-medium mb-1.5">Códigos de prueba disponibles:</p>
          <div className="flex flex-wrap gap-1.5">
            {sampleCodes.map(code => (
              <button
                key={code}
                onClick={() => {
                  setSearchInput(code);
                  const found = StorageService.getBienByCodigo(code);
                  if (found) {
                    onSelectBien(found);
                    onClose();
                  }
                }}
                className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded text-[10px] font-mono transition-colors"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
