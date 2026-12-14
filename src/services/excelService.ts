import * as XLSX from 'xlsx';
import { BienPatrimonial, ImportSummary } from '../types';
import { StorageService } from './storage';

export class ExcelService {
  /**
   * Generates and downloads the official institutional Excel template matching BIENES PATRIMONIALES_1.xlsx (WITHOUT price/cost column)
   */
  static downloadTemplate(): void {
    const headers = [
      'CÓDIGO PATRIMONIAL',
      'CÓDIGO INTERNO',
      'CATEGORÍA',
      'TIPO DE BIEN',
      'DENOMINACIÓN / DESCRIPCIÓN',
      'MARCA',
      'MODELO',
      'NÚMERO DE SERIE',
      'COLOR',
      'CARACTERÍSTICAS TÉCNICAS',
      'ESTADO FÍSICO',
      'FECHA ADQUISICIÓN (AAAA-MM-DD)',
      'DOCUMENTO ADQUISICIÓN',
      'NÚMERO DOCUMENTO',
      'PROVEEDOR',
      'ÁREA / DEPENDENCIA',
      'UBICACIÓN / OFICINA',
      'DNI USUARIO ASIGNADO',
      'NOMBRE USUARIO ASIGNADO',
      'OBSERVACIONES'
    ];

    const sampleRows = [
      [
        'PAT-2026-000150',
        '740805000150',
        'Equipos de Cómputo',
        'Laptop / Notebook',
        'Laptop Lenovo ThinkPad E14 Gen 4',
        'Lenovo',
        'ThinkPad E14',
        'PF3X900A',
        'Negro',
        'Procesador Core i7 12va Gen, 16GB RAM, 512GB SSD',
        'Bueno',
        '2025-01-15',
        'Factura',
        'F001-001248',
        'SOLUCIONES TECNOLÓGICAS PERÚ S.A.C.',
        'Oficina General de Administración',
        'Oficina 201 - Jefatura de Administración',
        '45892014',
        'Juan Pérez Ramos',
        'Equipo en óptimas condiciones entregado con mochila'
      ]
    ];

    const wsData = [headers, ...sampleRows];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 3, 18) }));

    XLSX.utils.book_append_sheet(wb, ws, 'BIENES PATRIMONIALES');
    XLSX.writeFile(wb, 'PLANTILLA_BIENES_PATRIMONIALES_1.xlsx');
  }

  /**
   * Parses an uploaded Excel binary buffer
   */
  static parseExcelFile(arrayBuffer: ArrayBuffer): ImportSummary {
    const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

    const existingBienes = StorageService.getBienes();
    const existingCodes = new Set(existingBienes.map(b => b.codigo_patrimonial.trim().toLowerCase()));
    const existingSerials = new Set(
      existingBienes
        .filter(b => b.numero_serie && b.numero_serie.toUpperCase() !== 'S/N')
        .map(b => b.numero_serie.trim().toUpperCase())
    );

    const areas = StorageService.getAreas();
    const ubicaciones = StorageService.getUbicaciones();
    const usuarios = StorageService.getUsuarios();
    const categorias = StorageService.getCategorias();
    const tipos = StorageService.getTiposBien();

    const summary: ImportSummary = {
      total_leidos: rawRows.length,
      correctos: 0,
      duplicados: 0,
      con_errores: 0,
      errores_detalle: [],
      duplicados_detalle: [],
      bienes_validos: []
    };

    rawRows.forEach((row, idx) => {
      const filaNum = idx + 2;

      const getVal = (possibleNames: string[]): string => {
        for (const name of possibleNames) {
          const key = Object.keys(row).find(k => k.trim().toUpperCase() === name.toUpperCase());
          if (key && row[key] !== undefined && row[key] !== null) {
            return String(row[key]).trim();
          }
        }
        return '';
      };

      const codigoPatrimonial = getVal(['CÓDIGO PATRIMONIAL', 'CODIGO PATRIMONIAL', 'CODIGO']);
      const codigoInterno = getVal(['CÓDIGO INTERNO', 'CODIGO INTERNO']);
      const categoriaStr = getVal(['CATEGORÍA', 'CATEGORIA']);
      const tipoStr = getVal(['TIPO DE BIEN', 'TIPO BIEN', 'TIPO']);
      const denominacion = getVal(['DENOMINACIÓN / DESCRIPCIÓN', 'DENOMINACION', 'DESCRIPCION', 'BIEN']);
      const marca = getVal(['MARCA']);
      const modelo = getVal(['MODELO']);
      const serie = getVal(['NÚMERO DE SERIE', 'NUMERO DE SERIE', 'SERIE']);
      const color = getVal(['COLOR']);
      const caracTecnicas = getVal(['CARACTERÍSTICAS TÉCNICAS', 'CARACTERISTICAS TECNICAS']);
      const estadoStr = getVal(['ESTADO FÍSICO', 'ESTADO FISICO', 'ESTADO']);
      const fechaAdq = getVal(['FECHA ADQUISICIÓN (AAAA-MM-DD)', 'FECHA ADQUISICION']);
      const docAdq = getVal(['DOCUMENTO ADQUISICIÓN', 'DOCUMENTO']);
      const numDoc = getVal(['NÚMERO DOCUMENTO', 'NUMERO DOCUMENTO']);
      const proveedor = getVal(['PROVEEDOR']);
      const areaStr = getVal(['ÁREA / DEPENDENCIA', 'AREA / DEPENDENCIA', 'AREA']);
      const ubicacionStr = getVal(['UBICACIÓN / OFICINA', 'UBICACION / OFICINA', 'UBICACION']);
      const dniUsuario = getVal(['DNI USUARIO ASIGNADO', 'DNI']);
      const nombreUsuario = getVal(['NOMBRE USUARIO ASIGNADO', 'NOMBRE USUARIO', 'USUARIO']);
      const observaciones = getVal(['OBSERVACIONES']);

      let hasError = false;

      if (!denominacion) {
        summary.errores_detalle.push({
          fila: filaNum,
          campo: 'DENOMINACIÓN',
          mensaje: 'La denominación o descripción del bien es obligatoria.',
          valor: ''
        });
        hasError = true;
      }

      if (codigoPatrimonial && existingCodes.has(codigoPatrimonial.toLowerCase())) {
        summary.duplicados_detalle.push({
          fila: filaNum,
          codigo_patrimonial: codigoPatrimonial,
          serie
        });
        summary.duplicados++;
        hasError = true;
      }

      if (serie && serie.toUpperCase() !== 'S/N' && existingSerials.has(serie.toUpperCase())) {
        summary.errores_detalle.push({
          fila: filaNum,
          campo: 'NÚMERO DE SERIE',
          mensaje: `El número de serie "${serie}" ya existe en el sistema.`,
          valor: serie
        });
        hasError = true;
      }

      if (hasError) {
        summary.con_errores++;
        return;
      }

      let matchedArea = areas.find(a =>
        a.nombre.toLowerCase().includes(areaStr.toLowerCase()) ||
        a.codigo.toLowerCase() === areaStr.toLowerCase()
      ) || areas[0];

      let matchedUbic = ubicaciones.find(u =>
        u.nombre.toLowerCase().includes(ubicacionStr.toLowerCase())
      ) || ubicaciones[0];

      let matchedUser = usuarios.find(u =>
        (dniUsuario && u.dni === dniUsuario) ||
        (nombreUsuario && `${u.nombres} ${u.apellidos}`.toLowerCase().includes(nombreUsuario.toLowerCase()))
      );

      let matchedCat = categorias.find(c => c.nombre.toLowerCase().includes(categoriaStr.toLowerCase())) || categorias[0];
      let matchedTipo = tipos.find(t => t.nombre.toLowerCase().includes(tipoStr.toLowerCase())) || tipos[0];

      const estadoValidado = ['Bueno', 'Regular', 'Malo', 'Inoperativo', 'En Mantenimiento'].includes(estadoStr)
        ? (estadoStr as any)
        : 'Bueno';

      const config = StorageService.getConfig();
      const codeFinal = codigoPatrimonial || `${config.prefijo_codigo_patrimonial}${(existingBienes.length + summary.bienes_validos.length + 101).toString().padStart(6, '0')}`;

      const nuevoBien: Partial<BienPatrimonial> = {
        codigo_patrimonial: codeFinal,
        codigo_interno: codigoInterno || codeFinal,
        tipo_bien_id: matchedTipo.id,
        tipo_bien_nombre: matchedTipo.nombre,
        categoria_id: matchedCat.id,
        categoria_nombre: matchedCat.nombre,
        denominacion,
        marca: marca || 'Genérica',
        modelo: modelo || 'Estándar',
        numero_serie: serie || 'S/N',
        color: color || 'Gris/Negro',
        caracteristicas_tecnicas: {
          detalles: caracTecnicas || 'Registrado por importación masiva de Excel'
        },
        estado: estadoValidado,
        estado_asignacion: matchedUser ? 'Asignado' : 'Disponible',
        fecha_adquisicion: fechaAdq || new Date().toISOString().slice(0, 10),
        fecha_ingreso: new Date().toISOString().slice(0, 10),
        documento_adquisicion: (docAdq as any) || 'Factura',
        numero_documento: numDoc || 'IMP-EXCEL',
        proveedor: proveedor || 'PROVEEDOR GENERAL',
        area_id: matchedArea.id,
        area_nombre: matchedArea.nombre,
        ubicacion_id: matchedUbic.id,
        ubicacion_nombre: matchedUbic.nombre,
        usuario_asignado_id: matchedUser?.id,
        usuario_asignado_nombre: matchedUser ? `${matchedUser.nombres} ${matchedUser.apellidos}` : undefined,
        usuario_asignado_dni: matchedUser?.dni,
        usuario_asignado_cargo: matchedUser?.cargo,
        observaciones: observaciones || 'Importado desde Excel'
      };

      summary.bienes_validos.push(nuevoBien);
      summary.correctos++;
    });

    return summary;
  }

  /**
   * Commits imported valid goods
   */
  static commitImport(validos: Partial<BienPatrimonial>[]): number {
    let count = 0;
    validos.forEach(b => {
      const bien: BienPatrimonial = {
        id: 'bien-imp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
        codigo_patrimonial: b.codigo_patrimonial!,
        codigo_interno: b.codigo_interno,
        tipo_bien_id: b.tipo_bien_id || 'tb-laptop',
        tipo_bien_nombre: b.tipo_bien_nombre || 'Equipo',
        categoria_id: b.categoria_id || 'cat-computo',
        categoria_nombre: b.categoria_nombre || 'Equipos de Cómputo',
        denominacion: b.denominacion!,
        marca: b.marca || 'S/M',
        modelo: b.modelo || 'S/M',
        numero_serie: b.numero_serie || 'S/N',
        color: b.color,
        caracteristicas_tecnicas: b.caracteristicas_tecnicas || {},
        estado: b.estado || 'Bueno',
        estado_asignacion: b.usuario_asignado_id ? 'Asignado' : 'Disponible',
        fecha_adquisicion: b.fecha_adquisicion || new Date().toISOString().slice(0, 10),
        fecha_ingreso: new Date().toISOString().slice(0, 10),
        documento_adquisicion: b.documento_adquisicion || 'Factura',
        numero_documento: b.numero_documento || 'F001',
        proveedor: b.proveedor || 'PROVEEDOR',
        area_id: b.area_id!,
        area_nombre: b.area_nombre!,
        ubicacion_id: b.ubicacion_id!,
        ubicacion_nombre: b.ubicacion_nombre!,
        usuario_asignado_id: b.usuario_asignado_id,
        usuario_asignado_nombre: b.usuario_asignado_nombre,
        usuario_asignado_dni: b.usuario_asignado_dni,
        usuario_asignado_cargo: b.usuario_asignado_cargo,
        observaciones: b.observaciones,
        creado_en: new Date().toISOString(),
        actualizado_en: new Date().toISOString(),
        es_demo: false
      };

      StorageService.saveBien(bien);
      count++;
    });

    StorageService.logAuditoria('IMPORTAR_EXCEL', `${count} Bienes Patrimoniales importados correctamente`);
    return count;
  }

  /**
   * Exports assets to Excel file (price excluded)
   */
  static exportBienesToExcel(bienes: BienPatrimonial[], filename: string = 'INVENTARIO_PATRIMONIAL.xlsx'): void {
    const data = bienes.map(b => ({
      'CÓDIGO PATRIMONIAL': b.codigo_patrimonial,
      'CÓDIGO INTERNO': b.codigo_interno || '',
      'CATEGORÍA': b.categoria_nombre,
      'TIPO DE BIEN': b.tipo_bien_nombre,
      'DENOMINACIÓN / DESCRIPCIÓN': b.denominacion,
      'MARCA': b.marca,
      'MODELO': b.modelo,
      'NÚMERO DE SERIE': b.numero_serie,
      'ESTADO FÍSICO': b.estado,
      'SITUACIÓN': b.estado_asignacion,
      'FECHA ADQUISICIÓN': b.fecha_adquisicion,
      'ÁREA / DEPENDENCIA': b.area_nombre,
      'UBICACIÓN': b.ubicacion_nombre,
      'USUARIO CUSTODIO': b.usuario_asignado_nombre || 'DISPONIBLE EN ALMACÉN',
      'DNI USUARIO': b.usuario_asignado_dni || '',
      'DOCUMENTO INGRESO': `${b.documento_adquisicion} ${b.numero_documento}`,
      'PROVEEDOR': b.proveedor,
      'OBSERVACIONES': b.observaciones || ''
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Inventario Patrimonial');
    XLSX.writeFile(wb, filename);
  }
}
