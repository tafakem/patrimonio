export type RolUsuario = 'ADMINISTRADOR' | 'RESPONSABLE_PATRIMONIO' | 'USUARIO';

export interface Usuario {
  id: string;
  dni: string;
  usuario: string; // Nombre de usuario para login (ej. "admin", "patrimonio", "jperez")
  password?: string; // Contraseña de acceso al sistema
  nombres: string;
  apellidos: string;
  email: string;
  cargo: string;
  area_id: string;
  area_nombre?: string;
  oficina?: string;
  rol: RolUsuario;
  estado: 'ACTIVO' | 'INACTIVO';
  telefono?: string;
  puede_agregar_bienes: boolean; // Permiso específico para registrar bienes
  fecha_otorgamiento_permiso?: string;
  otorgado_por_usuario?: string;
  ultimo_acceso?: string;
  creado_en: string;
  es_demo?: boolean; // Permite diferenciar datos ficticios de demostración de datos reales
}

export interface PermisoTemporal {
  id: string;
  usuario_id: string;
  usuario_nombre: string;
  permiso: 'AGREGAR_BIENES';
  fecha_inicio: string; // AAAA-MM-DD
  fecha_vencimiento: string; // AAAA-MM-DD
  otorgado_por: string;
  estado: 'ACTIVO' | 'VENCIDO' | 'REVOCADO';
  creado_en: string;
}

export interface Area {
  id: string;
  codigo: string;
  nombre: string;
  responsable_id?: string;
  responsable_nombre?: string;
  piso_edificio?: string;
  estado: 'ACTIVO' | 'INACTIVO';
  total_bienes?: number;
}

export interface Ubicacion {
  id: string;
  area_id: string;
  area_nombre?: string;
  codigo: string;
  nombre: string;
  piso?: string;
  descripcion?: string;
  estado: 'ACTIVO' | 'INACTIVO';
}

export interface CategoriaBien {
  id: string;
  codigo: string;
  nombre: string; // 'Equipos de Cómputo', 'Impresión y Escaneo', 'Mobiliario', 'Equipos Electrónicos', 'Varios'
  descripcion: string;
  icono: string;
}

export interface TipoBien {
  id: string;
  categoria_id: string;
  nombre: string; // 'Laptop', 'CPU', 'Monitor', 'Impresora', 'Silla Ergonómica', etc.
  campos_especificos: string[]; // ['procesador', 'ram', 'disco', 'so']
  icono?: string;
}

export type EstadoBien = 'Bueno' | 'Regular' | 'Malo' | 'Inoperativo' | 'En Mantenimiento' | 'Dado de Baja';
export type EstadoAsignacion = 'Disponible' | 'Asignado' | 'En Transferencia' | 'En Almacén' | 'Dado de Baja';

export interface CaracteristicasTecnicas {
  [key: string]: string | number | boolean | undefined;
  procesador?: string;
  ram?: string;
  disco?: string;
  sistema_operativo?: string;
  pantalla?: string;
  resolucion?: string;
  puertos?: string;
  tecnologia_impresion?: string;
  velocidad?: string;
  conectividad?: string;
  dimensiones?: string;
  material?: string;
}

export interface BienPatrimonial {
  id: string;
  codigo_patrimonial: string; // Unique institutional code (e.g. PAT-2026-000123)
  codigo_interno?: string; // Secondary barcode / internal asset ID
  tipo_bien_id: string;
  tipo_bien_nombre: string;
  categoria_id: string;
  categoria_nombre: string;
  denominacion: string; // Title / Description
  marca: string;
  modelo: string;
  numero_serie: string;
  numero_parte?: string;
  color?: string;
  caracteristicas_tecnicas: CaracteristicasTecnicas;
  estado: EstadoBien;
  estado_asignacion: EstadoAsignacion;
  fecha_adquisicion: string;
  fecha_ingreso: string;
  documento_adquisicion: 'Factura' | 'Orden de Compra' | 'Pecosa' | 'Donación' | 'Resolución' | 'Otro';
  numero_documento: string;
  proveedor: string;
  area_id: string;
  area_nombre: string;
  ubicacion_id: string;
  ubicacion_nombre: string;
  responsable_id?: string;
  responsable_nombre?: string;
  usuario_asignado_id?: string;
  usuario_asignado_nombre?: string;
  usuario_asignado_dni?: string;
  usuario_asignado_cargo?: string;
  equipo_conjunto_id?: string;
  fotografia_url?: string;
  documento_adjunto_url?: string;
  observaciones?: string;
  creado_en: string;
  actualizado_en: string;
  es_demo?: boolean; // Permite diferenciar bienes de prueba/demostración
}

export interface MovimientoBien {
  id: string;
  bien_id: string;
  codigo_patrimonial: string;
  denominacion: string;
  tipo_movimiento: 'ALTA_INGRESO' | 'ASIGNACION' | 'REASIGNACION' | 'TRANSFERENCIA' | 'CAMBIO_UBICACION' | 'DEVOLUCION' | 'MANTENIMIENTO' | 'BAJA';
  fecha_hora: string;
  usuario_origen_id?: string;
  usuario_origen_nombre?: string;
  usuario_destino_id?: string;
  usuario_destino_nombre?: string;
  area_origen_id?: string;
  area_origen_nombre?: string;
  area_destino_id?: string;
  area_destino_nombre?: string;
  ubicacion_origen_id?: string;
  ubicacion_origen_nombre?: string;
  ubicacion_destino_id?: string;
  ubicacion_destino_nombre?: string;
  documento_referencia: string;
  motivo_observacion: string;
  ejecutado_por_usuario: string;
  es_demo?: boolean;
}

export interface RegistroAuditoria {
  id: string;
  fecha_hora: string;
  usuario_id: string;
  usuario_nombre: string;
  accion: 'LOGIN' | 'LOGIN_FALLIDO' | 'LOGOUT' | 'CREAR_BIEN' | 'EDITAR_BIEN' | 'ASIGNAR_BIEN' | 'TRANSFERIR_BIEN' | 'DEVOLVER_BIEN' | 'DAR_DE_BAJA' | 'IMPORTAR_EXCEL' | 'CREAR_USUARIO' | 'EDITAR_USUARIO' | 'OTORGAR_PERMISO' | 'REVOCAR_PERMISO' | 'CREAR_PERMISO_TEMPORAL' | 'REVOCAR_PERMISO_TEMPORAL' | 'LIMPIAR_DATOS_DEMO' | 'BACKUP_CREADO' | 'RESTAURAR_BACKUP' | 'CONFIGURACION';
  registro_afectado: string;
  datos_anteriores?: string;
  datos_nuevos?: string;
  ip_origen?: string;
}

export interface BackupRegistro {
  id: string;
  nombre_archivo: string;
  fecha_creacion: string;
  tamano_kb: number;
  tipo: 'AUTOMATICO' | 'MANUAL';
  registros_totales: number;
  creado_por: string;
  data_json?: string;
}

export interface ConfiguracionInstitucion {
  nombre_institucion: string;
  ruc: string;
  siglas: string;
  direccion: string;
  telefono: string;
  email_contacto: string;
  prefijo_codigo_patrimonial: string;
  logo_url: string;
  actas_pie_pagina: string;
}

export interface ImportSummary {
  total_leidos: number;
  correctos: number;
  duplicados: number;
  con_errores: number;
  errores_detalle: Array<{ fila: number; campo: string; mensaje: string; valor?: string }>;
  duplicados_detalle: Array<{ fila: number; codigo_patrimonial: string; serie?: string }>;
  bienes_validos: Partial<BienPatrimonial>[];
}
