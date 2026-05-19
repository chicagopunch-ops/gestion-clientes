import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { EntityForm } from "../components/EntityForm";
import { ConfirmDeleteModal, type DeleteConfirmTarget } from "../components/ConfirmDeleteModal";
import { Modal } from "../components/Modal";
import type { Cliente } from "../types";

const FIELDS = [
  { name: "nombre", label: "Nombre", required: true },
  { name: "email", label: "Email", type: "email" as const },
  { name: "telefono", label: "Teléfono", type: "tel" as const },
  { name: "empresa", label: "Empresa" },
  { name: "direccion", label: "Dirección", type: "textarea" as const },
  { name: "notas", label: "Notas", type: "textarea" as const },
];

function toForm(c?: Cliente) {
  return {
    nombre: c?.nombre ?? "",
    email: c?.email ?? "",
    telefono: c?.telefono ?? "",
    empresa: c?.empresa ?? "",
    direccion: c?.direccion ?? "",
    notas: c?.notas ?? "",
  };
}

export function ClientesPage() {
  const [items, setItems] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Cliente | null>(null);
  const [form, setForm] = useState(toForm());
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api.clientes
      .list()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(toForm());
    setEditing(null);
    setModal("create");
  };

  const openEdit = (c: Cliente) => {
    setForm(toForm(c));
    setEditing(c);
    setModal("edit");
  };

  const save = async () => {
    try {
      const payload = {
        ...form,
        email: form.email || null,
        telefono: form.telefono || null,
        empresa: form.empresa || null,
        direccion: form.direccion || null,
        notas: form.notas || null,
      };
      if (modal === "create") await api.clientes.create(payload);
      else if (editing) await api.clientes.update(editing.id, payload);
      setModal(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al guardar");
    }
  };

  const requestDelete = (c: Cliente) => {
    setDeleteTarget({
      nombre: c.nombre,
      warning: "También se eliminarán todos los proyectos asociados a este cliente.",
      onConfirm: async () => {
        await api.clientes.delete(c.id);
        load();
      },
    });
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Clientes</h1>
          <p className="muted">Administra tu cartera de clientes</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Nuevo cliente
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Cargando…</p>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Empresa</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td>
                  <td>{c.empresa || "—"}</td>
                  <td>{c.email || "—"}</td>
                  <td>{c.telefono || "—"}</td>
                  <td className="actions">
                    <button type="button" className="btn btn-sm" onClick={() => openEdit(c)}>
                      Editar
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => requestDelete(c)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">No hay clientes registrados</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal target={deleteTarget} onClose={() => setDeleteTarget(null)} />
      )}

      {modal && (
        <Modal title={modal === "create" ? "Nuevo cliente" : "Editar cliente"} onClose={() => setModal(null)}>
          <EntityForm
            fields={FIELDS}
            values={form}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
            onSubmit={save}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
