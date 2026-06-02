import { useState, useEffect } from 'react';
//importo el clinete de supabsae para concetarloc on la base de datos 
import { supabase } from '../supabaseClient';
import './DepartamentoList.css';

// Defino la interfaz que representa un departamento en la base de datos
interface Departamento {
  id: string;
  nombre: string;
  ubicacion?: string;
}

const DepartamentoList = () => {
// Estado que guarda la lista de departamentos traída de Supabase
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  // Estados para los campos del formulario
  const [nombre, setNombre] = useState<string>('');
  const [ubicacion, setUbicacion] = useState<string>('');
  // Estado para saber si estamos editando (guarda el id del registro a editar)
  const [editandoId, setEditandoId] = useState<string | null>(null);

    // Función que consulta todos los departamentos desde Supabase

  const fetchDepartamentos = async (): Promise<void> => {
    const { data, error } = await supabase
      .from('departamentos')//tabla en supabase
      .select('*')//traigo todas las columnas
      .order('nombre', { ascending: true });//ordeno por a-z 
    if (error) console.error(error);
    else setDepartamentos(data || []);
  };

  useEffect(() => {
    fetchDepartamentos();
  }, []);

  const handleGuardar = async (): Promise<void> => {
    if (!nombre) return alert('El nombre es requerido');
    if (editandoId) {
      await supabase.from('departamentos')
        .update({ nombre, ubicacion })
        .eq('id', editandoId);
    } else {
      await supabase.from('departamentos')
        .insert([{ nombre, ubicacion }]);
    }
    setNombre('');
    setUbicacion('');
    setEditandoId(null);
    fetchDepartamentos();
  };

  const handleEditar = (dep: Departamento): void => {
    setEditandoId(dep.id);
    setNombre(dep.nombre);
    setUbicacion(dep.ubicacion || '');
  };

  const handleEliminar = async (id: string): Promise<void> => {
    if (!window.confirm('¿Estás seguro de eliminar este departamento?')) return;
    await supabase.from('departamentos').delete().eq('id', id);
    fetchDepartamentos();
  };

  return (
    <div className="departamento-container">
      <h2 className="departamento-title">Gestión de Departamentos</h2>

      <div className="departamento-form">
        <input
          className="departamento-input"
          placeholder="Nombre *"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <input
          className="departamento-input"
          placeholder="Ubicación (opcional)"
          value={ubicacion}
          onChange={(e) => setUbicacion(e.target.value)}
        />
        <button className="btn-guardar" onClick={handleGuardar}>
          {editandoId ? 'Actualizar' : 'Agregar'}
        </button>
        {editandoId && (
          <button className="btn-cancelar" onClick={() => {
            setEditandoId(null);
            setNombre('');
            setUbicacion('');
          }}>
            Cancelar
          </button>
        )}
      </div>

      <ul className="departamento-lista">
        {departamentos.map((dep: Departamento) => (
          <li key={dep.id} className="departamento-item">
            <span>{dep.nombre} - {dep.ubicacion || 'Sin ubicación'}</span>
            <div className="departamento-btns">
              <button className="btn-editar" onClick={() => handleEditar(dep)}>Editar</button>
              <button className="btn-eliminar" onClick={() => handleEliminar(dep.id)}>Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default DepartamentoList;