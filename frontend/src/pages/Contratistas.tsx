import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { EntityForm } from "../components/EntityForm";
import { ConfirmDeleteModal, type DeleteConfirmTarget } from "../components/ConfirmDeleteModal";
import { Modal } from "../components/Modal";
import type { Contratista } from "../types";

const FIELDS = [
  { name: "nombre", label: "Nombre", required: true },
  { name: "especialidad", label: "Especialidad" },
  { name: "empresa", label: "Empresa" },
  { name: "email", label: "Email", type: "email" as const },
  { name: "telefono", label: "Teléfono", type: "tel" as const },
  { name: "notas", label: "Notas", type: "textarea" as const },
];

function toForm(c?: Contratista) {
  return {
    nombre: c?.nombre ?? "",
    especialidad: c?.especialidad ?? "",
    empresa: c?.empresa ?? "",
    email: c?.email ?? "",
    telefono: c?.telefono ?? "",
    notas: c?.notas ?? "",
  };
}

export function ContratistasPage() {
  const [items, setItems] = useState<Contratista[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Contratista | null>(null);
  const [form, setForm] = useState(toForm());
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api.contratistas
      .list()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    try {
      const payload = {
        ...form,
        email: form.email || null,
        telefono: form.telefono || null,
        especialidad: form.especialidad || null,
        empresa: form.empresa || null,
        notas: form.notas || null,
      };
      if (modal === "create") await api.contratistas.create(payload);
      else if (editing) await api.contratistas.update(editing.id, payload);
      setModal(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al guardar");
    }
  };

  const requestDelete = (c: Contratista) => {
    setDeleteTarget({
      nombre: c.nombre,
      onConfirm: async () => {
        await api.contratistas.delete(c.id);
        load();
      },
    });
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Contratistas</h1>
          <p className="muted">Equipo externo y proveedores de servicios</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setForm(toForm());
            setEditing(null);
            setModal("create");
          }}
        >
          + Nuevo contratista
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
                <th>Especialidad</th>
                <th>Empresa</th>
                <th>Contacto</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td>
                  <td>{c.especialidad || "—"}</td>
                  <td>{c.empresa || "—"}</td>
                  <td>
                    {c.email && <div>{c.email}</div>}
                    {c.telefono && <div className="muted">{c.telefono}</div>}
                  </td>
                  <td className="actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setForm(toForm(c));
                        setEditing(c);
                        setModal("edit");
                      }}
                    >
                      Editar
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => requestDelete(c)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal target={deleteTarget} onClose={() => setDeleteTarget(null)} />
      )}

      {modal && (
        <Modal
          title={modal === "create" ? "Nuevo contratista" : "Editar contratista"}
          onClose={() => setModal(null)}
        >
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
