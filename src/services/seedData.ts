import {
  Usuario,
  Area,
  Ubicacion,
  CategoriaBien,
  TipoBien,
  BienPatrimonial,
  MovimientoBien,
  RegistroAuditoria,
  ConfiguracionInstitucion,
  BackupRegistro,
  PermisoTemporal
} from '../types';

export const INITIAL_CONFIG: ConfiguracionInstitucion = {
  nombre_institucion: 'INSTITUCIÓN PÚBLICA / MINISTERIO DE DESARROLLO',
  ruc: '20100055412',
  siglas: 'MIN-DES',
  direccion: 'Av. Javier Prado Este 2465, San Borja, Lima',
  telefono: '(01) 611-8000',
  email_contacto: 'patrimonio@institucion.gob.pe',
  prefijo_codigo_patrimonial: 'PAT-2026-',
  logo_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&auto=format&fit=crop&q=80',
  actas_pie_pagina: 'Documento oficial impreso desde el Sistema de Control de Bienes Patrimoniales. Ley N° 29151.'
};

export const INITIAL_CATEGORIAS: CategoriaBien[] = [
  {
    id: 'cat-computo',
    codigo: '7408',
    nombre: 'Equipos de Cómputo',
    descripcion: 'Laptops, CPUs, Monitores, All-In-One, Servidores y periféricos informáticos',
    icono: 'Laptop'
  },
  {
    id: 'cat-impresion',
    codigo: '7409',
    nombre: 'Impresión y Escaneo',
    descripcion: 'Impresoras láser, multifuncionales, escáneres institucionales y plotters',
    icono: 'Printer'
  },
  {
    id: 'cat-mobiliario',
    codigo: '7404',
    nombre: 'Mobiliario y Enseres',
    descripcion: 'Escritorios, sillas ergonómicas, archivadores, mesas y sillones de oficina',
    icono: 'Armchair'
  },
  {
    id: 'cat-equipos',
    codigo: '7422',
    nombre: 'Equipos Electrónicos y Audiovisuales',
    descripcion: 'Proyectores multimedia, ecranes, acondicionadores de aire, televisores y monitores TV',
    icono: 'Tv'
  },
  {
    id: 'cat-varios',
    codigo: '7499',
    nombre: 'Varios y Maquinarias',
    descripcion: 'Equipos de refrigeración, destructoras de papel, balanzas y otros activos',
    icono: 'Box'
  }
];

export const INITIAL_TIPOS_BIEN: TipoBien[] = [
  {
    id: 'tb-laptop',
    categoria_id: 'cat-computo',
    nombre: 'Laptop / Notebook',
    campos_especificos: ['procesador', 'ram', 'disco', 'pantalla', 'sistema_operativo'],
    icono: 'Laptop'
  },
  {
    id: 'tb-cpu',
    categoria_id: 'cat-computo',
    nombre: 'CPU / Desktop Workstation',
    campos_especificos: ['procesador', 'ram', 'disco', 'sistema_operativo'],
    icono: 'Cpu'
  },
  {
    id: 'tb-monitor',
    categoria_id: 'cat-computo',
    nombre: 'Monitor LED / LCD',
    campos_especificos: ['pantalla', 'resolucion', 'puertos'],
    icono: 'Monitor'
  },
  {
    id: 'tb-impresora',
    categoria_id: 'cat-impresion',
    nombre: 'Impresora Láser / Multifuncional',
    campos_especificos: ['tecnologia_impresion', 'velocidad', 'conectividad'],
    icono: 'Printer'
  },
  {
    id: 'tb-escaner',
    categoria_id: 'cat-impresion',
    nombre: 'Escáner de Documentos',
    campos_especificos: ['resolucion_dpi', 'velocidad_ppm'],
    icono: 'Scan'
  },
  {
    id: 'tb-escritorio',
    categoria_id: 'cat-mobiliario',
    nombre: 'Escritorio de Oficina',
    campos_especificos: ['dimensiones', 'material'],
    icono: 'Table'
  },
  {
    id: 'tb-silla',
    categoria_id: 'cat-mobiliario',
    nombre: 'Silla Ergonómica Ejecutiva',
    campos_especificos: ['material', 'regulable'],
    icono: 'Armchair'
  },
  {
    id: 'tb-proyector',
    categoria_id: 'cat-equipos',
    nombre: 'Proyector Multimedia',
    campos_especificos: ['lumens', 'resolucion', 'puertos'],
    icono: 'Projector'
  }
];

export const INITIAL_AREAS: Area[] = [
  {
    id: 'area-admin',
    codigo: 'ADM',
    nombre: 'Oficina General de Administración',
    responsable_id: 'usr-admin',
    responsable_nombre: 'Administrador General',
    piso_edificio: 'Piso 2 - Bloque A',
    estado: 'ACTIVO',
    total_bienes: 5
  },
  {
    id: 'area-rrhh',
    codigo: 'RRHH',
    nombre: 'Oficina de Recursos Humanos',
    responsable_id: 'usr-maria',
    responsable_nombre: 'María López Sánches',
    piso_edificio: 'Piso 2 - Bloque B',
    estado: 'ACTIVO',
    total_bienes: 2
  },
  {
    id: 'area-sistemas',
    codigo: 'OTI',
    nombre: 'Oficina de Tecnologías de la Información (OTI)',
    responsable_id: 'usr-carlos',
    responsable_nombre: 'Carlos Mendoza Ruiz',
    piso_edificio: 'Piso 1 - Data Center',
    estado: 'ACTIVO',
    total_bienes: 2
  },
  {
    id: 'area-logistica',
    codigo: 'LOG',
    nombre: 'Unidad de Logística y Patrimonios',
    responsable_id: 'usr-patrimonio',
    responsable_nombre: 'Responsable de Patrimonio',
    piso_edificio: 'Sótano 1 - Almacén Central',
    estado: 'ACTIVO',
    total_bienes: 3
  }
];

export const INITIAL_UBICACIONES: Ubicacion[] = [
  {
    id: 'ubic-201',
    area_id: 'area-admin',
    area_nombre: 'Oficina General de Administración',
    codigo: 'UB-201',
    nombre: 'Oficina 201 - Jefatura de Administración',
    piso: 'Piso 2',
    descripcion: 'Oficina principal de jefatura',
    estado: 'ACTIVO'
  },
  {
    id: 'ubic-204',
    area_id: 'area-rrhh',
    area_nombre: 'Oficina de Recursos Humanos',
    codigo: 'UB-204',
    nombre: 'Oficina 204 - Especialistas de RRHH',
    piso: 'Piso 2',
    descripcion: 'Área operativa de planillas',
    estado: 'ACTIVO'
  },
  {
    id: 'ubic-datacenter',
    area_id: 'area-sistemas',
    area_nombre: 'Oficina de Tecnologías de la Información (OTI)',
    codigo: 'UB-DC1',
    nombre: 'Data Center y Soporte Técnico',
    piso: 'Piso 1',
    descripcion: 'Sala de servidores',
    estado: 'ACTIVO'
  },
  {
    id: 'ubic-almacen',
    area_id: 'area-logistica',
    area_nombre: 'Unidad de Logística y Patrimonios',
    codigo: 'UB-ALM1',
    nombre: 'Almacén Central de Bienes',
    piso: 'Sótano 1',
    descripcion: 'Depósito de custodia',
    estado: 'ACTIVO'
  }
];

export const INITIAL_USUARIOS: Usuario[] = [
  {
    id: 'usr-admin',
    dni: '10452389',
    usuario: 'admin',
    password: 'admin123',
    nombres: 'Administrador',
    apellidos: 'Sistema',
    email: 'admin@institucion.gob.pe',
    cargo: 'Administrador Principal de Sistema',
    area_id: 'area-admin',
    area_nombre: 'Oficina General de Administración',
    oficina: 'Oficina 201',
    rol: 'ADMINISTRADOR',
    estado: 'ACTIVO',
    telefono: '998765432',
    puede_agregar_bienes: true,
    fecha_otorgamiento_permiso: '2025-01-01T08:00:00.000Z',
    otorgado_por_usuario: 'SISTEMA',
    ultimo_acceso: '2026-10-01T14:00:00.000Z',
    creado_en: '2025-01-01T08:00:00.000Z',
    es_demo: false // El usuario Administrador principal NUNCA se elimina en la limpieza de demos
  },
  {
    id: 'usr-patrimonio',
    dni: '41238901',
    usuario: 'patrimonio',
    password: 'patrimonio123',
    nombres: 'Roberto',
    apellidos: 'García Prado',
    email: 'patrimonio@institucion.gob.pe',
    cargo: 'Especialista en Control Patrimonial',
    area_id: 'area-logistica',
    area_nombre: 'Unidad de Logística y Patrimonios',
    oficina: 'Oficina 102',
    rol: 'RESPONSABLE_PATRIMONIO',
    estado: 'ACTIVO',
    telefono: '987123456',
    puede_agregar_bienes: true,
    fecha_otorgamiento_permiso: '2025-01-05T09:00:00.000Z',
    otorgado_por_usuario: 'Administrador Sistema',
    ultimo_acceso: '2026-10-01T12:30:00.000Z',
    creado_en: '2025-01-05T09:00:00.000Z',
    es_demo: true
  },
  {
    id: 'usr-juan',
    dni: '45892014',
    usuario: 'jperez',
    password: 'user123',
    nombres: 'Juan',
    apellidos: 'Pérez Ramos',
    email: 'juan.perez@institucion.gob.pe',
    cargo: 'Especialista en Presupuesto y Administración',
    area_id: 'area-admin',
    area_nombre: 'Oficina General de Administración',
    oficina: 'Oficina 201',
    rol: 'USUARIO',
    estado: 'ACTIVO',
    telefono: '954321876',
    puede_agregar_bienes: true, // ✅ USUARIO AUTORIZADO PARA REGISTRAR BIENES
    fecha_otorgamiento_permiso: '2025-01-10T10:00:00.000Z',
    otorgado_por_usuario: 'Roberto García Prado (Patrimonio)',
    ultimo_acceso: '2026-10-01T13:15:00.000Z',
    creado_en: '2025-01-10T10:00:00.000Z',
    es_demo: true
  },
  {
    id: 'usr-maria',
    dni: '47120934',
    usuario: 'mlopez',
    password: 'user123',
    nombres: 'María',
    apellidos: 'López Sánches',
    email: 'maria.lopez@institucion.gob.pe',
    cargo: 'Coordinadora de Recursos Humanos',
    area_id: 'area-rrhh',
    area_nombre: 'Oficina de Recursos Humanos',
    oficina: 'Oficina 204',
    rol: 'USUARIO',
    estado: 'ACTIVO',
    telefono: '943210987',
    puede_agregar_bienes: false, // ❌ USUARIO SIN PERMISO DE REGISTRAR BIENES
    ultimo_acceso: '2026-09-28T16:00:00.000Z',
    creado_en: '2025-01-12T11:00:00.000Z',
    es_demo: true
  },
  {
    id: 'usr-carlos',
    dni: '43901287',
    usuario: 'cmendoza',
    password: 'user123',
    nombres: 'Carlos',
    apellidos: 'Mendoza Ruiz',
    email: 'carlos.mendoza@institucion.gob.pe',
    cargo: 'Jefe de Infraestructura TI',
    area_id: 'area-sistemas',
    area_nombre: 'Oficina de Tecnologías de la Información (OTI)',
    oficina: 'Data Center',
    rol: 'USUARIO',
    estado: 'ACTIVO',
    telefono: '932109876',
    puede_agregar_bienes: true, // ✅ USUARIO CON PERMISO DE REGISTRAR BIENES
    fecha_otorgamiento_permiso: '2025-01-15T12:00:00.000Z',
    otorgado_por_usuario: 'Administrador Sistema',
    ultimo_acceso: '2026-09-30T10:00:00.000Z',
    creado_en: '2025-01-15T12:00:00.000Z',
    es_demo: true
  }
];

export const INITIAL_BIENES: BienPatrimonial[] = [
  {
    id: 'bien-001',
    codigo_patrimonial: 'PAT-2026-000101',
    codigo_interno: '740805000101',
    tipo_bien_id: 'tb-laptop',
    tipo_bien_nombre: 'Laptop / Notebook',
    categoria_id: 'cat-computo',
    categoria_nombre: 'Equipos de Cómputo',
    denominacion: 'Laptop Lenovo ThinkPad E14 Gen 4',
    marca: 'Lenovo',
    modelo: 'ThinkPad E14 Gen 4',
    numero_serie: 'PF3X892A',
    numero_parte: '21E3003CLM',
    color: 'Negro Azabache',
    caracteristicas_tecnicas: {
      procesador: 'Intel Core i7-1255U',
      ram: '16 GB DDR4',
      disco: '512 GB SSD NVMe',
      pantalla: '14" FHD IPS',
      sistema_operativo: 'Windows 11 Pro'
    },
    estado: 'Bueno',
    estado_asignacion: 'Asignado',
    fecha_adquisicion: '2025-01-15',
    fecha_ingreso: '2025-01-18',
    documento_adquisicion: 'Factura',
    numero_documento: 'F001-001248',
    proveedor: 'SOLUCIONES TECNOLÓGICAS PERÚ S.A.C.',
    area_id: 'area-admin',
    area_nombre: 'Oficina General de Administración',
    ubicacion_id: 'ubic-201',
    ubicacion_nombre: 'Oficina 201 - Jefatura de Administración',
    responsable_id: 'usr-admin',
    responsable_nombre: 'Administrador Sistema',
    usuario_asignado_id: 'usr-juan',
    usuario_asignado_nombre: 'Juan Pérez Ramos',
    usuario_asignado_dni: '45892014',
    usuario_asignado_cargo: 'Especialista en Presupuesto y Administración',
    fotografia_url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
    observaciones: 'Entregado operativo con cargador original de 65W USB-C.',
    creado_en: '2025-01-18T10:00:00.000Z',
    actualizado_en: '2025-02-01T14:30:00.000Z',
    es_demo: true
  },
  {
    id: 'bien-002',
    codigo_patrimonial: 'PAT-2026-000102',
    codigo_interno: '740805000102',
    tipo_bien_id: 'tb-monitor',
    tipo_bien_nombre: 'Monitor LED / LCD',
    categoria_id: 'cat-computo',
    categoria_nombre: 'Equipos de Cómputo',
    denominacion: 'Monitor Profesional Dell 24" P2422H',
    marca: 'Dell',
    modelo: 'P2422H',
    numero_serie: 'CN-0V7K2D-72872-23A-1029',
    color: 'Plata / Negro',
    caracteristicas_tecnicas: {
      pantalla: '23.8 pulgadas IPS',
      resolucion: 'Full HD 1920 x 1080',
      puertos: 'HDMI, DisplayPort, VGA'
    },
    estado: 'Bueno',
    estado_asignacion: 'Asignado',
    fecha_adquisicion: '2025-01-15',
    fecha_ingreso: '2025-01-18',
    documento_adquisicion: 'Factura',
    numero_documento: 'F001-001248',
    proveedor: 'SOLUCIONES TECNOLÓGICAS PERÚ S.A.C.',
    area_id: 'area-admin',
    area_nombre: 'Oficina General de Administración',
    ubicacion_id: 'ubic-201',
    ubicacion_nombre: 'Oficina 201 - Jefatura de Administración',
    responsable_id: 'usr-admin',
    responsable_nombre: 'Administrador Sistema',
    usuario_asignado_id: 'usr-juan',
    usuario_asignado_nombre: 'Juan Pérez Ramos',
    usuario_asignado_dni: '45892014',
    usuario_asignado_cargo: 'Especialista en Presupuesto y Administración',
    fotografia_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
    observaciones: 'Incluye cable DisplayPort y cable de energía.',
    creado_en: '2025-01-18T10:15:00.000Z',
    actualizado_en: '2025-02-01T14:30:00.000Z',
    es_demo: true
  },
  {
    id: 'bien-003',
    codigo_patrimonial: 'PAT-2026-000103',
    codigo_interno: '740901000103',
    tipo_bien_id: 'tb-impresora',
    tipo_bien_nombre: 'Impresora Láser / Multifuncional',
    categoria_id: 'cat-impresion',
    categoria_nombre: 'Impresión y Escaneo',
    denominacion: 'Impresora Multifuncional HP LaserJet Pro MFP M428fdw',
    marca: 'HP',
    modelo: 'LaserJet Pro MFP M428fdw',
    numero_serie: 'VNC3K91204',
    color: 'Blanco / Gris',
    caracteristicas_tecnicas: {
      tecnologia_impresion: 'Láser Monocromática',
      velocidad: '38 ppm',
      conectividad: 'Wi-Fi, Ethernet, USB'
    },
    estado: 'Bueno',
    estado_asignacion: 'Asignado',
    fecha_adquisicion: '2025-01-20',
    fecha_ingreso: '2025-01-22',
    documento_adquisicion: 'Factura',
    numero_documento: 'F002-005691',
    proveedor: 'OFIMÁTICA MULTINACIONAL S.A.',
    area_id: 'area-admin',
    area_nombre: 'Oficina General de Administración',
    ubicacion_id: 'ubic-201',
    ubicacion_nombre: 'Oficina 201 - Jefatura de Administración',
    responsable_id: 'usr-admin',
    responsable_nombre: 'Administrador Sistema',
    usuario_asignado_id: 'usr-juan',
    usuario_asignado_nombre: 'Juan Pérez Ramos',
    usuario_asignado_dni: '45892014',
    usuario_asignado_cargo: 'Especialista en Presupuesto y Administración',
    fotografia_url: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80',
    observaciones: 'Equipo compartido para impresiones administrativas.',
    creado_en: '2025-01-22T11:00:00.000Z',
    actualizado_en: '2025-02-01T14:30:00.000Z',
    es_demo: true
  },
  {
    id: 'bien-004',
    codigo_patrimonial: 'PAT-2026-000104',
    codigo_interno: '740805000104',
    tipo_bien_id: 'tb-laptop',
    tipo_bien_nombre: 'Laptop / Notebook',
    categoria_id: 'cat-computo',
    categoria_nombre: 'Equipos de Cómputo',
    denominacion: 'Laptop HP ProBook 450 G9',
    marca: 'HP',
    modelo: 'ProBook 450 G9',
    numero_serie: '5CD2391KL8',
    color: 'Gris Plata',
    caracteristicas_tecnicas: {
      procesador: 'Intel Core i5-1235U',
      ram: '16 GB DDR4',
      disco: '512 GB SSD NVMe',
      pantalla: '15.6" FHD'
    },
    estado: 'Bueno',
    estado_asignacion: 'Asignado',
    fecha_adquisicion: '2025-01-15',
    fecha_ingreso: '2025-01-18',
    documento_adquisicion: 'Factura',
    numero_documento: 'F001-001248',
    proveedor: 'SOLUCIONES TECNOLÓGICAS PERÚ S.A.C.',
    area_id: 'area-rrhh',
    area_nombre: 'Oficina de Recursos Humanos',
    ubicacion_id: 'ubic-204',
    ubicacion_nombre: 'Oficina 204 - Especialistas de RRHH',
    responsable_id: 'usr-maria',
    responsable_nombre: 'María López Sánches',
    usuario_asignado_id: 'usr-maria',
    usuario_asignado_nombre: 'María López Sánches',
    usuario_asignado_dni: '47120934',
    usuario_asignado_cargo: 'Coordinadora de Recursos Humanos',
    fotografia_url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    observaciones: 'Asignada para gestión del sistema de planillas.',
    creado_en: '2025-01-18T11:00:00.000Z',
    actualizado_en: '2025-02-10T10:00:00.000Z',
    es_demo: true
  },
  {
    id: 'bien-005',
    codigo_patrimonial: 'PAT-2026-000105',
    codigo_interno: '740801000105',
    tipo_bien_id: 'tb-cpu',
    tipo_bien_nombre: 'CPU / Desktop Workstation',
    categoria_id: 'cat-computo',
    categoria_nombre: 'Equipos de Cómputo',
    denominacion: 'Estación de Trabajo CPU Lenovo ThinkCentre M90t',
    marca: 'Lenovo',
    modelo: 'ThinkCentre M90t Tower',
    numero_serie: 'MJ089KL3',
    color: 'Negro Empresarial',
    caracteristicas_tecnicas: {
      procesador: 'Intel Core i7-13700',
      ram: '32 GB DDR5',
      disco: '1 TB SSD + 2 TB HDD'
    },
    estado: 'Bueno',
    estado_asignacion: 'Asignado',
    fecha_adquisicion: '2025-02-01',
    fecha_ingreso: '2025-02-05',
    documento_adquisicion: 'Factura',
    numero_documento: 'F001-001399',
    proveedor: 'SOLUCIONES TECNOLÓGICAS PERÚ S.A.C.',
    area_id: 'area-sistemas',
    area_nombre: 'Oficina de Tecnologías de la Información (OTI)',
    ubicacion_id: 'ubic-datacenter',
    ubicacion_nombre: 'Data Center y Soporte Técnico',
    responsable_id: 'usr-carlos',
    responsable_nombre: 'Carlos Mendoza Ruiz',
    usuario_asignado_id: 'usr-carlos',
    usuario_asignado_nombre: 'Carlos Mendoza Ruiz',
    usuario_asignado_dni: '43901287',
    usuario_asignado_cargo: 'Jefe de Infraestructura TI',
    fotografia_url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80',
    observaciones: 'Servidor de desarrollo local y monitoreo.',
    creado_en: '2025-02-05T09:00:00.000Z',
    actualizado_en: '2025-02-05T09:00:00.000Z',
    es_demo: true
  }
];

export const INITIAL_PERMISOS_TEMPORALES: PermisoTemporal[] = [
  {
    id: 'perm-temp-001',
    usuario_id: 'usr-juan',
    usuario_nombre: 'Juan Pérez Ramos',
    permiso: 'AGREGAR_BIENES',
    fecha_inicio: '2026-10-01',
    fecha_vencimiento: '2026-10-31',
    otorgado_por: 'Administrador Sistema',
    estado: 'ACTIVO',
    creado_en: '2026-10-01T08:00:00.000Z'
  }
];

export const INITIAL_MOVIMIENTOS: MovimientoBien[] = [
  {
    id: 'mov-001',
    bien_id: 'bien-001',
    codigo_patrimonial: 'PAT-2026-000101',
    denominacion: 'Laptop Lenovo ThinkPad E14 Gen 4',
    tipo_movimiento: 'ALTA_INGRESO',
    fecha_hora: '2025-01-18T10:00:00.000Z',
    area_destino_id: 'area-admin',
    area_destino_nombre: 'Oficina General de Administración',
    ubicacion_destino_id: 'ubic-201',
    ubicacion_destino_nombre: 'Oficina 201 - Jefatura de Administración',
    documento_referencia: 'Factura F001-001248',
    motivo_observacion: 'Alta patrimonial por compra institucional centralizada.',
    ejecutado_por_usuario: 'Roberto García Prado (Patrimonio)',
    es_demo: true
  }
];

export const INITIAL_AUDITORIA: RegistroAuditoria[] = [
  {
    id: 'aud-001',
    fecha_hora: '2025-01-18T10:00:00.000Z',
    usuario_id: 'usr-patrimonio',
    usuario_nombre: 'Roberto García Prado',
    accion: 'CREAR_BIEN',
    registro_afectado: 'PAT-2026-000101',
    datos_nuevos: '{"codigo":"PAT-2026-000101","denominacion":"Laptop Lenovo ThinkPad E14"}',
    ip_origen: '192.168.1.45'
  }
];

export const INITIAL_BACKUPS: BackupRegistro[] = [
  {
    id: 'bak-001',
    nombre_archivo: 'BACKUP_PATRIMONIO_2025_01_31.json',
    fecha_creacion: '2025-01-31T23:59:00.000Z',
    tamano_kb: 420,
    tipo: 'AUTOMATICO',
    registros_totales: 5,
    creado_por: 'SISTEMA'
  }
];
