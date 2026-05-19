from datetime import date, datetime
from enum import Enum as PyEnum
from typing import List, Optional

from sqlalchemy import Date, DateTime, Enum, Float, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class EstadoProyecto(str, PyEnum):
    PLANIFICADO = "planificado"
    EN_PROGRESO = "en_progreso"
    COMPLETADO = "completado"
    CANCELADO = "cancelado"


class Cliente(Base):
    __tablename__ = "clientes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(200), nullable=False)
    email: Mapped[Optional[str]] = mapped_column(String(255))
    telefono: Mapped[Optional[str]] = mapped_column(String(50))
    empresa: Mapped[Optional[str]] = mapped_column(String(200))
    direccion: Mapped[Optional[str]] = mapped_column(Text)
    notas: Mapped[Optional[str]] = mapped_column(Text)
    creado_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    proyectos: Mapped[List["Proyecto"]] = relationship(back_populates="cliente", cascade="all, delete-orphan")


class Contratista(Base):
    __tablename__ = "contratistas"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(200), nullable=False)
    email: Mapped[Optional[str]] = mapped_column(String(255))
    telefono: Mapped[Optional[str]] = mapped_column(String(50))
    especialidad: Mapped[Optional[str]] = mapped_column(String(150))
    empresa: Mapped[Optional[str]] = mapped_column(String(200))
    notas: Mapped[Optional[str]] = mapped_column(Text)
    creado_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    asignaciones: Mapped[List["ProyectoContratista"]] = relationship(
        back_populates="contratista", cascade="all, delete-orphan"
    )


class Proyecto(Base):
    __tablename__ = "proyectos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    cliente_id: Mapped[int] = mapped_column(ForeignKey("clientes.id", ondelete="CASCADE"), nullable=False)
    nombre: Mapped[str] = mapped_column(String(200), nullable=False)
    descripcion: Mapped[Optional[str]] = mapped_column(Text)
    estado: Mapped[EstadoProyecto] = mapped_column(
        Enum(EstadoProyecto), default=EstadoProyecto.PLANIFICADO, nullable=False
    )
    fecha_inicio: Mapped[Optional[date]] = mapped_column(Date)
    fecha_fin: Mapped[Optional[date]] = mapped_column(Date)
    presupuesto: Mapped[Optional[float]] = mapped_column(Float)
    creado_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    cliente: Mapped["Cliente"] = relationship(back_populates="proyectos")
    asignaciones: Mapped[List["ProyectoContratista"]] = relationship(
        back_populates="proyecto", cascade="all, delete-orphan"
    )


class ProyectoContratista(Base):
    __tablename__ = "proyecto_contratistas"
    __table_args__ = (UniqueConstraint("proyecto_id", "contratista_id", name="uq_proyecto_contratista"),)

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    proyecto_id: Mapped[int] = mapped_column(ForeignKey("proyectos.id", ondelete="CASCADE"), nullable=False)
    contratista_id: Mapped[int] = mapped_column(ForeignKey("contratistas.id", ondelete="CASCADE"), nullable=False)
    rol: Mapped[Optional[str]] = mapped_column(String(150))
    asignado_en: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    proyecto: Mapped["Proyecto"] = relationship(back_populates="asignaciones")
    contratista: Mapped["Contratista"] = relationship(back_populates="asignaciones")
