import {
  BienPatrimonial,
  Usuario,
  Area,
  Ubicacion,
  CategoriaBien,
  TipoBien,
  MovimientoBien,
  RegistroAuditoria,
  BackupRegistro,
  ConfiguracionInstitucion,
  PermisoTemporal
} from '../types';
import {
  INITIAL_CONFIG,
  INITIAL_CATEGORIAS,
  INITIAL_TIPOS_BIEN,
  INITIAL_AREAS,
  INITIAL_UBICACIONES,
  INITIAL_USUARIOS,
  INITIAL_BIENES,
  INITIAL_PERMISOS_TEMPORALES,
  INITIAL_MOVIMIENTOS,
  INITIAL_AUDITORIA,
  INITIAL_BACKUPS
} from './seedData';

const KEYS = {
  CONFIG: 'patrimonio_config_v2',
  CATEGORIAS: 'patrimonio_categorias_v2',
  TIPOS_BIEN: 'patrimonio_tipos_bien_v2',
  AREAS: 'patrimonio_areas_v2',
  UBICACIONES: 'patrimonio_ubicaciones_v2',
  USUARIOS: 'patrimonio_usuarios_v2',
  BIENES: 'patrimonio_bienes_v2',
  PERMISOS_TEMPORALES: 'patrimonio_permisos_temporales_v2',
  MOVIMIENTOS: 'patrimonio_movimientos_v2',
  AUDITORIA: 'patrimonio_auditoria_v2',
  BACKUPS: 'patrimonio_backups_v2',
  CURRENT_USER: 'patrimonio_current_user_v2'
};

function getLocal<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (err) {
    console.warn(`Error reading localStorage key "${key}":`, err);
    return defaultValue;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Error writing localStorage key "${key}":`, err);
  }
}

function removeLocal(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`Error removing localStorage key "${key}":`, err);
  }
}

export class StorageService {
  static init(): void {
    if (!localStorage.getItem(KEYS.CONFIG)) setLocal(KEYS.CONFIG, INITIAL_CONFIG);
    if (!localStorage.getItem(KEYS.CATEGORIAS)) setLocal(KEYS.CATEGORIAS, INITIAL_CATEGORIAS);
    if (!localStorage.getItem(KEYS.TIPOS_BIEN)) setLocal(KEYS.TIPOS_BIEN, INITIAL_TIPOS_BIEN);
    if (!localStorage.getItem(KEYS.AREAS)) setLocal(KEYS.AREAS, INITIAL_AREAS);
    if (!localStorage.getItem(KEYS.UBICACIONES)) setLocal(KEYS.UBICACIONES, INITIAL_UBICACIONES);
    if (!localStorage.getItem(KEYS.USUARIOS)) setLocal(KEYS.USUARIOS, INITIAL_USUARIOS);
    if (!localStorage.getItem(KEYS.BIENES)) setLocal(KEYS.BIENES, INITIAL_BIENES);
    if (!localStorage.getItem(KEYS.PERMISOS_TEMPORALES)) setLocal(KEYS.PERMISOS_TEMPORALES, INITIAL_PERMISOS_TEMPORALES);
    if (!localStorage.getItem(KEYS.MOVIMIENTOS)) setLocal(KEYS.MOVIMIENTOS, INITIAL_MOVIMIENTOS);
    if (!localStorage.getItem(KEYS.AUDITORIA)) setLocal(KEYS.AUDITORIA, INITIAL_AUDITORIA);
    if (!localStorage.getItem(KEYS.BACKUPS)) setLocal(KEYS.BACKUPS, INITIAL_BACKUPS);
    if (!localStorage.getItem(KEYS.CURRENT_USER)) setLocal(KEYS.CURRENT_USER, INITIAL_USUARIOS[0]);

    this.checkExpirationPermisosTemporales();
  }

  // --- AUTOMATIC EXPIRATION OF TEMPORARY PERMISSIONS ---
  static checkExpirationPermisosTemporales(): void {
    const permisos = getLocal<PermisoTemporal[]>(KEYS.PERMISOS_TEMPORALES, INITIAL_PERMISOS_TEMPORALES);
    const today = new Date().toISOString().slice(0, 10);
    let updated = false;

    permisos.forEach(p => {
      if (p.estado === 'ACTIVO' && p.fecha_vencimiento < today) {
        p.estado = 'VENCIDO';
        updated = true;
      }
    });

    if (updated) {
      setLocal(KEYS.PERMISOS_TEMPORALES, permisos);
    }
  }

  // --- CONFIG ---
  static getConfig(): ConfiguracionInstitucion {
    return getLocal(KEYS.CONFIG, INITIAL_CONFIG);
  }

  static updateConfig(config: Partial<ConfiguracionInstitucion>): ConfiguracionInstitucion {
    const current = this.getConfig();
    const updated = { ...current, ...config };
    setLocal(KEYS.CONFIG, updated);
    this.logAuditoria('CONFIGURACION', 'Configuración General del Sistema', JSON.stringify(current), JSON.stringify(updated));
    return updated;
  }

  // --- CATEGORIAS & TIPOS ---
  static getCategorias(): CategoriaBien[] {
    return getLocal(KEYS.CATEGORIAS, INITIAL_CATEGORIAS);
  }

  static getTiposBien(): TipoBien[] {
    return getLocal(KEYS.TIPOS_BIEN, INITIAL_TIPOS_BIEN);
  }

  // --- AREAS & UBICACIONES ---
  static getAreas(): Area[] {
    return getLocal(KEYS.AREAS, INITIAL_AREAS);
  }

  static saveArea(area: Area): void {
    const list = this.getAreas();
    const idx = list.findIndex(a => a.id === area.id);
    if (idx >= 0) list[idx] = area;
    else list.push(area);
    setLocal(KEYS.AREAS, list);
  }

  static getUbicaciones(): Ubicacion[] {
    return getLocal(KEYS.UBICACIONES, INITIAL_UBICACIONES);
  }

  // --- USUARIOS & PERMISOS ---
  static getUsuarios(): Usuario[] {
    const list = getLocal(KEYS.USUARIOS, INITIAL_USUARIOS);
    let modified = false;
    for (const u of list) {
      if (!u.usuario) {
        u.usuario = u.id === 'usr-admin' ? 'admin' : u.id === 'usr-patrimonio' ? 'patrimonio' : u.email ? u.email.split('@')[0] : u.dni;
        modified = true;
      }
      if (!u.password) {
        u.password = u.rol === 'ADMINISTRADOR' ? 'admin123' : u.rol === 'RESPONSABLE_PATRIMONIO' ? 'patrimonio123' : 'user123';
        modified = true;
      }
      if (!u.estado) {
        u.estado = 'ACTIVO';
        modified = true;
      }
    }
    if (modified) {
      setLocal(KEYS.USUARIOS, list);
    }
    return list;
  }

  static getCurrentUser(): Usuario {
    const user = getLocal<Usuario | null>(KEYS.CURRENT_USER, null);
    if (!user) {
      return this.getUsuarios()[0] || INITIAL_USUARIOS[0];
    }
    const latest = this.getUsuarios().find(u => u.id === user.id);
    return latest || user;
  }

  static getActiveSessionUser(): Usuario | null {
    const user = getLocal<Usuario | null>(KEYS.CURRENT_USER, null);
    if (!user) return null;
    const latest = this.getUsuarios().find(u => u.id === user.id);
    return latest || user;
  }

  static hasActiveSession(): boolean {
    return !!getLocal<Usuario | null>(KEYS.CURRENT_USER, null);
  }

  static setCurrentUser(user: Usuario): void {
    const latestUser = this.getUsuarios().find(u => u.id === user.id) || user;
    latestUser.ultimo_acceso = new Date().toISOString();
    setLocal(KEYS.CURRENT_USER, latestUser);
    
    // Save updated ultimo_acceso in usuarios list
    const usuarios = this.getUsuarios();
    const idx = usuarios.findIndex(u => u.id === latestUser.id);
    if (idx >= 0) {
      usuarios[idx].ultimo_acceso = latestUser.ultimo_acceso;
      setLocal(KEYS.USUARIOS, usuarios);
    }

    this.logAuditoria('LOGIN', `Inicio de sesión exitoso de ${latestUser.nombres} ${latestUser.apellidos} (${latestUser.rol})`, undefined, undefined, latestUser);
  }

  static clearCurrentUser(): void {
    const current = this.getCurrentUser();
    if (current) {
      this.logAuditoria('LOGOUT', `Cierre de sesión de ${current.nombres} ${current.apellidos} (${current.rol})`, undefined, undefined, current);
    }
    removeLocal(KEYS.CURRENT_USER);
  }

  static saveUsuario(user: Usuario): Usuario {
    const list = this.getUsuarios();
    const idx = list.findIndex(u => u.id === user.id);
    user.es_demo = false; // User-created users are marked real

    // Ensure defaults
    if (!user.usuario) {
      user.usuario = user.email ? user.email.split('@')[0] : user.dni;
    }
    if (!user.password) {
      user.password = user.rol === 'ADMINISTRADOR' ? 'admin123' : user.rol === 'RESPONSABLE_PATRIMONIO' ? 'patrimonio123' : 'user123';
    }
    if (!user.estado) {
      user.estado = 'ACTIVO';
    }

    if (idx >= 0) {
      list[idx] = user;
      this.logAuditoria('EDITAR_USUARIO', user.email, undefined, JSON.stringify(user));
    } else {
      list.push(user);
      this.logAuditoria('CREAR_USUARIO', user.email, undefined, JSON.stringify(user));
    }
    setLocal(KEYS.USUARIOS, list);

    // Sync active session if editing current user
    const current = this.getCurrentUser();
    if (current && current.id === user.id) {
      setLocal(KEYS.CURRENT_USER, user);
    }
    return user;
  }

  // Toggle "Añadir Bienes" permission
  static togglePermisoAgregarBienes(userId: string, habilitado: boolean): Usuario | undefined {
    const usuarios = this.getUsuarios();
    const user = usuarios.find(u => u.id === userId);
    if (!user) return undefined;

    const prev = user.puede_agregar_bienes;
    user.puede_agregar_bienes = habilitado;
    user.fecha_otorgamiento_permiso = new Date().toISOString();
    const currentOperator = this.getCurrentUser();
    user.otorgado_por_usuario = currentOperator ? `${currentOperator.nombres} ${currentOperator.apellidos}` : 'SISTEMA';

    setLocal(KEYS.USUARIOS, usuarios);

    this.logAuditoria(
      habilitado ? 'OTORGAR_PERMISO' : 'REVOCAR_PERMISO',
      `Permiso Añadir Bienes para ${user.nombres} ${user.apellidos}`,
      `Anterior: ${prev}`,
      `Nuevo: ${habilitado}`
    );

    const current = this.getCurrentUser();
    if (current && current.id === user.id) {
      setLocal(KEYS.CURRENT_USER, user);
    }
    return user;
  }

  // --- PERMISOS TEMPORALES ---
  static getPermisosTemporales(): PermisoTemporal[] {
    this.checkExpirationPermisosTemporales();
    return getLocal(KEYS.PERMISOS_TEMPORALES, INITIAL_PERMISOS_TEMPORALES);
  }

  static savePermisoTemporal(permiso: PermisoTemporal): PermisoTemporal {
    const list = this.getPermisosTemporales();
    list.unshift(permiso);
    setLocal(KEYS.PERMISOS_TEMPORALES, list);

    this.logAuditoria(
      'CREAR_PERMISO_TEMPORAL',
      `Permiso Temporal para ${permiso.usuario_nombre}`,
      undefined,
      `Desde ${permiso.fecha_inicio} hasta ${permiso.fecha_vencimiento}`
    );
    return permiso;
  }

  static revocarPermisoTemporal(permisoId: string): void {
    const list = this.getPermisosTemporales();
    const found = list.find(p => p.id === permisoId);
    if (found) {
      found.estado = 'REVOCADO';
      setLocal(KEYS.PERMISOS_TEMPORALES, list);
      this.logAuditoria('REVOCAR_PERMISO_TEMPORAL', `Revocado Permiso Temporal ID ${permisoId} de ${found.usuario_nombre}`);
    }
  }

  // Check if a user has permission to add assets directly
  static usuarioTienePermisoAgregarBienes(user: Usuario): boolean {
    if (!user) return false;
    if (user.rol === 'ADMINISTRADOR' || user.rol === 'RESPONSABLE_PATRIMONIO') return true;

    // Check permanent permission
    if (user.puede_agregar_bienes) return true;

    // Check active temporary permission
    const permisosTemp = this.getPermisosTemporales();
    const today = new Date().toISOString().slice(0, 10);
    const activeTemp = permisosTemp.find(p =>
      p.usuario_id === user.id &&
      p.estado === 'ACTIVO' &&
      p.fecha_inicio <= today &&
      p.fecha_vencimiento >= today
    );

    return !!activeTemp;
  }

  // --- BIENES PATRIMONIALES ---
  static getBienes(): BienPatrimonial[] {
    return getLocal(KEYS.BIENES, INITIAL_BIENES);
  }

  static getBienById(id: string): BienPatrimonial | undefined {
    return this.getBienes().find(b => b.id === id);
  }

  static getBienByCodigo(codigo: string): BienPatrimonial | undefined {
    const clean = codigo.trim().toLowerCase();
    return this.getBienes().find(b =>
      b.codigo_patrimonial.toLowerCase() === clean ||
      (b.codigo_interno && b.codigo_interno.toLowerCase() === clean)
    );
  }

  static saveBien(bien: BienPatrimonial): BienPatrimonial {
    // BACKEND PERMISSION CHECK (Requirement #5)
    const currentUser = this.getCurrentUser();
    if (!this.usuarioTienePermisoAgregarBienes(currentUser)) {
      throw new Error(`Acceso Denegado: El usuario ${currentUser.nombres} no cuenta con el permiso para registrar o modificar bienes.`);
    }

    const list = this.getBienes();
    const idx = list.findIndex(b => b.id === bien.id);
    const isNew = idx < 0;

    if (!bien.codigo_patrimonial) {
      const config = this.getConfig();
      const count = list.length + 101;
      bien.codigo_patrimonial = `${config.prefijo_codigo_patrimonial}${count.toString().padStart(6, '0')}`;
    }

    bien.actualizado_en = new Date().toISOString();
    bien.es_demo = false; // Real user-created assets are marked non-demo

    if (isNew) {
      bien.creado_en = bien.actualizado_en;
      list.unshift(bien);

      const mov: MovimientoBien = {
        id: 'mov-' + Date.now(),
        bien_id: bien.id,
        codigo_patrimonial: bien.codigo_patrimonial,
        denominacion: bien.denominacion,
        tipo_movimiento: 'ALTA_INGRESO',
        fecha_hora: bien.creado_en,
        area_destino_id: bien.area_id,
        area_destino_nombre: bien.area_nombre,
        ubicacion_destino_id: bien.ubicacion_id,
        ubicacion_destino_nombre: bien.ubicacion_nombre,
        usuario_destino_id: bien.usuario_asignado_id,
        usuario_destino_nombre: bien.usuario_asignado_nombre,
        documento_referencia: `${bien.documento_adquisicion} ${bien.numero_documento}`,
        motivo_observacion: 'Registro e ingreso de nuevo bien patrimonial por usuario autorizado',
        ejecutado_por_usuario: currentUser.nombres + ' ' + currentUser.apellidos,
        es_demo: false
      };
      this.saveMovimiento(mov);
      this.logAuditoria('CREAR_BIEN', bien.codigo_patrimonial, undefined, JSON.stringify({ denominacion: bien.denominacion, serie: bien.numero_serie }));
    } else {
      const prev = list[idx];
      list[idx] = bien;
      this.logAuditoria('EDITAR_BIEN', bien.codigo_patrimonial, JSON.stringify(prev), JSON.stringify(bien));
    }

    setLocal(KEYS.BIENES, list);
    this.recalcularTotalesAreas();
    return bien;
  }

  static anularOBajaBien(bienId: string, motivo: string, documentoRef: string): void {
    const bien = this.getBienById(bienId);
    if (!bien) return;

    const prev = { ...bien };
    bien.estado = 'Dado de Baja';
    bien.estado_asignacion = 'Dado de Baja';
    bien.usuario_asignado_id = undefined;
    bien.usuario_asignado_nombre = undefined;
    bien.actualizado_en = new Date().toISOString();

    const list = this.getBienes();
    const idx = list.findIndex(b => b.id === bien.id);
    if (idx >= 0) list[idx] = bien;
    setLocal(KEYS.BIENES, list);

    const mov: MovimientoBien = {
      id: 'mov-' + Date.now(),
      bien_id: bien.id,
      codigo_patrimonial: bien.codigo_patrimonial,
      denominacion: bien.denominacion,
      tipo_movimiento: 'BAJA',
      fecha_hora: new Date().toISOString(),
      documento_referencia: documentoRef || 'Resolución de Baja',
      motivo_observacion: motivo,
      ejecutado_por_usuario: this.getCurrentUser().nombres + ' ' + this.getCurrentUser().apellidos,
      es_demo: false
    };
    this.saveMovimiento(mov);
    this.logAuditoria('DAR_DE_BAJA', bien.codigo_patrimonial, JSON.stringify(prev), JSON.stringify(bien));
  }

  // --- ASIGNACIONES & TRANSFERENCIAS ---
  static asignarBien(
    bienId: string,
    usuarioDestinoId: string,
    areaDestinoId: string,
    ubicacionDestinoId: string,
    documentoActa: string,
    observaciones: string
  ): BienPatrimonial | undefined {
    const bien = this.getBienById(bienId);
    const usuarioDestino = this.getUsuarios().find(u => u.id === usuarioDestinoId);
    const areaDestino = this.getAreas().find(a => a.id === areaDestinoId);
    const ubicacionDestino = this.getUbicaciones().find(u => u.id === ubicacionDestinoId);

    if (!bien || !usuarioDestino || !areaDestino) return undefined;

    const prevUser = bien.usuario_asignado_nombre;
    const prevArea = bien.area_nombre;

    bien.estado_asignacion = 'Asignado';
    bien.usuario_asignado_id = usuarioDestino.id;
    bien.usuario_asignado_nombre = `${usuarioDestino.nombres} ${usuarioDestino.apellidos}`;
    bien.usuario_asignado_dni = usuarioDestino.dni;
    bien.usuario_asignado_cargo = usuarioDestino.cargo;
    bien.area_id = areaDestino.id;
    bien.area_nombre = areaDestino.nombre;
    if (ubicacionDestino) {
      bien.ubicacion_id = ubicacionDestino.id;
      bien.ubicacion_nombre = ubicacionDestino.nombre;
    }
    bien.actualizado_en = new Date().toISOString();

    const list = this.getBienes();
    const idx = list.findIndex(b => b.id === bien.id);
    if (idx >= 0) list[idx] = bien;
    setLocal(KEYS.BIENES, list);

    const mov: MovimientoBien = {
      id: 'mov-' + Date.now(),
      bien_id: bien.id,
      codigo_patrimonial: bien.codigo_patrimonial,
      denominacion: bien.denominacion,
      tipo_movimiento: 'ASIGNACION',
      fecha_hora: bien.actualizado_en,
      usuario_origen_nombre: prevUser,
      usuario_destino_id: usuarioDestino.id,
      usuario_destino_nombre: `${usuarioDestino.nombres} ${usuarioDestino.apellidos}`,
      area_origen_nombre: prevArea,
      area_destino_id: areaDestino.id,
      area_destino_nombre: areaDestino.nombre,
      ubicacion_destino_id: ubicacionDestino?.id,
      ubicacion_destino_nombre: ubicacionDestino?.nombre,
      documento_referencia: documentoActa,
      motivo_observacion: observaciones,
      ejecutado_por_usuario: this.getCurrentUser().nombres + ' ' + this.getCurrentUser().apellidos,
      es_demo: false
    };
    this.saveMovimiento(mov);
    this.logAuditoria('ASIGNAR_BIEN', bien.codigo_patrimonial, prevUser, bien.usuario_asignado_nombre);

    return bien;
  }

  static transferirBien(
    bienId: string,
    usuarioDestinoId: string,
    areaDestinoId: string,
    ubicacionDestinoId: string,
    motivo: string,
    documentoRef: string
  ): BienPatrimonial | undefined {
    const bien = this.getBienById(bienId);
    const usuarioDestino = this.getUsuarios().find(u => u.id === usuarioDestinoId);
    const areaDestino = this.getAreas().find(a => a.id === areaDestinoId);
    const ubicacionDestino = this.getUbicaciones().find(u => u.id === ubicacionDestinoId);

    if (!bien || !usuarioDestino || !areaDestino) return undefined;

    const prevUserObj = { id: bien.usuario_asignado_id, nombre: bien.usuario_asignado_nombre };
    const prevAreaObj = { id: bien.area_id, nombre: bien.area_nombre };

    bien.estado_asignacion = 'Asignado';
    bien.usuario_asignado_id = usuarioDestino.id;
    bien.usuario_asignado_nombre = `${usuarioDestino.nombres} ${usuarioDestino.apellidos}`;
    bien.usuario_asignado_dni = usuarioDestino.dni;
    bien.usuario_asignado_cargo = usuarioDestino.cargo;
    bien.area_id = areaDestino.id;
    bien.area_nombre = areaDestino.nombre;
    if (ubicacionDestino) {
      bien.ubicacion_id = ubicacionDestino.id;
      bien.ubicacion_nombre = ubicacionDestino.nombre;
    }
    bien.actualizado_en = new Date().toISOString();

    const list = this.getBienes();
    const idx = list.findIndex(b => b.id === bien.id);
    if (idx >= 0) list[idx] = bien;
    setLocal(KEYS.BIENES, list);

    const mov: MovimientoBien = {
      id: 'mov-' + Date.now(),
      bien_id: bien.id,
      codigo_patrimonial: bien.codigo_patrimonial,
      denominacion: bien.denominacion,
      tipo_movimiento: 'TRANSFERENCIA',
      fecha_hora: bien.actualizado_en,
      usuario_origen_id: prevUserObj.id,
      usuario_origen_nombre: prevUserObj.nombre,
      usuario_destino_id: usuarioDestino.id,
      usuario_destino_nombre: `${usuarioDestino.nombres} ${usuarioDestino.apellidos}`,
      area_origen_id: prevAreaObj.id,
      area_origen_nombre: prevAreaObj.nombre,
      area_destino_id: areaDestino.id,
      area_destino_nombre: areaDestino.nombre,
      documento_referencia: documentoRef,
      motivo_observacion: motivo,
      ejecutado_por_usuario: this.getCurrentUser().nombres + ' ' + this.getCurrentUser().apellidos,
      es_demo: false
    };
    this.saveMovimiento(mov);
    this.logAuditoria('TRANSFERIR_BIEN', bien.codigo_patrimonial, prevUserObj.nombre, bien.usuario_asignado_nombre);

    return bien;
  }

  static devolverBien(bienId: string, motivo: string, documentoRef: string): BienPatrimonial | undefined {
    const bien = this.getBienById(bienId);
    if (!bien) return undefined;

    const prevUser = bien.usuario_asignado_nombre;
    const prevArea = bien.area_nombre;

    bien.estado_asignacion = 'Disponible';
    bien.usuario_asignado_id = undefined;
    bien.usuario_asignado_nombre = undefined;
    bien.usuario_asignado_dni = undefined;
    bien.usuario_asignado_cargo = undefined;

    const almacen = this.getUbicaciones().find(u => u.codigo === 'UB-ALM1') || this.getUbicaciones()[0];
    const logistica = this.getAreas().find(a => a.codigo === 'LOG') || this.getAreas()[0];

    if (logistica) {
      bien.area_id = logistica.id;
      bien.area_nombre = logistica.nombre;
    }
    if (almacen) {
      bien.ubicacion_id = almacen.id;
      bien.ubicacion_nombre = almacen.nombre;
    }

    bien.actualizado_en = new Date().toISOString();
    const list = this.getBienes();
    const idx = list.findIndex(b => b.id === bien.id);
    if (idx >= 0) list[idx] = bien;
    setLocal(KEYS.BIENES, list);

    const mov: MovimientoBien = {
      id: 'mov-' + Date.now(),
      bien_id: bien.id,
      codigo_patrimonial: bien.codigo_patrimonial,
      denominacion: bien.denominacion,
      tipo_movimiento: 'DEVOLUCION',
      fecha_hora: bien.actualizado_en,
      usuario_origen_nombre: prevUser,
      area_origen_nombre: prevArea,
      area_destino_id: bien.area_id,
      area_destino_nombre: bien.area_nombre,
      documento_referencia: documentoRef || 'Acta de Devolución',
      motivo_observacion: motivo,
      ejecutado_por_usuario: this.getCurrentUser().nombres + ' ' + this.getCurrentUser().apellidos,
      es_demo: false
    };
    this.saveMovimiento(mov);
    this.logAuditoria('DEVOLVER_BIEN', bien.codigo_patrimonial, prevUser, 'Devuelto a Custodia/Almacén');

    return bien;
  }

  // --- MOVIMIENTOS & AUDITORIA ---
  static getMovimientos(): MovimientoBien[] {
    return getLocal(KEYS.MOVIMIENTOS, INITIAL_MOVIMIENTOS);
  }

  static getMovimientosByBien(bienId: string): MovimientoBien[] {
    return this.getMovimientos().filter(m => m.bien_id === bienId);
  }

  static saveMovimiento(mov: MovimientoBien): void {
    const list = this.getMovimientos();
    list.unshift(mov);
    setLocal(KEYS.MOVIMIENTOS, list);
  }

  static getAuditoria(): RegistroAuditoria[] {
    return getLocal(KEYS.AUDITORIA, INITIAL_AUDITORIA);
  }

  static logAuditoria(
    accion: RegistroAuditoria['accion'],
    registroAfectado: string,
    datosAnteriores?: string,
    datosNuevos?: string,
    currentUserParam?: Usuario
  ): void {
    const u = currentUserParam || this.getCurrentUser();
    const reg: RegistroAuditoria = {
      id: 'aud-' + Date.now(),
      fecha_hora: new Date().toISOString(),
      usuario_id: u ? u.id : 'sistema',
      usuario_nombre: u ? `${u.nombres} ${u.apellidos}` : 'Sistema',
      accion,
      registro_afectado: registroAfectado,
      datos_anteriores: datosAnteriores,
      datos_nuevos: datosNuevos,
      ip_origen: '192.168.1.10'
    };
    const list = this.getAuditoria();
    list.unshift(reg);
    setLocal(KEYS.AUDITORIA, list.slice(0, 500));
  }

  // --- LIMPIEZA DE DATOS FICTICIOS (REQUIREMENT #7, #8 & #9) ---
  static eliminarDatosFicticios(): { bienesEliminados: number; usuariosEliminados: number } {
    const bienes = this.getBienes();
    const usuarios = this.getUsuarios();
    const movimientos = this.getMovimientos();

    // Filter out demo assets (es_demo === true)
    const bienesReales = bienes.filter(b => b.es_demo !== true);
    const bienesEliminadosCount = bienes.length - bienesReales.length;

    // Filter out demo users, BUT ALWAYS KEEP 'usr-admin' (Admin Principal) and real users!
    const usuariosReales = usuarios.filter(u => u.id === 'usr-admin' || u.es_demo !== true);
    const usuariosEliminadosCount = usuarios.length - usuariosReales.length;

    // Filter out demo movements
    const movimientosReales = movimientos.filter(m => m.es_demo !== true);

    setLocal(KEYS.BIENES, bienesReales);
    setLocal(KEYS.USUARIOS, usuariosReales);
    setLocal(KEYS.MOVIMIENTOS, movimientosReales);

    // Sync current session if needed
    const current = this.getCurrentUser();
    if (current && !usuariosReales.find(u => u.id === current.id)) {
      setLocal(KEYS.CURRENT_USER, usuariosReales[0]);
    }

    this.recalcularTotalesAreas();

    this.logAuditoria(
      'LIMPIAR_DATOS_DEMO',
      `Limpieza de datos ficticios ejecutada. Eliminados ${bienesEliminadosCount} bienes y ${usuariosEliminadosCount} usuarios de prueba.`
    );

    return {
      bienesEliminados: bienesEliminadosCount,
      usuariosEliminados: usuariosEliminadosCount
    };
  }

  // --- BACKUPS & RESTORE ---
  static getBackups(): BackupRegistro[] {
    return getLocal(KEYS.BACKUPS, INITIAL_BACKUPS);
  }

  static crearBackup(tipo: 'AUTOMATICO' | 'MANUAL' = 'MANUAL'): BackupRegistro {
    const fullState = {
      config: this.getConfig(),
      categorias: this.getCategorias(),
      tipos_bien: this.getTiposBien(),
      areas: this.getAreas(),
      ubicaciones: this.getUbicaciones(),
      usuarios: this.getUsuarios(),
      bienes: this.getBienes(),
      permisosTemporales: this.getPermisosTemporales(),
      movimientos: this.getMovimientos(),
      auditoria: this.getAuditoria()
    };

    const jsonStr = JSON.stringify(fullState, null, 2);
    const kb = Math.round(jsonStr.length / 1024);
    const user = this.getCurrentUser();

    const backup: BackupRegistro = {
      id: 'bak-' + Date.now(),
      nombre_archivo: `BACKUP_PATRIMONIO_${new Date().toISOString().slice(0, 10).replace(/-/g, '_')}_${Date.now()}.json`,
      fecha_creacion: new Date().toISOString(),
      tamano_kb: kb,
      tipo,
      registros_totales: fullState.bienes.length,
      creado_por: user ? `${user.nombres} ${user.apellidos}` : 'Administrador del Sistema',
      data_json: jsonStr
    };

    const list = this.getBackups();
    list.unshift(backup);
    setLocal(KEYS.BACKUPS, list);
    this.logAuditoria('BACKUP_CREADO', backup.nombre_archivo, undefined, `${kb} KB`);

    return backup;
  }

  static restaurarBackup(backupDataStr: string): boolean {
    try {
      const parsed = JSON.parse(backupDataStr);
      if (!parsed.bienes || !parsed.usuarios || !parsed.areas) {
        throw new Error('Estructura de respaldo inválida.');
      }

      if (parsed.config) setLocal(KEYS.CONFIG, parsed.config);
      if (parsed.categorias) setLocal(KEYS.CATEGORIAS, parsed.categorias);
      if (parsed.tipos_bien) setLocal(KEYS.TIPOS_BIEN, parsed.tipos_bien);
      if (parsed.areas) setLocal(KEYS.AREAS, parsed.areas);
      if (parsed.ubicaciones) setLocal(KEYS.UBICACIONES, parsed.ubicaciones);
      if (parsed.usuarios) setLocal(KEYS.USUARIOS, parsed.usuarios);
      if (parsed.bienes) setLocal(KEYS.BIENES, parsed.bienes);
      if (parsed.permisosTemporales) setLocal(KEYS.PERMISOS_TEMPORALES, parsed.permisosTemporales);
      if (parsed.movimientos) setLocal(KEYS.MOVIMIENTOS, parsed.movimientos);
      if (parsed.auditoria) setLocal(KEYS.AUDITORIA, parsed.auditoria);

      this.logAuditoria('RESTAURAR_BACKUP', 'Restauración completa de base de datos');
      return true;
    } catch (err) {
      console.error('Error restaurando backup:', err);
      return false;
    }
  }

  static recalcularTotalesAreas(): void {
    const areas = this.getAreas();
    const bienes = this.getBienes();

    areas.forEach(a => {
      a.total_bienes = bienes.filter(b => b.area_id === a.id && b.estado !== 'Dado de Baja').length;
    });

    setLocal(KEYS.AREAS, areas);
  }

  static resetToInitialData(): void {
    localStorage.clear();
    this.init();
  }
}

// Auto init
StorageService.init();
