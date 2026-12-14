import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BienPatrimonial, Usuario, MovimientoBien } from '../types';
import { StorageService } from './storage';

export class PDFService {
  /**
   * Generates official Ficha Patrimonial Individual for a single asset (without price/cost)
   */
  static generateFichaPatrimonial(bien: BienPatrimonial, movimientos: MovimientoBien[] = []): void {
    const doc = new jsPDF('p', 'mm', 'a4');
    const config = StorageService.getConfig();

    const primaryColor: [number, number, number] = [15, 23, 42]; // Slate 900
    const accentColor: [number, number, number] = [30, 58, 138]; // Blue 900

    // Header Frame
    doc.setFillColor(...primaryColor);
    doc.rect(14, 12, 182, 22, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(config.nombre_institucion, 20, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('OFICINA GENERAL DE ADMINISTRACIÓN — CONTROL PATRIMONIAL', 20, 26);
    doc.text(`RUC: ${config.ruc}`, 20, 30);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('FICHA PATRIMONIAL DEL BIEN', 140, 20);
    doc.setFontSize(9);
    doc.text(bien.codigo_patrimonial, 140, 26);

    let y = 42;

    // Title Bar
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 8, 'F');
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('1. IDENTIFICACIÓN Y CARACTERÍSTICAS DEL BIEN', 18, y + 5.5);

    y += 12;

    // Main Info Table (PRICE/COST EXCLUDED)
    autoTable(doc, {
      startY: y,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2, textColor: [30, 41, 59] },
      headStyles: { fillColor: accentColor, textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 45, fillColor: [248, 250, 252] },
        1: { cellWidth: 46 },
        2: { fontStyle: 'bold', cellWidth: 45, fillColor: [248, 250, 252] },
        3: { cellWidth: 46 }
      },
      body: [
        ['Código Patrimonial:', bien.codigo_patrimonial, 'Código Interno:', bien.codigo_interno || 'N/A'],
        ['Denominación / Bien:', bien.denominacion, 'Categoría:', bien.categoria_nombre],
        ['Tipo de Bien:', bien.tipo_bien_nombre, 'Marca / Modelo:', `${bien.marca} / ${bien.modelo}`],
        ['Número de Serie:', bien.numero_serie, 'Color:', bien.color || 'No especificado'],
        ['Estado Físico:', bien.estado, 'Situación:', bien.estado_asignacion]
      ]
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    // Technical Specs Section
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 8, 'F');
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('2. CARACTERÍSTICAS TÉCNICAS Y ESPECIFICACIONES', 18, y + 5.5);

    y += 12;

    const specsRows = Object.entries(bien.caracteristicas_tecnicas || {}).map(([key, val]) => [
      key.replace(/_/g, ' ').toUpperCase(),
      String(val || 'N/A')
    ]);

    if (specsRows.length === 0) {
      specsRows.push(['ESPECIFICACIONES', 'Sin detalles adicionales registrados']);
    }

    autoTable(doc, {
      startY: y,
      theme: 'plain',
      styles: { fontSize: 8, cellPadding: 2, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50, fillColor: [248, 250, 252] },
        1: { cellWidth: 132 }
      },
      body: specsRows
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    // Location & Custodian Section
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 8, 'F');
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('3. DOCUMENTO DE INGRESO, UBICACIÓN Y RESPONSABLE', 18, y + 5.5);

    y += 12;

    autoTable(doc, {
      startY: y,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 45, fillColor: [248, 250, 252] },
        1: { cellWidth: 46 },
        2: { fontStyle: 'bold', cellWidth: 45, fillColor: [248, 250, 252] },
        3: { cellWidth: 46 }
      },
      body: [
        ['Documento Ingreso:', `${bien.documento_adquisicion} ${bien.numero_documento}`, 'Fecha Ingreso:', bien.fecha_ingreso || bien.fecha_adquisicion],
        ['Proveedor:', bien.proveedor, 'Área / Dependencia:', bien.area_nombre],
        ['Ubicación / Oficina:', bien.ubicacion_nombre, 'Situación:', bien.estado_asignacion],
        ['Usuario Asignado:', bien.usuario_asignado_nombre || 'DISPONIBLE EN ALMACÉN', 'DNI Usuario:', bien.usuario_asignado_dni || 'N/A']
      ]
    });

    y = (doc as any).lastAutoTable.finalY + 6;

    // Timeline History
    if (movimientos.length > 0) {
      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 182, 8, 'F');
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('4. HISTORIAL DE MOVIMIENTOS Y TRAZABILIDAD', 18, y + 5.5);

      y += 12;

      const movBody = movimientos.map(m => [
        new Date(m.fecha_hora).toLocaleDateString('es-PE'),
        m.tipo_movimiento,
        m.usuario_destino_nombre || m.usuario_origen_nombre || 'SISTEMA',
        m.area_destino_nombre || m.area_origen_nombre || 'ALMACÉN',
        m.documento_referencia,
        m.motivo_observacion
      ]);

      autoTable(doc, {
        startY: y,
        theme: 'striped',
        styles: { fontSize: 7, cellPadding: 2, textColor: [30, 41, 59] },
        headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
        head: [['FECHA', 'TIPO', 'DESTINATARIO', 'ÁREA', 'DOC. REF.', 'MOTIVO']],
        body: movBody
      });

      y = (doc as any).lastAutoTable.finalY + 15;
    } else {
      y += 15;
    }

    if (y > 240) {
      doc.addPage();
      y = 30;
    }

    // Signatures
    doc.setDrawColor(148, 163, 184);
    doc.line(30, y + 15, 85, y + 15);
    doc.line(120, y + 15, 175, y + 15);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text('RESPONSABLE DE PATRIMONIO', 35, y + 19);
    doc.text('USUARIO ASIGNADO', 133, y + 19);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text('Firma y Sello Oficial', 42, y + 23);
    doc.text(bien.usuario_asignado_nombre || 'Conformidad de Bien', 125, y + 23);

    // Footer
    doc.setFontSize(6);
    doc.setTextColor(148, 163, 184);
    doc.text(`${config.actas_pie_pagina} | Impreso el ${new Date().toLocaleString('es-PE')}`, 14, 285);

    doc.save(`FICHA_PATRIMONIAL_${bien.codigo_patrimonial}.pdf`);
  }

  /**
   * Generates Ficha Patrimonial del Usuario with list of all assigned goods (without price)
   */
  static generateFichaUsuario(usuario: Usuario, bienesAsignados: BienPatrimonial[]): void {
    const doc = new jsPDF('p', 'mm', 'a4');
    const config = StorageService.getConfig();
    const primaryColor: [number, number, number] = [15, 23, 42];

    doc.setFillColor(...primaryColor);
    doc.rect(14, 12, 182, 22, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(config.nombre_institucion, 20, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('DECLARACIÓN JURADA DE CARGO DE BIENES PATRIMONIALES', 20, 26);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('FICHA DEL USUARIO', 140, 20);

    let y = 42;

    autoTable(doc, {
      startY: y,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 40, fillColor: [248, 250, 252] },
        1: { cellWidth: 51 },
        2: { fontStyle: 'bold', cellWidth: 40, fillColor: [248, 250, 252] },
        3: { cellWidth: 51 }
      },
      body: [
        ['Nombres y Apellidos:', `${usuario.nombres} ${usuario.apellidos}`, 'DNI N°:', usuario.dni],
        ['Cargo / Función:', usuario.cargo, 'Área / Dependencia:', usuario.area_nombre || 'N/A'],
        ['Correo Institucional:', usuario.email, 'Total Bienes A Cargo:', `${bienesAsignados.length} activos`]
      ]
    });

    y = (doc as any).lastAutoTable.finalY + 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text('RELACIÓN DE BIENES PATRIMONIALES ASIGNADOS BAJO SU CUSTODIA:', 14, y);

    y += 4;

    const tableData = bienesAsignados.map((b, i) => [
      (i + 1).toString(),
      b.codigo_patrimonial,
      b.denominacion,
      `${b.marca} / ${b.modelo}`,
      b.numero_serie,
      b.estado
    ]);

    autoTable(doc, {
      startY: y,
      theme: 'striped',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
      head: [['N°', 'CÓDIGO PAT.', 'DENOMINACIÓN DEL BIEN', 'MARCA / MODELO', 'N° SERIE', 'ESTADO FÍSICO']],
      body: tableData
    });

    y = (doc as any).lastAutoTable.finalY + 12;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    const declText = `Declaro bajo juramento haber recibido a mi entera conformidad los bienes patrimoniales detallados en el presente documento, comprometiéndome a darles un uso estrictamente institucional y velar por su conservación y permanencia.`;
    const lines = doc.splitTextToSize(declText, 180);
    doc.text(lines, 14, y);

    y += lines.length * 4 + 20;

    doc.setDrawColor(148, 163, 184);
    doc.line(30, y, 85, y);
    doc.line(120, y, 175, y);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text('FIRMA DEL USUARIO RESPONSABLE', 30, y + 4);
    doc.text('RESPONSABLE DE PATRIMONIO', 125, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(`DNI: ${usuario.dni}`, 42, y + 8);
    doc.text('Sello y V°B° Control Patrimonial', 126, y + 8);

    doc.save(`FICHA_USUARIO_${usuario.dni}_${usuario.nombres}.pdf`);
  }

  /**
   * Generates General Inventory Report (without price)
   */
  static generateReporteGeneralPDF(bienes: BienPatrimonial[], titulo: string = 'REPORTE GENERAL DE BIENES PATRIMONIALES'): void {
    const doc = new jsPDF('l', 'mm', 'a4');
    const config = StorageService.getConfig();

    doc.setFillColor(15, 23, 42);
    doc.rect(14, 10, 269, 18, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(config.nombre_institucion, 20, 17);

    doc.setFontSize(9);
    doc.text(titulo, 180, 17);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(`Fecha de Emisión: ${new Date().toLocaleString('es-PE')} | Total Registros: ${bienes.length}`, 20, 23);

    const bodyData = bienes.map((b, i) => [
      (i + 1).toString(),
      b.codigo_patrimonial,
      b.categoria_nombre,
      b.denominacion,
      `${b.marca} / ${b.modelo}`,
      b.numero_serie,
      b.estado,
      b.estado_asignacion,
      b.area_nombre,
      b.usuario_asignado_nombre || 'EN ALMACÉN'
    ]);

    autoTable(doc, {
      startY: 32,
      theme: 'grid',
      styles: { fontSize: 7, cellPadding: 1.5 },
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      head: [['N°', 'CÓDIGO PAT.', 'CATEGORÍA', 'DENOMINACIÓN DEL BIEN', 'MARCA/MODELO', 'SERIE', 'ESTADO', 'SITUACIÓN', 'ÁREA', 'USUARIO CUSTODIO']],
      body: bodyData
    });

    doc.save(`${titulo.replace(/\s+/g, '_')}.pdf`);
  }
}
