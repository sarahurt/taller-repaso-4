import { useState, useEffect } from 'react';
// Importamos el cliente de Supabase para conectarnos a la base de datos
import { supabase } from '../supabaseClient';
import './EmpleadoList.css';

// Interfaz que representa un departamento (para el select del formulario)
interface Departamento {
  id: string;
  nombre: string;
}

// Interfaz que representa un empleado en la base de datos
interface Empleado {
  id: string;
  nombre: string;
  puesto: string;
  salario: number;
  departamento_id: string;
}

const EmpleadoList = () => {
  // Estado que guarda la lista de empleados traída de Supabase
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  // Estado que guarda los departamentos para mostrarlos en el select
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  // Estados para los campos del formulario
  const [nombre, setNombre] = useState<string>('');
  const [puesto, setPuesto] = useState<string>('');
  const [salario, setSalario] = useState<number>(0);
  const [departamentoId, setDepartamentoId] = useState<string>('');
  // Estado para saber si estamos editando (guarda el id del registro a editar)
  const [editandoId, setEditandoId] = useState<string | null>(null);

  // Función que consulta todos los empleados desde Supabase
  const fetchEmpleados = async (): Promise<void> => {
    const { data, error } = await supabase
      .from('empleados') // Tabla en Supabase
      .select('*') // Traemos todas las columnas
      .order('nombre', { ascending: true }); // Ordenamos por nombre A-Z
    if (error) console.error(error);
    else setEmpleados(data || []);
  };

  // Función que consulta todos los departamentos para el select
  const fetchDepartamentos = async (): Promise<void> => {
    const { data, error } = await supabase
      .from('departamentos')
      .select('*');
    if (error) console.error(error);
    else setDepartamentos(data || []);
  };

  // Al montar el componente cargamos empleados y departamentos
  useEffect(() => {
    fetchEmpleados();
    fetchDepartamentos();
  }, []);

  // Función para insertar o actualizar un empleado en Supabase
  const handleGuardar = async (): Promise<void> => {
    if (!nombre || !puesto || !salario || !departamentoId) {
      return alert('Todos los campos son requeridos');
    }

    if (editandoId) {
      // UPDATE: actualizamos el empleado con ese id
      await supabase
        .from('empleados')
        .update({ nombre, puesto, salario, departamento_id: departamentoId })
        .eq('id', editandoId); // Condición: solo el registro con ese id
    } else {
      // INSERT: insertamos un nuevo empleado en la tabla
      await supabase
        .from('empleados')
        .insert([{ nombre, puesto, salario, departamento_id: departamentoId }]);
    }

    // Limpiamos el formulario después de guardar
    setNombre('');
    setPuesto('');
    setSalario(0);
    setDepartamentoId('');
    setEditandoId(null);
    // Recargamos la lista para mostrar los cambios
    fetchEmpleados();
  };

  // Función para cargar los datos de un empleado en el formulario y editarlo
  const handleEditar = (emp: Empleado): void => {
    setEditandoId(emp.id);
    setNombre(emp.nombre);
    setPuesto(emp.puesto);
    setSalario(emp.salario);
    setDepartamentoId(emp.departamento_id);
  };

  // Función para eliminar un empleado de Supabase
  const handleEliminar = async (id: string): Promise<void> => {
    if (!window.confirm('¿Estás seguro de eliminar este empleado?')) return;
    // DELETE: eliminamos el empleado con ese id
    await supabase.from('empleados').delete().eq('id', id);
    fetchEmpleados();
  };

  // Función auxiliar para obtener el nombre del departamento usando su id
  // Usamos la relación entre empleados.departamento_id y departamentos.id
  const getNombreDepartamento = (id: string): string => {
    const dep = departamentos.find((d: Departamento) => d.id === id);
    return dep ? dep.nombre : 'Sin departamento';
  };

  return (
    <div className="emp-container">
      <h2 className="emp-title">Empleados</h2>

      <div className="emp-card">
        <h3 className="emp-form-title">
          {editandoId ? 'Editar Empleado' : 'Nuevo Empleado'}
        </h3>
        <div className="emp-form">
          <input
            className="emp-input"
            placeholder="Nombre *"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
          <input
            className="emp-input"
            placeholder="Puesto *"
            value={puesto}
            onChange={(e) => setPuesto(e.target.value)}
          />
          <input
            className="emp-input"
            placeholder="Salario *"
            type="number"
            value={salario}
            onChange={(e) => setSalario(Number(e.target.value))}
          />
          {/* Select que usa los departamentos traídos de Supabase */}
          <select
            className="emp-input"
            value={departamentoId}
            onChange={(e) => setDepartamentoId(e.target.value)}
          >
            <option value="">Selecciona un departamento *</option>
            {departamentos.map((dep: Departamento) => (
              <option key={dep.id} value={dep.id}>
                {dep.nombre}
              </option>
            ))}
          </select>
          <div className="emp-form-btns">
            <button className="btn-guardar" onClick={handleGuardar}>
              {editandoId ? 'Actualizar' : 'Agregar'}
            </button>
            {editandoId && (
              <button className="btn-cancelar" onClick={() => {
                setEditandoId(null);
                setNombre('');
                setPuesto('');
                setSalario(0);
                setDepartamentoId('');
              }}>
                Cancelar
              </button>
            )}
          </div>
        </div>
      </div>

      <ul className="emp-lista">
        {empleados.map((emp: Empleado) => (
          <li key={emp.id} className="emp-item">
            <div className="emp-avatar">
              {/* Mostramos la primera letra del nombre como avatar */}
              {emp.nombre.charAt(0).toUpperCase()}
            </div>
            <div className="emp-info">
              <span className="emp-nombre">{emp.nombre}</span>
              <span className="emp-puesto">{emp.puesto}</span>
              {/* Usamos getNombreDepartamento para mostrar el nombre
                  del departamento en vez del UUID */}
              <span className="emp-depto">
                {getNombreDepartamento(emp.departamento_id)}
              </span>
            </div>
            <div className="emp-right">
              <span className="emp-salario">
                ${emp.salario.toLocaleString()}
              </span>
              <div className="emp-btns">
                <button className="btn-editar" onClick={() => handleEditar(emp)}>
                  Editar
                </button>
                <button className="btn-eliminar" onClick={() => handleEliminar(emp.id)}>
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EmpleadoList;