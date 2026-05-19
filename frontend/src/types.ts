export type EstadoProyecto = "planificado" | "en_progreso" | "completado" | "cancelado";

export interface Cliente {
  id: number;
  nombre: string;
  email?: string | null;
  telefono?: string | null;
  empresa?: string | null;
  direccion?: string | null;
  notas?: string | null;
  creado_en: string;
}

export interface Contratista {
  id: number;
  nombre: string;
  email?: string | null;
  telefono?: string | null;
  especialidad?: string | null;
  empresa?: string | null;
  notas?: string | null;
  creado_en: string;
}

export interface Asignacion {
  id: number;
  proyecto_id: number;
  contratista_id: number;
  rol?: string | null;
  asignado_en: string;
  contratista?: Contratista;
}

export interface Proyecto {
  id: number;
  cliente_id: number;
  nombre: string;
  descripcion?: string | null;
  estado: EstadoProyecto;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  presupuesto?: number | null;
  creado_en: string;
  cliente?: Cliente;
  asignaciones?: Asignacion[];
}

export interface DashboardStats {
  total_clientes: number;
  total_proyectos: number;
  total_contratistas: number;
  proyectos_por_estado: Record<string, number>;
}
