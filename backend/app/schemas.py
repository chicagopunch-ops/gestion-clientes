from datetime import date, datetime
from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

EstadoProyecto = Literal["planificado", "en_progreso", "completado", "cancelado"]


class ClienteBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=200)
    email: Optional[str] = None
    telefono: Optional[str] = None
    empresa: Optional[str] = None
    direccion: Optional[str] = None
    notas: Optional[str] = None


class ClienteCreate(ClienteBase):
    pass


class ClienteUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1, max_length=200)
    email: Optional[str] = None
    telefono: Optional[str] = None
    empresa: Optional[str] = None
    direccion: Optional[str] = None
    notas: Optional[str] = None


class ClienteRead(ClienteBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    creado_en: datetime


class ContratistaBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=200)
    email: Optional[str] = None
    telefono: Optional[str] = None
    especialidad: Optional[str] = None
    empresa: Optional[str] = None
    notas: Optional[str] = None


class ContratistaCreate(ContratistaBase):
    pass


class ContratistaUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1, max_length=200)
    email: Optional[str] = None
    telefono: Optional[str] = None
    especialidad: Optional[str] = None
    empresa: Optional[str] = None
    notas: Optional[str] = None


class ContratistaRead(ContratistaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    creado_en: datetime


class ProyectoBase(BaseModel):
    cliente_id: int
    nombre: str = Field(..., min_length=1, max_length=200)
    descripcion: Optional[str] = None
    estado: EstadoProyecto = "planificado"
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None
    presupuesto: Optional[float] = None


class ProyectoCreate(ProyectoBase):
    pass


class ProyectoUpdate(BaseModel):
    cliente_id: Optional[int] = None
    nombre: Optional[str] = Field(None, min_length=1, max_length=200)
    descripcion: Optional[str] = None
    estado: Optional[EstadoProyecto] = None
    fecha_inicio: Optional[date] = None
    fecha_fin: Optional[date] = None
    presupuesto: Optional[float] = None


class AsignacionBase(BaseModel):
    contratista_id: int
    rol: Optional[str] = None


class AsignacionCreate(AsignacionBase):
    pass


class AsignacionRead(AsignacionBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    proyecto_id: int
    asignado_en: datetime
    contratista: Optional[ContratistaRead] = None


class ProyectoRead(ProyectoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    creado_en: datetime
    cliente: Optional[ClienteRead] = None
    asignaciones: List[AsignacionRead] = []


class DashboardStats(BaseModel):
    total_clientes: int
    total_proyectos: int
    total_contratistas: int
    proyectos_por_estado: Dict[str, int]
