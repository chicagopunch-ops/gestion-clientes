from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=schemas.DashboardStats)
def estadisticas(db: Session = Depends(get_db)):
    total_clientes = db.query(func.count(models.Cliente.id)).scalar() or 0
    total_proyectos = db.query(func.count(models.Proyecto.id)).scalar() or 0
    total_contratistas = db.query(func.count(models.Contratista.id)).scalar() or 0

    por_estado = (
        db.query(models.Proyecto.estado, func.count(models.Proyecto.id))
        .group_by(models.Proyecto.estado)
        .all()
    )
    proyectos_por_estado = {e.value: c for e, c in por_estado}

    for estado in ("planificado", "en_progreso", "completado", "cancelado"):
        proyectos_por_estado.setdefault(estado, 0)

    return schemas.DashboardStats(
        total_clientes=total_clientes,
        total_proyectos=total_proyectos,
        total_contratistas=total_contratistas,
        proyectos_por_estado=proyectos_por_estado,
    )
