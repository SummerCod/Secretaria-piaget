import React, { useEffect, useState } from "react";
import {
  getAlumnosActivos,
  eliminarAlumno,
  desactivarAlumno,
  reactivarAlumno,
  inscribirAlumno,
  getGrados,
  getTutores,
  crearTutor,
  getParentescos,
  getColegios
} from "../api/alumnos.api";

export default function SecretarioPage() {
  const [alumnos, setAlumnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDetalle, setShowDetalle] = useState(false);
  const [alumnoDetalle, setAlumnoDetalle] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [inscData, setInscData] = useState({});
  const [grados, setGrados] = useState([]);
  const [parentescos, setParentescos] = useState([]);
  const [colegios, setColegios] = useState([]);
  const [tutores, setTutores] = useState([]);
  const [tutorExistente, setTutorExistente] = useState(null);
  const [mostrarFormTutor, setMostrarFormTutor] = useState(false);
  const [error, setError] = useState(null);

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("No se encontró token de autenticación. Redirigiendo al login...");
      window.location.href = "/";
      return null;
    }
    return token;
  };

  useEffect(() => {
    const cargarDatos = async () => {
      const token = getToken();
      if (!token) return;

      setCargando(true);
      setError(null);
      
      try {
        console.log("Iniciando carga de datos...");
        
        const [alumnosData, gradosData, parentescosData, colegiosData, tutoresData] = 
          await Promise.all([
            getAlumnosActivos(token),
            getGrados(token),
            getParentescos(token),
            getColegios(token),
            getTutores(token)
          ]);

        console.log("===== DATOS RECIBIDOS =====");
        console.log("Alumnos:", alumnosData);
        console.log("Tipo de alumnos:", typeof alumnosData, Array.isArray(alumnosData));
        console.log("Grados:", gradosData);
        console.log("Parentescos:", parentescosData);
        console.log("Colegios:", colegiosData);
        console.log("Tutores:", tutoresData);
        console.log("==========================");

        const alumnosArray = alumnosData?.results || alumnosData;
        const gradosArray = gradosData?.results || gradosData;
        const parentescosArray = parentescosData?.results || parentescosData;
        const colegiosArray = colegiosData?.results || colegiosData;
        const tutoresArray = tutoresData?.results || tutoresData;

        setAlumnos(Array.isArray(alumnosArray) ? alumnosArray : []);
        setGrados(Array.isArray(gradosArray) ? gradosArray : []);
        setParentescos(Array.isArray(parentescosArray) ? parentescosArray : []);
        setColegios(Array.isArray(colegiosArray) ? colegiosArray : []);
        setTutores(Array.isArray(tutoresArray) ? tutoresArray : []);

        console.log("Estados actualizados:");
        console.log("Alumnos en estado:", alumnosArray);
        console.log("Cantidad de alumnos:", alumnosArray?.length || 0);
        
      } catch (err) {
        console.error("===== ERROR COMPLETO =====");
        console.error("Error:", err);
        console.error("Response:", err?.response);
        console.error("Response data:", err?.response?.data);
        console.error("Status:", err?.response?.status);
        console.error("=========================");
        
        const errorMsg = err?.response?.data?.error || 
                        err?.response?.data?.detail || 
                        err?.message || 
                        "Error desconocido";
        setError("Error cargando los datos: " + errorMsg);
        alert("Error cargando los datos: " + errorMsg);
        
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          localStorage.removeItem("token");
          window.location.href = "/";
        }
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  function handleInput(e) {
    setInscData({ ...inscData, [e.target.name]: e.target.value });
  }

  function buscarTutorPorDni(dni) {
    const tutor = tutores.find(t => t.dni_tutor === dni);
    if (tutor) {
      setTutorExistente(tutor);
      setMostrarFormTutor(false);
      setInscData({ ...inscData, dni_tutor: dni });
    } else {
      setTutorExistente(null);
      setMostrarFormTutor(true);
      setInscData({ ...inscData, dni_tutor: dni });
    }
  }

  function handleDniTutorChange(e) {
    const dni = e.target.value;
    setInscData({ ...inscData, dni_tutor: dni });
    if (dni.length >= 7) {
      buscarTutorPorDni(dni);
    } else {
      setTutorExistente(null);
      setMostrarFormTutor(false);
    }
  }

  async function handleCrearTutor() {
    const token = getToken();
    if (!token) return;

    try {
      const datosNuevoTutor = {
        dni_tutor: inscData.dni_tutor,
        nombre_tutor: inscData.nombre_tutor,
        apellido_tutor: inscData.apellido_tutor,
        telefono_tutor: inscData.telefono_tutor,
        correo_tutor: inscData.correo_tutor,
        genero_tutor: inscData.genero_tutor,
        estado_tutor: "Activo"
      };
      const nuevoTutor = await crearTutor(datosNuevoTutor, token);
      setTutores([...tutores, nuevoTutor]);
      setTutorExistente(nuevoTutor);
      setMostrarFormTutor(false);
      alert("Tutor registrado exitosamente");
    } catch (err) {
      console.error("Error al crear tutor:", err);
      alert(err.response?.data?.error || err.response?.data?.detail || "Error al registrar tutor");
    }
  }

  async function handleInscribir(e) {
    e.preventDefault();
    const token = getToken();
    if (!token) return;

    if (!tutorExistente && mostrarFormTutor) {
      alert("Primero debe registrar o seleccionar un tutor");
      return;
    }

    try {
      const res = await inscribirAlumno(inscData, token);
      alert(res.mensaje || "Inscripción exitosa");
      setShowForm(false);
      setInscData({});
      setTutorExistente(null);
      setMostrarFormTutor(false);
      const nuevosAlumnos = await getAlumnosActivos(token);
      const alumnosArray = nuevosAlumnos?.results || nuevosAlumnos;
      setAlumnos(Array.isArray(alumnosArray) ? alumnosArray : []);
    } catch (err) {
      console.error("Error al inscribir:", err);
      alert(err.response?.data?.error || err.response?.data?.detail || "Error al inscribir");
    }
  }

  async function handleEliminar(dni) {
    if (window.confirm("¿Seguro que deseas eliminar este alumno?")) {
      const token = getToken();
      if (!token) return;

      try {
        await eliminarAlumno(dni, token);
        setAlumnos(alumnos.filter(a => a.dni_alumno !== dni));
        alert("Alumno eliminado exitosamente");
      } catch (err) {
        console.error("Error al eliminar:", err);
        alert("Error al eliminar alumno");
      }
    }
  }

  async function handleDesactivar(dni) {
    const token = getToken();
    if (!token) return;

    try {
      await desactivarAlumno(dni, token);
      const nuevosAlumnos = await getAlumnosActivos(token);
      const alumnosArray = nuevosAlumnos?.results || nuevosAlumnos;
      setAlumnos(Array.isArray(alumnosArray) ? alumnosArray : []);
      alert("Alumno desactivado exitosamente");
      if (showDetalle && alumnoDetalle?.dni_alumno === dni) {
        setShowDetalle(false);
        setAlumnoDetalle(null);
      }
    } catch (err) {
      console.error("Error al desactivar:", err);
      alert(`Error al desactivar alumno: ${err.message}`);
    }
  }

  async function handleReactivar(dni) {
    const token = getToken();
    if (!token) return;

    try {
      await reactivarAlumno(dni, token);
      const nuevosAlumnos = await getAlumnosActivos(token);
      const alumnosArray = nuevosAlumnos?.results || nuevosAlumnos;
      setAlumnos(Array.isArray(alumnosArray) ? alumnosArray : []);
      alert("Alumno reactivado exitosamente");
      
      // Actualizar el detalle si está abierto
      if (showDetalle && alumnoDetalle?.dni_alumno === dni) {
        const alumnoActualizado = alumnosArray.find(a => a.dni_alumno === dni);
        if (alumnoActualizado) {
          setAlumnoDetalle(alumnoActualizado);
        }
      }
    } catch (err) {
      console.error("Error al reactivar:", err);
      alert(`Error al reactivar alumno: ${err.message}`);
    }
  }

  function abrirFormulario() {
    setShowForm(true);
    setInscData({});
    setTutorExistente(null);
    setMostrarFormTutor(false);
  }

  function cerrarFormulario() {
    setShowForm(false);
    setInscData({});
    setTutorExistente(null);
    setMostrarFormTutor(false);
  }

  function verDetalle(alumno) {
    console.log("===== DETALLE DEL ALUMNO =====");
    console.log("Alumno completo:", alumno);
    console.log("DNI Tutor del alumno:", alumno.dni_tutor);
    console.log("Todos los tutores disponibles:", tutores);
    console.log("Buscando tutor con DNI:", alumno.dni_tutor);
    const tutorEncontrado = tutores.find(t => t.dni_tutor === alumno.dni_tutor);
    console.log("Tutor encontrado:", tutorEncontrado);
    console.log("=============================");
    
    setAlumnoDetalle(alumno);
    setShowDetalle(true);
    setModoEdicion(false);
  }

  function cerrarDetalle() {
    setShowDetalle(false);
    setAlumnoDetalle(null);
    setModoEdicion(false);
  }

  function activarEdicion() {
    setModoEdicion(true);
    // Pre-cargar los datos del alumno para edición
    setInscData({
      dni_alumno: alumnoDetalle.dni_alumno,
      nombre_alumno: alumnoDetalle.nombre_alumno,
      apellido_alumno: alumnoDetalle.apellido_alumno,
      fecha_nacimiento_alumno: alumnoDetalle.fecha_nacimiento_alumno,
      genero_alumno: alumnoDetalle.genero_alumno,
      observaciones_alumno: alumnoDetalle.observaciones_alumno || '',
      id_grado: alumnoDetalle.id_grado,
      dni_tutor: alumnoDetalle.dni_tutor,
      id_parentesco: alumnoDetalle.id_parentesco,
      nro_colegio_procedencia: alumnoDetalle.nro_colegio_procedencia
    });
  }

  async function guardarCambios() {
    // Aquí deberías implementar la función de actualización en tu API
    // Por ahora solo mostramos un mensaje
    alert("Función de actualización pendiente de implementar en la API");
    setModoEdicion(false);
  }

  // Función auxiliar para obtener nombre del grado
  function obtenerNombreGrado(idGrado) {
    const grado = grados.find(g => g.id_grado === idGrado);
    return grado ? grado.nombre_grado : 'No especificado';
  }

  // Función auxiliar para obtener datos del tutor
  function obtenerTutor(dniTutor) {
    console.log("Buscando tutor con DNI:", dniTutor, "Tipo:", typeof dniTutor);
    
    // Intentar búsqueda normal
    let tutor = tutores.find(t => t.dni_tutor === dniTutor);
    
    // Si no encuentra, intentar comparando como strings sin espacios
    if (!tutor) {
      const dniLimpio = String(dniTutor).trim();
      tutor = tutores.find(t => String(t.dni_tutor).trim() === dniLimpio);
      console.log("Búsqueda alternativa con DNI limpio:", dniLimpio, "Resultado:", tutor);
    }
    
    return tutor;
  }

  // Función auxiliar para obtener nombre del parentesco
  function obtenerNombreParentesco(idParentesco) {
    const parentesco = parentescos.find(p => p.id_parentesco === idParentesco);
    return parentesco ? parentesco.parentesco_nombre : 'No especificado';
  }

  // Función auxiliar para obtener nombre del colegio
  function obtenerNombreColegio(nroColegio) {
    const colegio = colegios.find(c => c.nro_colegio_procedencia === nroColegio);
    return colegio ? colegio.nombre_colegio_procedencia : 'No especificado';
  }

  if (cargando) {
    return <div style={{ padding: "20px", textAlign: "center", fontSize: "18px" }}>
      Cargando datos...
    </div>;
  }

  if (error) {
    return <div style={{ padding: "20px", color: "red" }}>
      <h2>Error</h2>
      <p>{error}</p>
      <button onClick={() => window.location.reload()}>Reintentar</button>
    </div>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Panel de Secretario</h1>
        <button onClick={handleLogout} style={{ padding: "10px 20px" }}>Cerrar Sesión</button>
      </div>
      
      <button onClick={abrirFormulario} style={{ 
        padding: "10px 20px", 
        backgroundColor: "#4CAF50", 
        color: "white", 
        border: "none", 
        borderRadius: "4px",
        cursor: "pointer",
        marginBottom: "20px"
      }}>
        Inscribir Alumno Nuevo
      </button>
      
      <h2>Listado Alumnos Activos</h2>
      <p style={{ color: "#666", marginBottom: "10px" }}>
        Total de alumnos: {alumnos.length}
      </p>
      
      {alumnos.length === 0 ? (
        <div style={{ 
          padding: "20px", 
          backgroundColor: "#f0f0f0", 
          borderRadius: "4px",
          textAlign: "center" 
        }}>
          <p>No hay alumnos activos registrados.</p>
          <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
            Haz clic en "Inscribir Alumno Nuevo" para agregar el primer alumno.
          </p>
        </div>
      ) : (
        <table border="1" style={{ 
          width: "100%", 
          borderCollapse: "collapse",
          backgroundColor: "white"
        }}>
          <thead>
            <tr style={{ backgroundColor: "#f2f2f2" }}>
              <th style={{ padding: "12px", textAlign: "left" }}>DNI</th>
              <th style={{ padding: "12px", textAlign: "left" }}>Nombre</th>
              <th style={{ padding: "12px", textAlign: "left" }}>Apellido</th>
              <th style={{ padding: "12px", textAlign: "left" }}>Fecha Nacimiento</th>
              <th style={{ padding: "12px", textAlign: "left" }}>Género</th>
              <th style={{ padding: "12px", textAlign: "left" }}>Estado</th>
              <th style={{ padding: "12px", textAlign: "left" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {alumnos.map(alumno => (
              <tr key={alumno.dni_alumno} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "10px" }}>{alumno.dni_alumno}</td>
                <td style={{ padding: "10px" }}>{alumno.nombre_alumno}</td>
                <td style={{ padding: "10px" }}>{alumno.apellido_alumno}</td>
                <td style={{ padding: "10px" }}>{alumno.fecha_nacimiento_alumno}</td>
                <td style={{ padding: "10px" }}>{alumno.genero_alumno}</td>
                <td style={{ padding: "10px" }}>
                  <span style={{
                    padding: "4px 8px",
                    borderRadius: "4px",
                    backgroundColor: alumno.estado_alumno === 'Activo' ? '#d4edda' : '#f8d7da',
                    color: alumno.estado_alumno === 'Activo' ? '#155724' : '#721c24'
                  }}>
                    {alumno.estado_alumno}
                  </span>
                </td>
                <td style={{ padding: "10px" }}>
                  <button 
                    onClick={() => verDetalle(alumno)} 
                    style={{ 
                      marginRight: "5px", 
                      padding: "5px 10px",
                      backgroundColor: "#2196F3",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer"
                    }}>
                    Ver Detalle
                  </button>
                  <button 
                    onClick={() => handleEliminar(alumno.dni_alumno)} 
                    style={{ 
                      marginRight: "5px", 
                      padding: "5px 10px",
                      backgroundColor: "#f44336",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer"
                    }}>
                    Eliminar
                  </button>
                  <button 
                    onClick={() => handleDesactivar(alumno.dni_alumno)} 
                    style={{ 
                      marginRight: "5px", 
                      padding: "5px 10px",
                      backgroundColor: "#ff9800",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer"
                    }}>
                    Desactivar
                  </button>
                  <button 
                    onClick={() => handleReactivar(alumno.dni_alumno)}
                    style={{ 
                      padding: "5px 10px",
                      backgroundColor: "#4CAF50",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer"
                    }}>
                    Reactivar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal de Inscripción */}
      {showForm && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "30px",
            borderRadius: "8px",
            maxWidth: "600px",
            maxHeight: "90vh",
            overflow: "auto",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <h2>Inscribir Alumno</h2>
            <form onSubmit={handleInscribir}>
              <h3>1. Seleccionar Grado</h3>
              <label>Grado:</label>
              <select name="id_grado" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "15px" }}>
                <option value="">Seleccione un grado</option>
                {grados.filter(g => g.asientos_disponibles > 0).map(grado => (
                  <option key={grado.id_grado} value={grado.id_grado}>
                    {grado.nombre_grado} (Asientos disponibles: {grado.asientos_disponibles})
                  </option>
                ))}
              </select>

              <h3>2. Buscar o Registrar Tutor</h3>
              <label>DNI Tutor:</label>
              <input
                name="dni_tutor"
                value={inscData.dni_tutor || ''}
                onChange={handleDniTutorChange}
                required
                placeholder="Ingrese DNI del tutor"
                style={{ width: "100%", padding: "8px", marginBottom: "15px" }}
              />

              {tutorExistente && (
                <div style={{ backgroundColor: "#e7f5e7", padding: "10px", borderRadius: "5px", marginBottom: "15px" }}>
                  <h4>Tutor encontrado:</h4>
                  <p><strong>Nombre:</strong> {tutorExistente.nombre_tutor} {tutorExistente.apellido_tutor}</p>
                  <p><strong>Email:</strong> {tutorExistente.correo_tutor}</p>
                  <p><strong>Teléfono:</strong> {tutorExistente.telefono_tutor}</p>
                </div>
              )}

              {mostrarFormTutor && !tutorExistente && (
                <div style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px", marginBottom: "15px" }}>
                  <h4>Registrar Nuevo Tutor</h4>
                  <label>Nombre Tutor:</label>
                  <input name="nombre_tutor" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
                  <label>Apellido Tutor:</label>
                  <input name="apellido_tutor" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
                  <label>Teléfono Tutor:</label>
                  <input name="telefono_tutor" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
                  <label>Email Tutor:</label>
                  <input name="correo_tutor" type="email" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
                  <label>Género Tutor:</label>
                  <select name="genero_tutor" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }}>
                    <option value="">Seleccione</option>
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                  </select>
                  <button type="button" onClick={handleCrearTutor} style={{ padding: "10px 20px", backgroundColor: "#2196F3", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                    Registrar Tutor
                  </button>
                </div>
              )}

              <h3>3. Datos del Alumno</h3>
              <label>DNI Alumno:</label>
              <input name="dni_alumno" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
              <label>Nombre Alumno:</label>
              <input name="nombre_alumno" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
              <label>Apellido Alumno:</label>
              <input name="apellido_alumno" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
              <label>Fecha Nacimiento:</label>
              <input name="fecha_nacimiento_alumno" type="date" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }} />
              <label>Género Alumno:</label>
              <select name="genero_alumno" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }}>
                <option value="">Seleccione</option>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
              <label>Observaciones:</label>
              <textarea name="observaciones_alumno" onChange={handleInput} style={{ width: "100%", padding: "8px", marginBottom: "15px", minHeight: "60px" }}></textarea>

              <h3>4. Relación y Procedencia</h3>
              <label>Parentesco:</label>
              <select name="id_parentesco" onChange={handleInput} required style={{ width: "100%", padding: "8px", marginBottom: "10px" }}>
                <option value="">Seleccione parentesco</option>
                {parentescos.map(parentesco => (
                  <option key={parentesco.id_parentesco} value={parentesco.id_parentesco}>
                    {parentesco.parentesco_nombre}
                  </option>
                ))}
              </select>
              <label>Colegio de Procedencia:</label>
              <select name="nro_colegio_procedencia" onChange={handleInput} style={{ width: "100%", padding: "8px", marginBottom: "20px" }}>
                <option value="">Seleccione colegio (opcional)</option>
                {colegios.map(colegio => (
                  <option key={colegio.nro_colegio_procedencia} value={colegio.nro_colegio_procedencia}>
                    {colegio.nombre_colegio_procedencia}
                  </option>
                ))}
              </select>
              <div>
                <button type="submit" style={{ padding: "10px 20px", marginRight: "10px", backgroundColor: "#4CAF50", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Confirmar Inscripción
                </button>
                <button type="button" onClick={cerrarFormulario} style={{ padding: "10px 20px", backgroundColor: "#f44336", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Detalle del Alumno */}
      {showDetalle && alumnoDetalle && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
          overflow: "auto"
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "30px",
            borderRadius: "8px",
            maxWidth: "800px",
            width: "90%",
            maxHeight: "90vh",
            overflow: "auto",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2>Detalle del Alumno</h2>
              <button onClick={cerrarDetalle} style={{
                padding: "5px 10px",
                backgroundColor: "#f44336",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}>✕</button>
            </div>

            {!modoEdicion ? (
              <>
                {/* Información del Alumno */}
                <div style={{ backgroundColor: "#f5f5f5", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
                  <h3 style={{ marginTop: 0, color: "#333", borderBottom: "2px solid #2196F3", paddingBottom: "10px" }}>
                    Información Personal
                  </h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                    <div>
                      <strong>DNI:</strong> {alumnoDetalle.dni_alumno}
                    </div>
                    <div>
                      <strong>Estado:</strong> 
                      <span style={{
                        marginLeft: "10px",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        backgroundColor: alumnoDetalle.estado_alumno === 'Activo' ? '#d4edda' : '#f8d7da',
                        color: alumnoDetalle.estado_alumno === 'Activo' ? '#155724' : '#721c24'
                      }}>
                        {alumnoDetalle.estado_alumno}
                      </span>
                    </div>
                    <div>
                      <strong>Nombre:</strong> {alumnoDetalle.nombre_alumno}
                    </div>
                    <div>
                      <strong>Apellido:</strong> {alumnoDetalle.apellido_alumno}
                    </div>
                    <div>
                      <strong>Fecha de Nacimiento:</strong> {alumnoDetalle.fecha_nacimiento_alumno}
                    </div>
                    <div>
                      <strong>Género:</strong> {alumnoDetalle.genero_alumno === 'M' ? 'Masculino' : 'Femenino'}
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <strong>Grado:</strong> {obtenerNombreGrado(alumnoDetalle.id_grado)}
                    </div>
                    {alumnoDetalle.observaciones_alumno && (
                      <div style={{ gridColumn: "1 / -1" }}>
                        <strong>Observaciones:</strong>
                        <p style={{ marginTop: "5px", padding: "10px", backgroundColor: "white", borderRadius: "4px" }}>
                          {alumnoDetalle.observaciones_alumno}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Información del Tutor */}
                <div style={{ backgroundColor: "#e7f5e7", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
                  <h3 style={{ marginTop: 0, color: "#333", borderBottom: "2px solid #4CAF50", paddingBottom: "10px" }}>
                    Información del Tutor
                  </h3>
                  {(() => {
                    const tutor = obtenerTutor(alumnoDetalle.dni_tutor);
                    return tutor ? (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                        <div>
                          <strong>DNI:</strong> {tutor.dni_tutor}
                        </div>
                        <div>
                          <strong>Nombre Completo:</strong> {tutor.nombre_tutor} {tutor.apellido_tutor}
                        </div>
                        <div>
                          <strong>Teléfono:</strong> {tutor.telefono_tutor}
                        </div>
                        <div>
                          <strong>Email:</strong> {tutor.correo_tutor}
                        </div>
                        <div>
                          <strong>Género:</strong> {tutor.genero_tutor === 'M' ? 'Masculino' : 'Femenino'}
                        </div>
                        <div>
                          <strong>Parentesco:</strong> {obtenerNombreParentesco(alumnoDetalle.id_parentesco)}
                        </div>
                      </div>
                    ) : (
                      <p>No se encontró información del tutor</p>
                    );
                  })()}
                </div>

                {/* Información Adicional */}
                <div style={{ backgroundColor: "#fff3cd", padding: "15px", borderRadius: "5px", marginBottom: "20px" }}>
                  <h3 style={{ marginTop: 0, color: "#333", borderBottom: "2px solid #ff9800", paddingBottom: "10px" }}>
                    Procedencia
                  </h3>
                  <div>
                    <strong>Colegio de Procedencia:</strong> {obtenerNombreColegio(alumnoDetalle.nro_colegio_procedencia)}
                  </div>
                </div>

                {/* Botones de Acción */}
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                  {alumnoDetalle.estado_alumno !== 'Activo' && (
                    <button 
                      onClick={() => handleReactivar(alumnoDetalle.dni_alumno)}
                      style={{ 
                        padding: "10px 20px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                      }}>
                      Reactivar Alumno
                    </button>
                  )}
                  <button 
                    onClick={activarEdicion}
                    style={{ 
                      padding: "10px 20px",
                      backgroundColor: "#2196F3",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}>
                    Modificar Datos
                  </button>
                  <button 
                    onClick={cerrarDetalle}
                    style={{ 
                      padding: "10px 20px",
                      backgroundColor: "#9E9E9E",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}>
                    Cerrar
                  </button>
                </div>
              </>
            ) : (
              /* Modo Edición */
              <form onSubmit={(e) => { e.preventDefault(); guardarCambios(); }}>
                <div style={{ marginBottom: "20px" }}>
                  <h3>Datos del Alumno</h3>
                  <label>DNI Alumno (no editable):</label>
                  <input 
                    value={inscData.dni_alumno} 
                    disabled 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px", backgroundColor: "#e0e0e0" }} 
                  />
                  
                  <label>Nombre:</label>
                  <input 
                    name="nombre_alumno" 
                    value={inscData.nombre_alumno} 
                    onChange={handleInput} 
                    required 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }} 
                  />
                  
                  <label>Apellido:</label>
                  <input 
                    name="apellido_alumno" 
                    value={inscData.apellido_alumno} 
                    onChange={handleInput} 
                    required 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }} 
                  />
                  
                  <label>Fecha Nacimiento:</label>
                  <input 
                    name="fecha_nacimiento_alumno" 
                    type="date" 
                    value={inscData.fecha_nacimiento_alumno} 
                    onChange={handleInput} 
                    required 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }} 
                  />
                  
                  <label>Género:</label>
                  <select 
                    name="genero_alumno" 
                    value={inscData.genero_alumno} 
                    onChange={handleInput} 
                    required 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                  </select>
                  
                  <label>Grado:</label>
                  <select 
                    name="id_grado" 
                    value={inscData.id_grado} 
                    onChange={handleInput} 
                    required 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                  >
                    {grados.map(grado => (
                      <option key={grado.id_grado} value={grado.id_grado}>
                        {grado.nombre_grado}
                      </option>
                    ))}
                  </select>
                  
                  <label>Observaciones:</label>
                  <textarea 
                    name="observaciones_alumno" 
                    value={inscData.observaciones_alumno}
                    onChange={handleInput} 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px", minHeight: "60px" }}
                  />
                  
                  <label>Parentesco con el Tutor:</label>
                  <select 
                    name="id_parentesco" 
                    value={inscData.id_parentesco} 
                    onChange={handleInput} 
                    required 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                  >
                    {parentescos.map(parentesco => (
                      <option key={parentesco.id_parentesco} value={parentesco.id_parentesco}>
                        {parentesco.parentesco_nombre}
                      </option>
                    ))}
                  </select>
                  
                  <label>Colegio de Procedencia:</label>
                  <select 
                    name="nro_colegio_procedencia" 
                    value={inscData.nro_colegio_procedencia || ''} 
                    onChange={handleInput} 
                    style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                  >
                    <option value="">Seleccione colegio (opcional)</option>
                    {colegios.map(colegio => (
                      <option key={colegio.nro_colegio_procedencia} value={colegio.nro_colegio_procedencia}>
                        {colegio.nombre_colegio_procedencia}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                  <button 
                    type="submit"
                    style={{ 
                      padding: "10px 20px",
                      backgroundColor: "#4CAF50",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}>
                    Guardar Cambios
                  </button>
                  <button 
                    type="button"
                    onClick={() => setModoEdicion(false)}
                    style={{ 
                      padding: "10px 20px",
                      backgroundColor: "#9E9E9E",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}>
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}