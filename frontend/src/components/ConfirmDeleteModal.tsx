import { useState } from "react";
import { Modal } from "./Modal";

export interface DeleteConfirmTarget {
  nombre: string;
  warning?: string;
  onConfirm: () => void | Promise<void>;
}

interface Props {
  target: DeleteConfirmTarget;
  onClose: () => void;
}

export function ConfirmDeleteModal({ target, onClose }: Props) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await target.onConfirm();
      onClose();
    } catch {
      setBusy(false);
    }
  };

  return (
    <Modal title="Confirmar eliminación" onClose={onClose}>
      <p className="confirm-message">
        ¿Estás seguro que deseas eliminar el registro <strong>{target.nombre}</strong>?
      </p>
      {target.warning && <p className="muted confirm-warning">{target.warning}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
          Cancelar
        </button>
        <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={busy}>
          {busy ? "Eliminando…" : "Eliminar"}
        </button>
      </div>
    </Modal>
  );
}
