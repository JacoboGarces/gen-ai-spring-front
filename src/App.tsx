import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Header } from "./components";
import Home from "./pages/Home";
import Registro from "./pages/Registro";
import Perfil from "./pages/Perfil";
import Cuentas from "./pages/Cuentas";
import CuentaDetalle from "./pages/CuentaDetalle";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main>
          <Routes>
            {/* Página principal */}
            <Route path="/" element={<Home />} />
            
            {/* Rutas de usuario */}
            <Route path="/registro" element={<Registro />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/perfil/:id" element={<Perfil />} />
            
            {/* Rutas de cuentas */}
            <Route path="/cuentas" element={<Cuentas />} />
            <Route path="/cuentas/:id" element={<CuentaDetalle />} />
            
            {/* Rutas de administración */}
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/usuarios" element={<Admin />} />
            <Route path="/admin/cuentas" element={<Admin />} />
            
            {/* Ruta 404 */}
            <Route path="*" element={
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                  <p className="text-gray-600 mb-4">Página no encontrada</p>
                  <a href="/" className="text-blue-600 hover:text-blue-800">Volver al inicio</a>
                </div>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
