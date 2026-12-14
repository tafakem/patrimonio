import React from 'react';
import {
  X,
  Printer,
  Download,
  User,
  History,
  ShieldAlert,
  Repeat,
  PackageCheck,
  FileCheck2
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { StorageService } from '../../services/storage';
import { PDFService } from '../../services/pdfService';
import { AuthService } from '../../services/authService';
import { BienPatrimonial } from '../../types';

interface FichaPatrimonialModalProps {
  bien: BienPatrimonial | null;
  onClose: () => void;
  onOpenTransferencia?: (bien: BienPatrimonial) => void;
  onOpenDevolucion?: (bien: BienPatrimonial) => void;
  onOpenBaja?: (bien: BienPatrimonial) => void;
}

export const FichaPatrimonialModal: React.FC<FichaPatrimonialModalProps> = ({
  bien,
  onClose,
  onOpenTransferencia,
  onOpenDevolucion,
  onOpenBaja
}) => {
  if (!bien) return null;

  const config = StorageService.getConfig();
  const movimientos = StorageService.getMovimientosByBien(bien.id);

  const handleDownloadPDF = () => {
    PDFService.generateFichaPatrimonial(bien, movimientos);
  };

  const handlePrint = () => {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (doc) {
        doc.open();
        doc.write(`
          <!DOCTYPE html>
          <html lang="es">
          <head>
            <meta charset="UTF-8">
            <title>Ficha Patrimonial - ${bien.codigo_patrimonial}</title>
            <style>
              @page { size: A4; margin: 15mm; }
              body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 12px; color: #0f172a; margin: 0; font-size: 11px; line-height: 1.4; }
              .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-start; }
              .title { font-size: 18px; font-weight: 800; margin: 0; color: #0f172a; }
              .subtitle { font-size: 10px; color: #475569; margin-top: 4px; }
              .code-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 8px; text-align: right; }
              .code { font-family: monospace; font-size: 14px; font-weight: 800; color: #1e3a8a; }
              .section-title { background: #f1f5f9; padding: 6px 10px; font-weight: bold; font-size: 11px; margin: 16px 0 8px 0; border-radius: 4px; color: #1e293b; text-transform: uppercase; border-left: 3px solid #1e3a8a; }
              table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 12px; }
              th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
              th { background: #0f172a; color: white; font-weight: bold; }
              .signature-grid { display: flex; justify-content: space-around; margin-top: 40px; text-align: center; font-size: 11px; page-break-inside: avoid; }
              .signature-line { border-top: 1px solid #94a3b8; width: 200px; margin-bottom: 6px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div style="font-size:10px; font-weight:bold; color:#64748b; text-transform:uppercase;">${config.nombre_institucion}</div>
                <h1 class="title">FICHA PATRIMONIAL INDIVIDUAL</h1>
                <div class="subtitle">Sistema Oficial de Control Patrimonial y Trazabilidad — Ley N° 29151</div>
              </div>
              <div class="code-box">
                <div style="font-size:9px; color:#64748b; font-weight:bold;">CÓDIGO PATRIMONIAL</div>
                <div class="code">${bien.codigo_patrimonial}</div>
                <div style="font-size:10px; color:#64748b;">INT: ${bien.codigo_interno || 'N/A'}</div>
              </div>
            </div>

            <div class="section-title">1. IDENTIFICACIÓN Y CARACTERÍSTICAS DEL BIEN</div>
            <table>
              <tr>
                <td style="font-weight:bold; background:#f8fafc; width:25%;">Código Patrimonial:</td>
                <td style="width:25%; font-family:monospace; font-weight:bold;">${bien.codigo_patrimonial}</td>
                <td style="font-weight:bold; background:#f8fafc; width:25%;">Código Interno:</td>
                <td style="width:25%; font-family:monospace;">${bien.codigo_interno || 'N/A'}</td>
              </tr>
              <tr>
                <td style="font-weight:bold; background:#f8fafc;">Denominación / Bien:</td>
                <td><strong>${bien.denominacion}</strong></td>
                <td style="font-weight:bold; background:#f8fafc;">Categoría:</td>
                <td>${bien.categoria_nombre}</td>
              </tr>
              <tr>
                <td style="font-weight:bold; background:#f8fafc;">Tipo de Bien:</td>
                <td>${bien.tipo_bien_nombre}</td>
                <td style="font-weight:bold; background:#f8fafc;">Marca / Modelo:</td>
                <td>${bien.marca} / ${bien.modelo}</td>
              </tr>
              <tr>
                <td style="font-weight:bold; background:#f8fafc;">Número de Serie:</td>
                <td style="font-family:monospace;">${bien.numero_serie}</td>
                <td style="font-weight:bold; background:#f8fafc;">Color:</td>
                <td>${bien.color || 'No especificado'}</td>
              </tr>
              <tr>
                <td style="font-weight:bold; background:#f8fafc;">Estado Físico:</td>
                <td><strong>${bien.estado}</strong></td>
                <td style="font-weight:bold; background:#f8fafc;">Situación:</td>
                <td><strong>${bien.estado_asignacion}</strong></td>
              </tr>
            </table>

            <div class="section-title">2. CARACTERÍSTICAS TÉCNICAS Y ESPECIFICACIONES</div>
            <table>
              ${Object.entries(bien.caracteristicas_tecnicas || {}).map(([k, v]) => `
                <tr>
                  <td style="font-weight:bold; background:#f8fafc; width:35%; text-transform:uppercase;">${k.replace(/_/g, ' ')}:</td>
                  <td>${v}</td>
                </tr>
              `).join('')}
            </table>

            <div class="section-title">3. DOCUMENTO DE INGRESO, UBICACIÓN Y RESPONSABLE</div>
            <table>
              <tr>
                <td style="font-weight:bold; background:#f8fafc; width:25%;">Documento Ingreso:</td>
                <td style="width:25%;">${bien.documento_adquisicion} ${bien.numero_documento}</td>
                <td style="font-weight:bold; background:#f8fafc; width:25%;">Fecha Ingreso:</td>
                <td style="width:25%;">${bien.fecha_ingreso || bien.fecha_adquisicion}</td>
              </tr>
              <tr>
                <td style="font-weight:bold; background:#f8fafc;">Proveedor:</td>
                <td>${bien.proveedor}</td>
                <td style="font-weight:bold; background:#f8fafc;">Área / Dependencia:</td>
                <td>${bien.area_nombre}</td>
              </tr>
              <tr>
                <td style="font-weight:bold; background:#f8fafc;">Ubicación / Oficina:</td>
                <td>${bien.ubicacion_nombre}</td>
                <td style="font-weight:bold; background:#f8fafc;">Usuario Custodio:</td>
                <td><strong>${bien.usuario_asignado_nombre || 'DISPONIBLE EN ALMACÉN'}</strong></td>
              </tr>
            </table>

            ${movimientos.length > 0 ? `
              <div class="section-title">4. HISTORIAL DE MOVIMIENTOS Y TRAZABILIDAD</div>
              <table>
                <thead>
                  <tr>
                    <th>FECHA</th>
                    <th>TIPO</th>
                    <th>DESTINATARIO</th>
                    <th>ÁREA</th>
                    <th>DOC. REF.</th>
                  </tr>
                </thead>
                <tbody>
                  ${movimientos.map(m => `
                    <tr>
                      <td>${new Date(m.fecha_hora).toLocaleDateString('es-PE')}</td>
                      <td>${m.tipo_movimiento}</td>
                      <td>${m.usuario_destino_nombre || m.usuario_origen_nombre || 'SISTEMA'}</td>
                      <td>${m.area_destino_nombre || m.area_origen_nombre || 'ALMACÉN'}</td>
                      <td>${m.documento_referencia}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}

            <div class="signature-grid">
              <div>
                <div class="signature-line"></div>
                <strong>RESPONSABLE DE PATRIMONIO</strong><br/>
                Firma y Sello Oficial
              </div>
              <div>
                <div class="signature-line"></div>
                <strong>USUARIO CUSTODIO</strong><br/>
                ${bien.usuario_asignado_nombre || 'Conformidad de Bien'}
              </div>
            </div>
          </body>
          </html>
        `);
        doc.close();

        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (err) {
            console.error('Iframe print failed, calling window.print()', err);
            window.print();
          }
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 1000);
        }, 300);
      } else {
        window.print();
      }
    } catch (e) {
      console.error('Print error:', e);
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full my-8 shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:border-none">
        {/* Modal Top Action Bar */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-sm font-bold text-white leading-none">FICHA PATRIMONIAL DEL BIEN</h2>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{bien.codigo_patrimonial}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar PDF</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>

            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Ficha Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {/* Institutional Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                {config.nombre_institucion}
              </span>
              <h1 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                FICHA PATRIMONIAL INDIVIDUAL
              </h1>
              <p className="text-xs text-slate-600">
                Sistema Oficial de Control Patrimonial y Trazabilidad — Ley N° 29151
              </p>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-xl border border-slate-200 shrink-0">
              <div className="bg-white p-1.5 rounded-lg shadow-xs border border-slate-200">
                <QRCodeSVG value={bien.codigo_patrimonial} size={64} level="M" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">CÓDIGO PATRIMONIAL</p>
                <p className="text-sm font-black font-mono text-blue-900">{bien.codigo_patrimonial}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">INT: {bien.codigo_interno || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Asset Main Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="h-56 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 relative">
                <img
                  src={bien.fotografia_url || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80'}
                  alt={bien.denominacion}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      bien.estado === 'Bueno'
                        ? 'bg-emerald-600 text-white'
                        : bien.estado === 'Regular'
                        ? 'bg-amber-600 text-white'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    Estado: {bien.estado}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Situación:</span>
                  <span className="font-bold text-slate-900">{bien.estado_asignacion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Fecha Ingreso:</span>
                  <span>{bien.fecha_ingreso || bien.fecha_adquisicion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Doc. Ingreso:</span>
                  <span className="font-medium text-slate-800">{bien.documento_adquisicion} {bien.numero_documento}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  {bien.categoria_nombre} · {bien.tipo_bien_nombre}
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">{bien.denominacion}</h2>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">MARCA / MODELO</span>
                  <span className="font-semibold text-slate-900">{bien.marca} / {bien.modelo}</span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">NÚMERO DE SERIE</span>
                  <span className="font-mono font-semibold text-slate-900">{bien.numero_serie}</span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">ÁREA / DEPENDENCIA</span>
                  <span className="font-semibold text-slate-900">{bien.area_nombre}</span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">UBICACIÓN / OFICINA</span>
                  <span className="font-semibold text-slate-900">{bien.ubicacion_nombre}</span>
                </div>
              </div>

              {/* Technical Specs Table */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-slate-800 mb-2 border-b border-slate-200 pb-1">
                  CARACTERÍSTICAS TÉCNICAS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {Object.entries(bien.caracteristicas_tecnicas || {}).map(([k, v]) => (
                    <div key={k} className="flex flex-col">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">
                        {k.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-800 font-medium">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custodian User Box */}
              <div className="bg-blue-50/70 p-3.5 rounded-xl border border-blue-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-blue-700 uppercase">USUARIO CUSTODIO ASIGNADO</span>
                    <h4 className="text-xs font-bold text-blue-950">
                      {bien.usuario_asignado_nombre || 'DISPONIBLE EN ALMACÉN CENTRAL'}
                    </h4>
                    {bien.usuario_asignado_dni && (
                      <p className="text-[11px] text-blue-800">
                        DNI: {bien.usuario_asignado_dni} · {bien.usuario_asignado_cargo}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TIMELINE OF LIFETIME MOVEMENTS */}
          <div className="border-t border-slate-200 pt-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-blue-600" />
              <span>LÍNEA DE TIEMPO Y TRAZABILIDAD DE MOVIMIENTOS</span>
            </h3>

            <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-slate-200">
              {movimientos.map(m => (
                <div key={m.id} className="relative pl-8 text-xs">
                  <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-blue-600 border-2 border-white ring-2 ring-blue-100" />
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-slate-900">
                        {m.tipo_movimiento === 'ALTA_INGRESO'
                          ? 'Ingreso e Incorporación al Patrimonio'
                          : m.tipo_movimiento === 'ASIGNACION'
                          ? 'Asignación de Custodia'
                          : m.tipo_movimiento === 'TRANSFERENCIA'
                          ? 'Transferencia de Bien'
                          : m.tipo_movimiento === 'DEVOLUCION'
                          ? 'Devolución a Almacén'
                          : m.tipo_movimiento}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {new Date(m.fecha_hora).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-slate-700">
                      {m.usuario_destino_nombre
                        ? `Asignado a: ${m.usuario_destino_nombre} (${m.area_destino_nombre})`
                        : m.area_destino_nombre
                        ? `Ubicado en: ${m.area_destino_nombre}`
                        : 'Custodia Patrimonial'}
                    </p>

                    <p className="text-[11px] text-slate-500 mt-1">
                      Doc Ref: <strong className="text-slate-700">{m.documento_referencia}</strong> · Motivo: {m.motivo_observacion}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Action Controls */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold"
          >
            Cerrar Ficha
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenTransferencia && AuthService.canAssignBienes() && bien.estado !== 'Dado de Baja' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTransferencia(bien);
                }}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Reasignar / Transferir</span>
              </button>
            )}

            {onOpenDevolucion && AuthService.canAssignBienes() && bien.usuario_asignado_id && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDevolucion(bien);
                }}
                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>Registrar Devolución</span>
              </button>
            )}

            {onOpenBaja && AuthService.canAnularBienes() && bien.estado !== 'Dado de Baja' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBaja(bien);
                }}
                className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Dar de Baja</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
