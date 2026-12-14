import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  Download,
  AlertCircle,
  CheckCircle2,
  FileCheck,
  RefreshCw,
  Info,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { ExcelService } from '../../services/excelService';
import { ImportSummary } from '../../types';

interface ImportExcelModuleProps {
  onImportCompleted: () => void;
}

export const ImportExcelModule: React.FC<ImportExcelModuleProps> = ({ onImportCompleted }) => {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [importedCount, setImportedCount] = useState<number | null>(null);

  const handleDownloadTemplate = () => {
    ExcelService.downloadTemplate();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  const processFile = (fileToProcess: File) => {
    setLoading(true);
    setImportedCount(null);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const result = ExcelService.parseExcelFile(buffer);
        setSummary(result);
      } catch (err) {
        console.error('Error procesando Excel:', err);
        alert('Error al leer el archivo Excel. Asegúrese de subir un formato .xlsx válido.');
      } finally {
        setLoading(false);
      }
    };

    reader.readAsArrayBuffer(fileToProcess);
  };

  const handleConfirmImport = () => {
    if (!summary || summary.bienes_validos.length === 0) return;

    const count = ExcelService.commitImport(summary.bienes_validos);
    setImportedCount(count);
    onImportCompleted();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Importación Masiva desde Excel</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Cargue el archivo Excel de bienes patrimoniales para validar registros, detectar duplicados y registrar activos masivamente.
          </p>
        </div>

        <button
          onClick={handleDownloadTemplate}
          className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Descargar Plantilla BIENES_PATRIMONIALES_1.xlsx</span>
        </button>
      </div>

      {/* File Upload Zone */}
      <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-400 text-center transition-colors">
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileChange}
          id="excel-upload"
          className="hidden"
        />
        <label htmlFor="excel-upload" className="cursor-pointer flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-3">
            <Upload className="w-8 h-8" />
          </div>
          <p className="text-sm font-bold text-slate-800">
            {file ? file.name : 'Arrastre y suelte su archivo Excel aquí o haga clic para examinar'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Soporta archivos .xlsx y .xls (Máximo 50 MB)</p>
        </label>
      </div>

      {loading && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-700">Analizando registros y validando duplicados...</p>
        </div>
      )}

      {/* Import Success Alert */}
      {importedCount !== null && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="text-sm font-bold">¡Importación Exitosa!</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              Se han registrado correctamente <strong>{importedCount} bienes patrimoniales</strong> en el sistema con su correspondiente historial y trazabilidad.
            </p>
          </div>
        </div>
      )}

      {/* Import Validation Summary Box (Requirement #21) */}
      {summary && importedCount === null && (
        <div className="space-y-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-blue-600" />
              <span>Resumen de Validación del Archivo Excel</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase">REGISTROS LEÍDOS</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{summary.total_leidos}</p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase">CORRECTOS / VÁLIDOS</span>
                <p className="text-2xl font-black text-emerald-700 mt-1">{summary.correctos}</p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] font-bold text-amber-700 uppercase">DUPLICADOS</span>
                <p className="text-2xl font-black text-amber-700 mt-1">{summary.duplicados}</p>
              </div>

              <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                <span className="text-[10px] font-bold text-red-700 uppercase">CON ERRORES</span>
                <p className="text-2xl font-black text-red-700 mt-1">{summary.con_errores}</p>
              </div>
            </div>

            {/* Error Detail Log */}
            {summary.errores_detalle.length > 0 && (
              <div className="mt-4 p-4 bg-red-50/60 rounded-xl border border-red-200 space-y-2">
                <h4 className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <span>Detalle de Errores Encontrados en Filas Excel</span>
                </h4>
                <div className="max-h-40 overflow-y-auto divide-y divide-red-100 text-xs text-red-800">
                  {summary.errores_detalle.map((err, i) => (
                    <div key={i} className="py-1.5 flex items-center justify-between">
                      <span>Fila {err.fila}: Campo <strong>{err.campo}</strong> — {err.mensaje}</span>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-red-200">{err.valor || 'Vacío'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confirm Import Action */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Se registrarán <strong>{summary.correctos} bienes patrimoniales</strong> válidos.
              </span>

              <button
                onClick={handleConfirmImport}
                disabled={summary.correctos === 0}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>CONFIRMAR E IMPORTAR {summary.correctos} BIENES</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
