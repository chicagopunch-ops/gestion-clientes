import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { DashboardStats } from "../types";
import { ESTADO_LABELS } from "../utils";

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.dashboard().then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">
          No se pudo conectar con el servidor. Ejecuta el backend en el puerto 8000.
          <br />
          <small>{error}</small>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="page"><p className="muted">Cargando…</p></div>;

  const cards = [
    { label: "Clientes", value: stats.total_clientes, to: "/clientes", color: "blue" },
    { label: "Proyectos", value: stats.total_proyectos, to: "/proyectos", color: "violet" },
    { label: "Contratistas", value: stats.total_contratistas, to: "/contratistas", color: "teal" },
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Panel de control</h1>
          <p className="muted">Resumen de tu cartera de clientes y proyectos activos</p>
        </div>
      </header>

      <div className="stat-grid">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className={`stat-card stat-${c.color}`}>
            <span className="stat-label">{c.label}</span>
            <span className="stat-value">{c.value}</span>
          </Link>
        ))}
      </div>

      <section className="card">
        <h2>Proyectos por estado</h2>
        <div className="estado-bars">
          {(Object.keys(ESTADO_LABELS) as (keyof typeof ESTADO_LABELS)[]).map((estado) => {
            const count = stats.proyectos_por_estado[estado] ?? 0;
            const max = Math.max(...Object.values(stats.proyectos_por_estado), 1);
            return (
              <div key={estado} className="estado-row">
                <span className={`badge badge-${estado}`}>{ESTADO_LABELS[estado]}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(count / max) * 100}%` }} />
                </div>
                <span className="estado-count">{count}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
