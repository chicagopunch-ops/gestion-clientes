const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(typeof err.detail === "string" ? err.detail : JSON.stringify(err.detail));
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  health: () => request<{ status: string }>("/health"),
  dashboard: () => request<import("../types").DashboardStats>("/dashboard/stats"),

  clientes: {
    list: () => request<import("../types").Cliente[]>("/clientes"),
    get: (id: number) => request<import("../types").Cliente>(`/clientes/${id}`),
    create: (data: Partial<import("../types").Cliente>) =>
      request<import("../types").Cliente>("/clientes", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<import("../types").Cliente>) =>
      request<import("../types").Cliente>(`/clientes/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/clientes/${id}`, { method: "DELETE" }),
  },

  contratistas: {
    list: () => request<import("../types").Contratista[]>("/contratistas"),
    create: (data: Partial<import("../types").Contratista>) =>
      request<import("../types").Contratista>("/contratistas", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<import("../types").Contratista>) =>
      request<import("../types").Contratista>(`/contratistas/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: number) => request<void>(`/contratistas/${id}`, { method: "DELETE" }),
  },

  proyectos: {
    list: (clienteId?: number) =>
      request<import("../types").Proyecto[]>(
        clienteId ? `/proyectos?cliente_id=${clienteId}` : "/proyectos"
      ),
    create: (data: Record<string, unknown>) =>
      request<import("../types").Proyecto>("/proyectos", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Record<string, unknown>) =>
      request<import("../types").Proyecto>(`/proyectos/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/proyectos/${id}`, { method: "DELETE" }),
    asignar: (proyectoId: number, contratistaId: number, rol?: string) =>
      request<import("../types").Asignacion>(`/proyectos/${proyectoId}/contratistas`, {
        method: "POST",
        body: JSON.stringify({ contratista_id: contratistaId, rol }),
      }),
    quitar: (proyectoId: number, asignacionId: number) =>
      request<void>(`/proyectos/${proyectoId}/contratistas/${asignacionId}`, { method: "DELETE" }),
  },
};
