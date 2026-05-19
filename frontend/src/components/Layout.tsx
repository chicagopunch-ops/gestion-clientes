import { NavLink, Outlet } from "react-router-dom";

const nav = [
  { to: "/", label: "Panel", end: true },
  { to: "/clientes", label: "Clientes" },
  { to: "/proyectos", label: "Proyectos" },
  { to: "/contratistas", label: "Contratistas" },
];

export function Layout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">◆</span>
          <div>
            <strong>GestiónPro</strong>
            <small>Clientes · Proyectos</small>
          </div>
        </div>
        <nav>
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
