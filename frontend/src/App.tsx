import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ClientesPage } from "./pages/Clientes";
import { ContratistasPage } from "./pages/Contratistas";
import { Dashboard } from "./pages/Dashboard";
import { ProyectosPage } from "./pages/Proyectos";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<ClientesPage />} />
        <Route path="proyectos" element={<ProyectosPage />} />
        <Route path="contratistas" element={<ContratistasPage />} />
      </Route>
    </Routes>
  );
}
