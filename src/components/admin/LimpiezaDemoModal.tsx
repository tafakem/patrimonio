import React, { useState } from 'react';
import { ShieldAlert, Trash2, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { StorageService } from '../../services/storage';

interface LimpiezaDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCleanCompleted: () => void;
}

export const LimpiezaDemoModal: React.FC<LimpiezaDemoModalProps> = ({
  isOpen,
  onClose,
  onCleanCompleted
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [step, setStep] = useState<1 | 2>(1);

  if (!isOpen) return null;

  const handleExecuteClean = () => {
    if (confirmText.trim().toUpperCase() !== 'ELIMINAR') {
      alert('Por favor escriba la palabra ELIMINAR para confirmar la acción.');
      return;
    }

    const res = StorageService.eliminarDatosFicticios();
    alert(`¡Limpieza completada! Se eliminaron ${res.bienesEliminados} bienes ficticios y ${res.usuariosEliminados} usuarios de demostración. Las fotografías del catálogo y el Administrador Principal han sido conservados.`);
    onCleanCompleted();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-red-200">
        <div className="flex items-center justify-between pb-3 border-b border-red-100">
          <div className="flex items-center gap-2 text-red-700">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h3 className="font-bold text-sm">Eliminar Datos Ficticios de Demostración</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 1 ? (
          <div className="my-4 space-y-4 text-xs">
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="font-bold text-sm">
                  "Esta acción eliminará los datos de demostración del sistema. Las fotografías del catálogo de productos serán conservadas. ¿Está seguro de continuar?"
                </p>
              </div>
              <p className="text-amber-800 text-[11px] leading-relaxed">
                Esta función limpia los registros de prueba previos a la puesta en producción. No eliminará la cuenta del Administrador Principal ni las fotografías base.
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md"
              >
                <Trash2 className="w-4 h-4" />
                <span>Siguiente: Doble Confirmación</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="my-4 space-y-4 text-xs">
            <div className="p-4 bg-red-50 border border-red-200 text-red-900 rounded-xl space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-red-800">
                SEGUNDA CONFIRMACIÓN REQUERIDA
              </h4>
              <p className="text-slate-700">
                Escriba la palabra <strong className="text-red-700 font-mono">ELIMINAR</strong> en la casilla inferior para autorizar la depuración de datos de prueba:
              </p>

              <input
                type="text"
                value={confirmText}
                onChange={e => setConfirmText(e.target.value)}
                placeholder="Escriba ELIMINAR"
                className="w-full px-3 py-2 bg-white border border-red-300 rounded-xl font-mono text-sm font-bold text-red-900 uppercase"
                autoFocus
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium"
              >
                Atrás
              </button>
              <button
                type="button"
                onClick={handleExecuteClean}
                disabled={confirmText.trim().toUpperCase() !== 'ELIMINAR'}
                className="px-6 py-2.5 bg-red-700 hover:bg-red-800 disabled:opacity-40 text-white font-black rounded-xl flex items-center gap-1.5 shadow-lg shadow-red-700/20"
              >
                <Trash2 className="w-4 h-4" />
                <span>CONFIRMAR Y ELIMINAR DATOS FICTICIOS</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
