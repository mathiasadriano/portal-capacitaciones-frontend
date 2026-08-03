import { useEffect, useState } from 'react'

function App() {
  const [cursos, setCursos] = useState([])
  
  // Usamos un solo estado para los datos del formulario
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    categoria: '',
    activo: true
  })

  // Nuevo estado para saber si estamos editando y qué ID estamos editando
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    fetch('http://localhost:8080/api/cursos')
      .then(response => response.json())
      .then(data => setCursos(data))
      .catch(error => console.error("Error al cargar los cursos:", error))
  }, [])

  // Función unificada para CREAR (POST) o ACTUALIZAR (PUT)
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editId) {
      // Si hay un editId, significa que estamos ACTUALIZANDO
      fetch(`http://localhost:8080/api/cursos/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
        .then(response => response.json())
        .then(cursoActualizado => {
          // Actualizamos la lista reemplazando el curso viejo con el nuevo
          setCursos(cursos.map(curso => curso.id === editId ? cursoActualizado : curso))
          limpiarFormulario()
        })
        .catch(error => console.error("Error al actualizar:", error))
    } else {
      // Si NO hay editId, estamos CREANDO
      fetch('http://localhost:8080/api/cursos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
        .then(response => response.json())
        .then(nuevoCurso => {
          setCursos([...cursos, nuevoCurso])
          limpiarFormulario()
        })
        .catch(error => console.error("Error al crear:", error))
    }
  }

  // Prepara el formulario con los datos del curso a editar
  const handleEditar = (curso) => {
    setFormData({
      titulo: curso.titulo,
      descripcion: curso.descripcion,
      categoria: curso.categoria,
      activo: curso.activo
    })
    setEditId(curso.id)
    window.scrollTo({ top: 0, behavior: 'smooth' }) // Sube la pantalla suavemente al formulario
  }

  const handleEliminar = (id) => {
    fetch(`http://localhost:8080/api/cursos/${id}`, {
      method: 'DELETE',
    })
      .then(() => {
        setCursos(cursos.filter(curso => curso.id !== id))
        // Si borramos el curso que estábamos editando, limpiamos el formulario
        if (editId === id) limpiarFormulario()
      })
      .catch(error => console.error("Error al eliminar:", error))
  }

  const limpiarFormulario = () => {
    setFormData({ titulo: '', descripcion: '', categoria: '', activo: true })
    setEditId(null)
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 text-slate-800">
      <div className="max-w-6xl mx-auto">
        
        {/* --- HEADER --- */}
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-indigo-600 tracking-tight">Portal de Capacitaciones</h1>
          <p className="text-slate-500 mt-2">Gestiona el catálogo de cursos de la plataforma</p>
        </header>
        
        {/* --- FORMULARIO --- */}
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-200 mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
              {editId ? '✏️ Editar Curso' : '✨ Agregar Nuevo Curso'}
            </h2>
            {editId && (
              <button 
                onClick={limpiarFormulario}
                className="text-sm text-slate-500 hover:text-slate-700 underline"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Título del curso</label>
              <input 
                type="text" 
                required
                className="w-full rounded-lg border-slate-300 shadow-sm border p-2.5 focus:border-indigo-500 focus:ring-indigo-500 transition-colors"
                value={formData.titulo}
                onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                placeholder="Ej. Diseño UI/UX Básico"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Descripción</label>
              <textarea 
                required
                rows="3"
                className="w-full rounded-lg border-slate-300 shadow-sm border p-2.5 focus:border-indigo-500 focus:ring-indigo-500 transition-colors resize-none"
                value={formData.descripcion}
                onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                placeholder="Detalles sobre lo que los estudiantes aprenderán..."
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-5">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Categoría</label>
                <input 
                  type="text" 
                  required
                  className="w-full rounded-lg border-slate-300 shadow-sm border p-2.5 focus:border-indigo-500 focus:ring-indigo-500 transition-colors"
                  value={formData.categoria}
                  onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                  placeholder="Ej. Diseño"
                />
              </div>
              <div className="flex items-center mt-6 sm:mt-7 bg-slate-50 px-4 rounded-lg border border-slate-200">
                <input 
                  type="checkbox" 
                  id="estado-curso"
                  className="h-5 w-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  checked={formData.activo}
                  onChange={(e) => setFormData({...formData, activo: e.target.checked})}
                />
                <label htmlFor="estado-curso" className="ml-3 block text-sm font-medium text-slate-700 cursor-pointer">
                  Curso Activo
                </label>
              </div>
            </div>
            <button 
              type="submit" 
              className={`w-full font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-[1.01] ${
                editId 
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-200' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'
              }`}
            >
              {editId ? 'Actualizar Cambios' : 'Guardar Curso'}
            </button>
          </form>
        </div>

        {/* --- GRID DE CURSOS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cursos.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200 border-dashed">
              <p className="text-slate-500 text-lg">Aún no hay cursos registrados.</p>
            </div>
          ) : (
            cursos.map(curso => (
              <div key={curso.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
                      {curso.categoria}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${curso.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {curso.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2 leading-tight">{curso.titulo}</h3>
                  <p className="text-slate-600 text-sm mb-6 line-clamp-3">{curso.descripcion}</p>
                </div>
                
                {/* BOTONES DE ACCIÓN */}
                <div className="flex gap-3 mt-auto pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => handleEditar(curso)}
                    className="flex-1 bg-amber-50 text-amber-700 font-semibold py-2 px-4 rounded-xl hover:bg-amber-100 transition-colors text-sm"
                  >
                    Editar
                  </button>
                  <button 
                    onClick={() => handleEliminar(curso.id)}
                    className="flex-1 bg-rose-50 text-rose-600 font-semibold py-2 px-4 rounded-xl hover:bg-rose-100 transition-colors text-sm"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  )
}

export default App