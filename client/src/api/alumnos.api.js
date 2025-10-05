import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/secretarios/api/";

// Parámetro token opcional para autenticación
function getHeaders(token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

// Instancia de axios con url base
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export const getAlumnosActivos = (token) =>
  api.get('alumnos/activos/', { headers: getHeaders(token) }).then(res => res.data);

export const getAlumnos = (token) =>
  api.get('alumnos/', { headers: getHeaders(token) }).then(res => res.data);

export const getAlumno = (dni, token) =>
  api.get(`alumnos/${dni}/`, { headers: getHeaders(token) }).then(res => res.data);

export const crearAlumno = (data, token) =>
  api.post('alumnos/', data, { headers: getHeaders(token) }).then(res => res.data);

export const modificarAlumno = (dni, data, token) =>
  api.patch(`alumnos/${dni}/`, data, { headers: getHeaders(token) }).then(res => res.data);

export const eliminarAlumno = (dni, token) =>
  api.delete(`alumnos/${dni}/`, { headers: getHeaders(token) }).then(res => res.status === 204);

export const desactivarAlumno = (dni, token) =>
  api.patch(`alumnos/${dni}/desactivar/`, {}, { headers: getHeaders(token) }).then(res => res.data);

export const reactivarAlumno = (dni, token) =>
  api.patch(`alumnos/${dni}/reactivar/`, {}, { headers: getHeaders(token) }).then(res => res.data);

export const inscribirAlumno = (data, token) =>
  api.post('alumnos/inscribir/', data, { headers: getHeaders(token) }).then(res => res.data);

// --- Tutores ---
export const getTutoresActivos = (token) =>
  api.get('tutores/activos/', { headers: getHeaders(token) }).then(res => res.data);

export const getTutores = (token) =>
  api.get('tutores/', { headers: getHeaders(token) }).then(res => res.data);

export const getTutor = (dni, token) =>
  api.get(`tutores/${dni}/`, { headers: getHeaders(token) }).then(res => res.data);

export const crearTutor = (data, token) =>
  api.post('tutores/', data, { headers: getHeaders(token) }).then(res => res.data);

export const modificarTutor = (dni, data, token) =>
  api.patch(`tutores/${dni}/`, data, { headers: getHeaders(token) }).then(res => res.data);

export const eliminarTutor = (dni, token) =>
  api.delete(`tutores/${dni}/`, { headers: getHeaders(token) }).then(res => res.status === 204);

export const desactivarTutor = (dni, token) =>
  api.patch(`tutores/${dni}/desactivar/`, {}, { headers: getHeaders(token) }).then(res => res.data);

export const reactivarTutor = (dni, token) =>
  api.patch(`tutores/${dni}/reactivar/`, {}, { headers: getHeaders(token) }).then(res => res.data);

// --- Grados ---
export const getGrados = (token) =>
  api.get('grados/', { headers: getHeaders(token) }).then(res => res.data);

export const getAsientosDisponibles = (id_grado, token) =>
  api.get(`grados/${id_grado}/asientos/`, { headers: getHeaders(token) }).then(res => res.data);

// --- Parentescos ---
export const getParentescos = (token) =>
  api.get('parentescos/', { headers: getHeaders(token) }).then(res => res.data);

// --- Colegios ---
export const getColegios = (token) =>
  api.get('colegiosprocedencia/', { headers: getHeaders(token) }).then(res => res.data);

