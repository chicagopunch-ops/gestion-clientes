import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { EntityForm } from "../components/EntityForm";
import { ConfirmDeleteModal, type DeleteConfirmTarget } from "../components/ConfirmDeleteModal";
import { Modal } from "../components/Modal";
import type { Asignacion, Cliente, Contratista, EstadoProyecto, Proyecto } from "../types";
import { ESTADO_LABELS, formatDate, formatMoney } from "../utils";

const ESTADO_OPTIONS = (Object.keys(ESTADO_LABELS) as EstadoProyecto[]).map((v) => ({
  value: v,
  label: ESTADO_LABELS[v],
}));

function toForm(p?: Proyecto, clienteId?: string) {
  return {
    cliente_id: String(p?.cliente_id ?? clienteId ?? ""),
    nombre: p?.nombre ?? "",
    descripcion: p?.descripcion ?? "",
    estado: p?.estado ?? "planificado",
    fecha_inicio: p?.fecha_inicio?.slice(0, 10) ?? "",
    fecha_fin: p?.fecha_fin?.slice(0, 10) ?? "",
    presupuesto: p?.presupuesto != null ? String(p.presupuesto) : "",
  };
}

export function ProyectosPage() {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [contratistas, setContratistas] = useState<Contratista[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | "assign" | null>(null);
  const [editing, setEditing] = useState<Proyecto | null>(null);
  const [assignTarget, setAssignTarget] = useState<Proyecto | null>(null);
  const [form, setForm] = useState(toForm());
  const [assignForm, setAssignForm] = useState({ contratista_id: "", rol: "" });
  const [filterCliente, setFilterCliente] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c, t] = await Promise.all([
        api.proyectos.list(filterCliente ? Number(filterCliente) : undefined),
        api.clientes.list(),
        api.contratistas.list(),
      ]);
      setProyectos(p);
      setClientes(c);
      setContratistas(t);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, [filterCliente]);

  useEffect(() => {
    load();
  }, [load]);

  const proyectoFields = [
    {
      name: "cliente_id",
      label: "Cliente",
      type: "select" as const,
      required: true,
      options: clientes.map((c) => ({ value: String(c.id), label: c.nombre })),
    },
    { name: "nombre", label: "Nombre del proyecto", required: true },
    { name: "descripcion", label: "Descripción", type: "textarea" as const },
    {
      name: "estado",
      label: "Estado",
      type: "select" as const,
      options: ESTADO_OPTIONS,
    },
    { name: "fecha_inicio", label: "Fecha inicio", type: "date" as const },
    { name: "fecha_fin", label: "Fecha fin", type: "date" as const },
    { name: "presupuesto", label: "Presupuesto (MXN)", type: "number" as const, placeholder: "0.00" },
  ];

  const save = async () => {
    try {
      const payload = {
        cliente_id: Number(form.cliente_id),
        nombre: form.nombre,
        descripcion: form.descripcion || null,
        estado: form.estado,
        fecha_inicio: form.fecha_inicio || null,
        fecha_fin: form.fecha_fin || null,
        presupuesto: form.presupuesto ? Number(form.presupuesto) : null,
      };
      if (modal === "create") await api.proyectos.create(payload);
      else if (editing) await api.proyectos.update(editing.id, payload);
      setModal(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al guardar");
    }
  };

  const openAssign = (p: Proyecto) => {
    setAssignTarget(p);
    setAssignForm({ contratista_id: "", rol: "" });
    setModal("assign");
  };

  const assign = async () => {
    if (!assignTarget || !assignForm.contratista_id) return;
    try {
      await api.proyectos.asignar(
        assignTarget.id,
        Number(assignForm.contratista_id),
        assignForm.rol || undefined
      );
      setAssignForm({ contratista_id: "", rol: "" });
      const updated = await api.proyectos.list(filterCliente ? Number(filterCliente) : undefined);
      setProyectos(updated);
      setAssignTarget(updated.find((x) => x.id === assignTarget.id) ?? assignTarget);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al asignar");
    }
  };

  const requestQuitarAsignacion = (proyecto: Proyecto, asignacion: Asignacion) => {
    const nombre = asignacion.contratista?.nombre ?? "este contratista";
    setDeleteTarget({
      nombre: `${nombre} (asignación en «${proyecto.nombre}»)`,
      warning: "Se quitará al contratista de este proyecto, sin eliminar su ficha.",
      onConfirm: async () => {
        await api.proyectos.quitar(proyecto.id, asignacion.id);
        const updated = await api.proyectos.list(filterCliente ? Number(filterCliente) : undefined);
        setProyectos(updated);
        setAssignTarget(updated.find((x) => x.id === proyecto.id) ?? proyecto);
      },
    });
  };

  const requestDelete = (p: Proyecto) => {
    setDeleteTarget({
      nombre: p.nombre,
      onConfirm: async () => {
        await api.proyectos.delete(p.id);
        load();
      },
    });
  };

  const usedContratistaIds = new Set((assignTarget?.asignaciones ?? []).map((a) => a.contratista_id));
  const availableContratistas = contratistas.filter((t) => !usedContratistaIds.has(t.id));

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Proyectos</h1>
          <p className="muted">Listado de proyectos por cliente</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setForm(toForm(undefined, filterCliente));
            setEditing(null);
            setModal("create");
          }}
        >
          + Nuevo proyecto
        </button>
      </header>

      <div className="filters card">
        <label>
          Filtrar por cliente
          <select value={filterCliente} onChange={(e) => setFilterCliente(e.target.value)}>
            <option value="">Todos los clientes</option>
            {clientes.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Cargando…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Proyecto</th>
                <th>Cliente</th>
                <th>Estado</th>
                <th>Presupuesto</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {proyectos.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.nombre}</strong></td>
                  <td>{p.cliente?.nombre ?? "—"}</td>
                  <td>
                    <span className={`badge badge-${p.estado}`}>{ESTADO_LABELS[p.estado]}</span>
                  </td>
                  <td>{formatMoney(p.presupuesto)}</td>
                  <td>{formatDate(p.fecha_inicio)}</td>
                  <td>{formatDate(p.fecha_fin)}</td>
                  <td className="actions">
                    <button type="button" className="btn btn-sm" onClick={() => openAssign(p)}>
                      Asignar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setForm(toForm(p));
                        setEditing(p);
                        setModal("edit");
                      }}
                    >
                      Editar
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => requestDelete(p)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {proyectos.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    No hay proyectos registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal target={deleteTarget} onClose={() => setDeleteTarget(null)} />
      )}

      {(modal === "create" || modal === "edit") && (
        <Modal
          title={modal === "create" ? "Nuevo proyecto" : "Editar proyecto"}
          onClose={() => setModal(null)}
          wide
        >
          <EntityForm
            fields={proyectoFields}
            values={form}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
            onSubmit={save}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal === "assign" && assignTarget && (
        <Modal title={`Contratistas: ${assignTarget.nombre}`} onClose={() => setModal(null)} wide>
          {(assignTarget.asignaciones ?? []).length > 0 && (
            <div className="assign-list">
              <p className="muted small">Asignados actualmente</p>
              <ul>
                {(assignTarget.asignaciones ?? []).map((a) => (
                  <li key={a.id}>
                    <span>
                      {a.contratista?.nombre}
                      {a.rol && <span className="muted"> · {a.rol}</span>}
                    </span>
                    <button
                      type="button"
                      className="btn-link danger"
                      onClick={() => requestQuitarAsignacion(assignTarget, a)}
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <EntityForm
            fields={[
              {
                name: "contratista_id",
                label: "Contratista",
                type: "select",
                required: true,
                options: availableContratistas.map((t) => ({
                  value: String(t.id),
                  label: `${t.nombre}${t.especialidad ? ` (${t.especialidad})` : ""}`,
                })),
              },
              { name: "rol", label: "Rol en el proyecto" },
            ]}
            values={assignForm}
            onChange={(n, v) => setAssignForm((f) => ({ ...f, [n]: v }))}
            onSubmit={assign}
            onCancel={() => setModal(null)}
            submitLabel="Asignar"
          />
          {availableContratistas.length === 0 && (assignTarget.asignaciones ?? []).length > 0 && (
            <p className="muted small">Todos los contratistas ya están asignados a este proyecto.</p>
          )}
        </Modal>
      )}
    </div>
  );
}
