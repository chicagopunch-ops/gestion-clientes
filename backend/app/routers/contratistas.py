from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/contratistas", tags=["contratistas"])


@router.get("", response_model=list[schemas.ContratistaRead])
def listar_contratistas(db: Session = Depends(get_db)):
    return db.query(models.Contratista).order_by(models.Contratista.nombre).all()


@router.get("/{contratista_id}", response_model=schemas.ContratistaRead)
def obtener_contratista(contratista_id: int, db: Session = Depends(get_db)):
    contratista = db.get(models.Contratista, contratista_id)
    if not contratista:
        raise HTTPException(status_code=404, detail="Contratista no encontrado")
    return contratista


@router.post("", response_model=schemas.ContratistaRead, status_code=201)
def crear_contratista(payload: schemas.ContratistaCreate, db: Session = Depends(get_db)):
    contratista = models.Contratista(**payload.model_dump())
    db.add(contratista)
    db.commit()
    db.refresh(contratista)
    return contratista


@router.patch("/{contratista_id}", response_model=schemas.ContratistaRead)
def actualizar_contratista(
    contratista_id: int, payload: schemas.ContratistaUpdate, db: Session = Depends(get_db)
):
    contratista = db.get(models.Contratista, contratista_id)
    if not contratista:
        raise HTTPException(status_code=404, detail="Contratista no encontrado")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(contratista, key, value)
    db.commit()
    db.refresh(contratista)
    return contratista


@router.delete("/{contratista_id}", status_code=204)
def eliminar_contratista(contratista_id: int, db: Session = Depends(get_db)):
    contratista = db.get(models.Contratista, contratista_id)
    if not contratista:
        raise HTTPException(status_code=404, detail="Contratista no encontrado")
    db.delete(contratista)
    db.commit()
