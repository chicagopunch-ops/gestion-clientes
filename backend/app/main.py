from contextlib import asynccontextmanager
from datetime import date

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, SessionLocal, engine
from .models import Cliente, Contratista, EstadoProyecto, Proyecto, ProyectoContratista
from .routers import clientes, contratistas, dashboard, proyectos


def seed_demo_data():
    db = SessionLocal()
    try:
        if db.query(Cliente).count() > 0:
            return
        c1 = Cliente(
            nombre="María García",
            email="maria@acme.com",
            telefono="+34 600 111 222",
            empresa="Acme Corp",
        )
        c2 = Cliente(
            nombre="Carlos López",
            email="carlos@innova.es",
            telefono="+34 600 333 444",
            empresa="Innova SL",
        )
        db.add_all([c1, c2])
        db.flush()

        t1 = Contratista(nombre="Ana Ruiz", especialidad="Diseño UX", email="ana@freelance.com")
        t2 = Contratista(nombre="Pedro Sánchez", especialidad="Desarrollo backend", empresa="DevPro")
        t3 = Contratista(nombre="Laura Méndez", especialidad="QA", email="laura.qa@test.com")
        db.add_all([t1, t2, t3])
        db.flush()

        p1 = Proyecto(
            cliente_id=c1.id,
            nombre="Rediseño web corporativo",
            descripcion="Nueva web responsive y CMS",
            estado=EstadoProyecto.EN_PROGRESO,
            fecha_inicio=date(2025, 3, 1),
            presupuesto=45000,
        )
        p2 = Proyecto(
            cliente_id=c1.id,
            nombre="App móvil inventario",
            estado=EstadoProyecto.PLANIFICADO,
            presupuesto=28000,
        )
        p3 = Proyecto(
            cliente_id=c2.id,
            nombre="Migración a la nube",
            estado=EstadoProyecto.COMPLETADO,
            fecha_inicio=date(2024, 6, 1),
            fecha_fin=date(2025, 1, 15),
            presupuesto=62000,
        )
        db.add_all([p1, p2, p3])
        db.flush()

        db.add_all(
            [
                ProyectoContratista(proyecto_id=p1.id, contratista_id=t1.id, rol="Lead UX"),
                ProyectoContratista(proyecto_id=p1.id, contratista_id=t2.id, rol="Backend"),
                ProyectoContratista(proyecto_id=p3.id, contratista_id=t2.id, rol="Arquitecto"),
                ProyectoContratista(proyecto_id=p3.id, contratista_id=t3.id, rol="QA"),
            ]
        )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_demo_data()
    yield


app = FastAPI(
    title="Gestión de Clientes y Proyectos",
    description="API para administrar clientes, proyectos y contratistas",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router, prefix="/api")
app.include_router(clientes.router, prefix="/api")
app.include_router(contratistas.router, prefix="/api")
app.include_router(proyectos.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}
