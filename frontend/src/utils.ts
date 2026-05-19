import type { EstadoProyecto } from "./types";

export const ESTADO_LABELS: Record<EstadoProyecto, string> = {
  planificado: "Planificado",
  en_progreso: "En progreso",
  completado: "Completado",
  cancelado: "Cancelado",
};

const MXN_FORMAT = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export function formatMoney(n?: number | null) {
  if (n == null) return "—";
  return MXN_FORMAT.format(n);
}

export function formatDate(s?: string | null) {
  if (!s) return "—";
  return new Date(s + (s.length === 10 ? "T00:00:00" : "")).toLocaleDateString("es-MX");
}
