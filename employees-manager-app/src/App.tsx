import { useState } from 'react';
import DepartamentoList from './components/DepartamentoList';
import EmpleadoList from './components/EmpleadoList';
import './App.css';

const App = () => {
  // Estado que controla qué vista se muestra: empleados o departamentos
  const [vistaActual, setVistaActual] = useState<string>('empleados');

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-top">
          <h1 className="app-title">Employees Manager</h1>
          <p className="app-subtitle">Gestiona tu equipo de trabajo</p>
        </div>
        <nav className="app-nav">
          {/* Botón que cambia la vista a empleados */}
          <button
            className={`nav-btn ${vistaActual === 'empleados' ? 'nav-btn-activo' : ''}`}
            onClick={() => setVistaActual('empleados')}
          >
            Empleados
          </button>
          {/* Botón que cambia la vista a departamentos */}
          <button
            className={`nav-btn ${vistaActual === 'departamentos' ? 'nav-btn-activo' : ''}`}
            onClick={() => setVistaActual('departamentos')}
          >
            Departamentos
          </button>
        </nav>
      </header>

      <main className="app-main">
        {/* Renderizamos el componente según la vista activa */}
        {vistaActual === 'empleados' ? (
          <EmpleadoList />
        ) : (
          <DepartamentoList />
        )}
      </main>
    </div>
  );
};

export default App;