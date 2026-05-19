from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from .. import models, schemas
from ..database import get_db
from ..models import EstadoProyecto

router = APIRouter(prefix="/proyectos", tags=["proyectos"])


def _get_proyecto(db: Session, proyecto_id: int) -> models.Proyecto:
    proyecto = (
        db.query(models.Proyecto)
        .options(
            joinedload(models.Proyecto.cliente),
            joinedload(models.Proyecto.asignaciones).joinedload(models.ProyectoContratista.contratista),
        )
        .filter(models.Proyecto.id == proyecto_id)
        .first()
    )
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    return proyecto


@router.get("", response_model=list[schemas.ProyectoRead])
def listar_proyectos(cliente_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = (
        db.query(models.Proyecto)
        .options(
            joinedload(models.Proyecto.cliente),
            joinedload(models.Proyecto.asignaciones).joinedload(models.ProyectoContratista.contratista),
        )
        .order_by(models.Proyecto.nombre)
    )
    if cliente_id is not None:
        q = q.filter(models.Proyecto.cliente_id == cliente_id)
    return q.all()


@router.get("/{proyecto_id}", response_model=schemas.ProyectoRead)
def obtener_proyecto(proyecto_id: int, db: Session = Depends(get_db)):
    return _get_proyecto(db, proyecto_id)


@router.post("", response_model=schemas.ProyectoRead, status_code=201)
def crear_proyecto(payload: schemas.ProyectoCreate, db: Session = Depends(get_db)):
    if not db.get(models.Cliente, payload.cliente_id):
        raise HTTPException(status_code=400, detail="Cliente no existe")
    proyecto = models.Proyecto(
        **payload.model_dump(),
        estado=EstadoProyecto(payload.estado),
    )
    db.add(proyecto)
    db.commit()
    return _get_proyecto(db, proyecto.id)


@router.patch("/{proyecto_id}", response_model=schemas.ProyectoRead)
def actualizar_proyecto(proyecto_id: int, payload: schemas.ProyectoUpdate, db: Session = Depends(get_db)):
    proyecto = db.get(models.Proyecto, proyecto_id)
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    data = payload.model_dump(exclude_unset=True)
    if "cliente_id" in data and not db.get(models.Cliente, data["cliente_id"]):
        raise HTTPException(status_code=400, detail="Cliente no existe")
    if "estado" in data:
        data["estado"] = EstadoProyecto(data["estado"])
    for key, value in data.items():
        setattr(proyecto, key, value)
    db.commit()
    return _get_proyecto(db, proyecto_id)


@router.delete("/{proyecto_id}", status_code=204)
def eliminar_proyecto(proyecto_id: int, db: Session = Depends(get_db)):
    proyecto = db.get(models.Proyecto, proyecto_id)
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    db.delete(proyecto)
    db.commit()


@router.post("/{proyecto_id}/contratistas", response_model=schemas.AsignacionRead, status_code=201)
def asignar_contratista(
    proyecto_id: int, payload: schemas.AsignacionCreate, db: Session = Depends(get_db)
):
    proyecto = db.get(models.Proyecto, proyecto_id)
    if not proyecto:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    if not db.get(models.Contratista, payload.contratista_id):
        raise HTTPException(status_code=400, detail="Contratista no existe")
    existente = (
        db.query(models.ProyectoContratista)
        .filter_by(proyecto_id=proyecto_id, contratista_id=payload.contratista_id)
        .first()
    )
    if existente:
        raise HTTPException(status_code=400, detail="El contratista ya está asignado a este proyecto")
    asignacion = models.ProyectoContratista(proyecto_id=proyecto_id, **payload.model_dump())
    db.add(asignacion)
    db.commit()
    db.refresh(asignacion)
    return (
        db.query(models.ProyectoContratista)
        .options(joinedload(models.ProyectoContratista.contratista))
        .filter(models.ProyectoContratista.id == asignacion.id)
        .first()
    )


@router.delete("/{proyecto_id}/contratistas/{asignacion_id}", status_code=204)
def quitar_contratista(proyecto_id: int, asignacion_id: int, db: Session = Depends(get_db)):
    asignacion = db.get(models.ProyectoContratista, asignacion_id)
    if not asignacion or asignacion.proyecto_id != proyecto_id:
        raise HTTPException(status_code=404, detail="Asignación no encontrada")
    db.delete(asignacion)
    db.commit()
