
import { useState, useEffect } from 'react' // importar useState y useEffect desde React para manejar el estado y los efectos secundarios
import './App.css'

// En Render se usa VITE_API_URL; en local se utiliza Django en localhost.
const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

function App() {
  const [usuario, setUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [videojuegos, setVideojuegos] = useState([])
  const [error, setError] = useState('')
  const [mostrarLogin, setMostrarLogin] = useState(false)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)

  // Datos del formulario para registrar videojuegos
  const [nuevoJuego, setNuevoJuego] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    fecha_lanzamiento: '',
    categoria: '',
    plataformas: [],
    disponibilidad: 'MULTIPLATAFORMA',
    activo: true,
    imagen: null,
  })
  // ID del videojuego que estamos editando
  const [editandoId, setEditandoId] = useState(null)
  const [categorias, setCategorias] = useState([])
  const [plataformas, setPlataformas] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('')
  const [filtroPlataforma, setFiltroPlataforma] = useState('')





  // Inicia sesión, recibe el token JWT y carga el catálogo privado.
  const iniciarSesion = async (e) => {
    e.preventDefault()// Evita que el formulario recargue la página
    setError('')// Limpia cualquier error previo

    try {// Intenta iniciar sesión con el usuario y contraseña proporcionados
      const respuesta = await fetch(`${API_URL}/api/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usuario, password: contrasena }),
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.detail || 'Usuario o contraseña incorrectos.')
      }

      setAccessToken(datos.access)
      await cargarCatalogo(datos.access)
      setContrasena('')
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor.')
      setAccessToken('')
    }
  }



  // Actualiza el estado del formulario cuando el usuario cambia un campo.
  const manejarCambio = (e) => {
    const { name, value } = e.target
    setNuevoJuego((anterior) => ({ ...anterior, [name]: value }))
  }





  // Envía los datos del formulario al servidor para registrar o actualizar un videojuego.
  const registrarJuego = async (e) => {
    e.preventDefault()
    setError('')

    if (!accessToken) {
      setError('Debes iniciar sesión nuevamente.')
      return
    }

    try {
      const formulario = new FormData()// formulario para enviar datos y archivos al servidor
      formulario.append('nombre', nuevoJuego.nombre)
      formulario.append('descripcion', nuevoJuego.descripcion)
      formulario.append('precio', nuevoJuego.precio)
      formulario.append('fecha_lanzamiento', nuevoJuego.fecha_lanzamiento)
      formulario.append('categoria', nuevoJuego.categoria)
      formulario.append('disponibilidad', nuevoJuego.disponibilidad)
      formulario.append('activo', nuevoJuego.activo)

      nuevoJuego.plataformas.forEach((id) => formulario.append('plataformas', id))
      if (nuevoJuego.imagen) formulario.append('imagen', nuevoJuego.imagen)

      const url = editandoId //decide si es una actualización (PUT) o un registro nuevo (POST)
        ? `${API_URL}/api/videojuegos/${editandoId}/`
        : `${API_URL}/api/videojuegos/`

      const respuesta = await fetch(url, {
        method: editandoId ? 'PUT' : 'POST', //se envia una solicitud PUT si se está editando, de lo contrario se envía una solicitud POST
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formulario,
      })

      // Maneja la respuesta del servidor, mostrando errores si los hay.

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        const detalle = typeof datos === 'object'
          ? Object.entries(datos).map(([campo, mensaje]) => `${campo}: ${Array.isArray(mensaje) ? mensaje.join(', ') : mensaje}`).join(' | ')
          : ''
        throw new Error(detalle || `Error del servidor (${respuesta.status}).`)
      }

      if (editandoId) {// Si se está editando, actualiza la lista de videojuegos en el estado
        setVideojuegos((lista) => lista.map((juego) => juego.id === editandoId ? datos : juego))
        alert('¡Videojuego actualizado correctamente!')
      } else {
        setVideojuegos((lista) => [...lista, datos])
        alert('¡Videojuego registrado correctamente!')
      }

      setNuevoJuego({
        nombre: '',
        descripcion: '',
        precio: '',
        fecha_lanzamiento: '',
        categoria: categorias[0]?.id ?? '',
        plataformas: plataformas.length ? [plataformas[0].id] : [],
        disponibilidad: 'MULTIPLATAFORMA',
        activo: true,
        imagen: null,
      })
      setEditandoId(null)
      setMostrarFormulario(false)
    } catch (err) {
      setError(err.message || 'No se pudo guardar el videojuego.')
    }
  }





  // Copia los datos de un videojuego al formulario para editarlo.
  const prepararEdicion = (juego) => {
    setEditandoId(juego.id)
    setMostrarFormulario(true)
    setError('')
    setNuevoJuego({
      nombre: juego.nombre || '',
      descripcion: juego.descripcion || '',
      precio: juego.precio || '',
      fecha_lanzamiento: juego.fecha_lanzamiento || '',
      categoria: juego.categoria ?? '',
      plataformas: juego.plataformas || [],
      disponibilidad: juego.disponibilidad || 'MULTIPLATAFORMA',
      activo: juego.activo,
      imagen: null,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }



  // Elimina un videojuego y lo quita del catálogo cuando el servidor confirma.
  const eliminarJuego = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este videojuego?')) return

    try {
      const respuesta = await fetch(`${API_URL}/api/videojuegos/${id}/`, { // Envía una solicitud DELETE al servidor para eliminar el videojuego
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!respuesta.ok) throw new Error(`No se pudo eliminar (error ${respuesta.status}).`)

      setVideojuegos((lista) => lista.filter((juego) => juego.id !== id))
      alert('¡Videojuego eliminado correctamente!')
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el videojuego.')
    }
  }





  // Carga el catálogo de videojuegos desde el servidor, usando el token si está disponible.
  const cargarCatalogo = async (token = '') => {
    try {
      const respuesta = await fetch(`${API_URL}/api/videojuegos/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!respuesta.ok) throw new Error(`Error al cargar catálogo (${respuesta.status}).`)
      const datos = await respuesta.json()
      setVideojuegos(Array.isArray(datos) ? datos : [])
    } catch (err) {
      setError(err.message || 'No se pudo cargar el catálogo.')
    }
  }





  // Obtiene categorías y plataformas desde la base de datos que usa el servidor.
  const cargarFiltros = async () => {
    try {
      const [respuestaCategorias, respuestaPlataformas] = await Promise.all([
        fetch(`${API_URL}/api/categorias/`),
        fetch(`${API_URL}/api/plataformas/`),
      ])
      if (!respuestaCategorias.ok || !respuestaPlataformas.ok) {
        throw new Error('No se pudieron cargar categorías y plataformas.')
      }

      const [datosCategorias, datosPlataformas] = await Promise.all([
        respuestaCategorias.json(),
        respuestaPlataformas.json(),
      ])
      setCategorias(datosCategorias)
      setPlataformas(datosPlataformas)

      // Usa IDs reales de la base de datos; evita asumir que siempre existe el ID 1.
      setNuevoJuego((anterior) => ({
        ...anterior,
        categoria: anterior.categoria || datosCategorias[0]?.id || '',
        plataformas: anterior.plataformas.length
          ? anterior.plataformas
          : (datosPlataformas.length ? [datosPlataformas[0].id] : []),
      }))
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los filtros.')
    }
  }




  // Al abrir la página, carga videojuegos, categorías y plataformas.
  useEffect(() => {
    cargarCatalogo()
    cargarFiltros()
  }, [])



  // Cierra la sesión y vuelve a mostrar el catálogo público.
  const cerrarSesion = () => {
    setAccessToken('')
    setUsuario('')
    setContrasena('')
    setError('')
    setMostrarLogin(false)
    cargarCatalogo()
  }



  // Filtrar videojuegos por nombre, categoría y plataforma
  const videojuegosFiltrados = videojuegos.filter((juego) => {
    const coincideNombre = juego.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase())

    const coincideCategoria =
      filtroCategoria === '' ||
      String(juego.categoria) === filtroCategoria

    const coincidePlataforma =
      filtroPlataforma === '' ||
      juego.plataformas.some(
        (id) => String(id) === filtroPlataforma
      )

    return coincideNombre && coincideCategoria && coincidePlataforma
  })







  return (
    <main className="app">

      <nav className="navbar">
        <h1>YOKO<span>VERSE</span></h1>
        <span className="nav-label">LOS JUEGOS MAS ESPERADOS AQUI</span>
      </nav>

      {mostrarLogin && !accessToken ? (
        <section className="login-container">
          <div className="login-card">
            <h2>Iniciar sesión</h2>
            <p>Ingresa a tu cuenta para explorar el catálogo.</p>

            <form onSubmit={iniciarSesion}>
              <label>Usuario</label>
              <input
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required
              />

              <label>Contraseña</label>
              <input
                type="password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
              />

              {error && <p>{error}</p>}

              <button type="submit">ENTRAR</button>

              <button
                type="button"
                onClick={() => setMostrarLogin(false)}
              >
                Volver al catálogo
              </button>
            </form>
          </div>
        </section>
      ) : (
        <section className="catalog-container">

          <div className="catalog-header">
            <div>
              <h2>Catálogo de videojuegos</h2>
              <p>
                {accessToken
                  ? `Bienvenido, ${usuario}`
                  : 'Explora nuestro catálogo'}
              </p>
            </div>

            {accessToken ? (
              <button onClick={cerrarSesion}>Cerrar sesión</button>
            ) : (
              <button onClick={() => setMostrarLogin(true)}>
                Iniciar sesión
              </button>
            )}
          </div>

          {/* BUSCADOR Y FILTROS */}
          <div className="filters-container">

            <input
              type="text"
              placeholder="Buscar videojuego por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />

            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
            >
              <option value="">Todos los géneros</option>

              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>

            <select
              value={filtroPlataforma}
              onChange={(e) => setFiltroPlataforma(e.target.value)}
            >
              <option value="">Todas las plataformas</option>

              {plataformas.map((plataforma) => (
                <option key={plataforma.id} value={plataforma.id}>
                  {plataforma.nombre}
                </option>
              ))}
            </select>

          </div>

          {/* FORMULARIO DE ADMINISTRACIÓN */}
          {accessToken && (
            <div>
              <button
                type="button"
                onClick={() => setMostrarFormulario(!mostrarFormulario)}
              >
                {mostrarFormulario ? 'Cerrar formulario' : '+ Registrar videojuego'}
              </button>

              {mostrarFormulario && (
                <div className="form-container">
                  <h2>
                    {editandoId ? 'Editar videojuego' : 'Registrar videojuego'}
                  </h2>

                  <form onSubmit={registrarJuego}>
                    <input
                      type="text"
                      name="nombre"
                      placeholder="Nombre"
                      value={nuevoJuego.nombre}
                      onChange={manejarCambio}
                      required
                    />

                    <textarea
                      name="descripcion"
                      placeholder="Descripción"
                      value={nuevoJuego.descripcion}
                      onChange={manejarCambio}
                      required
                    />

                    <input
                      type="number"
                      name="precio"
                      placeholder="Precio"
                      value={nuevoJuego.precio}
                      onChange={manejarCambio}
                      required
                    />

                    <label>Fecha de lanzamiento</label>
                    <input
                      type="date"
                      name="fecha_lanzamiento"
                      value={nuevoJuego.fecha_lanzamiento}
                      onChange={manejarCambio}
                      required
                    />

                    <label>Imagen</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setNuevoJuego({
                          ...nuevoJuego,
                          imagen: e.target.files[0]
                        })
                      }}
                    />

                    <label>Categoría</label>
                    <select name="categoria" value={nuevoJuego.categoria} onChange={manejarCambio} required>
                      <option value="">Selecciona una categoría</option>
                      {categorias.map((categoria) => (
                        <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                      ))}
                    </select>

                    <label>Plataforma</label>
                    <select
                      value={nuevoJuego.plataformas[0] ?? ''}
                      onChange={(e) => setNuevoJuego((anterior) => ({
                        ...anterior,
                        plataformas: e.target.value ? [Number(e.target.value)] : [],
                      }))}
                      required
                    >
                      <option value="">Selecciona una plataforma</option>
                      {plataformas.map((plataforma) => (
                        <option key={plataforma.id} value={plataforma.id}>{plataforma.nombre}</option>
                      ))}
                    </select>

                    <label>Disponibilidad</label>
                    <select
                      name="disponibilidad"
                      value={nuevoJuego.disponibilidad}
                      onChange={manejarCambio}
                    >
                      <option value="MULTIPLATAFORMA">Multiplataforma</option>
                      <option value="EXCLUSIVO_CONSOLA">Exclusivo de consola</option>
                      <option value="EXCLUSIVO_TOTAL">Exclusivo total</option>
                    </select>

                    {error && <p className="error-message">{error}</p>}

                    <button type="submit">
                      {editandoId ? 'GUARDAR CAMBIOS' : 'REGISTRAR VIDEOJUEGO'}
                    </button>

                    {editandoId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditandoId(null)
                          setNuevoJuego({
                            nombre: '',
                            descripcion: '',
                            precio: '',
                            fecha_lanzamiento: '',
                            categoria: categorias[0]?.id ?? '',
                            plataformas: plataformas.length ? [plataformas[0].id] : [],
                            disponibilidad: 'MULTIPLATAFORMA',
                            activo: true,
                            imagen: null
                          })
                        }}
                      >
                        CANCELAR
                      </button>
                    )}
                  </form>
                </div>
              )}
            </div>
          )}

          {error && !mostrarLogin && <p className="error-message">{error}</p>}

          {/* CATÁLOGO DE VIDEOJUEGOS */}
          <div className="game-grid">

            {videojuegosFiltrados.length > 0 ? (
              videojuegosFiltrados.map((juego) => (
                <article className="game-card" key={juego.id}>

                  {juego.imagen ? (
                    <img
                      src={
                        juego.imagen.startsWith('http')
                          ? juego.imagen
                          : `${API_URL}${juego.imagen}`
                      }
                      alt={juego.nombre}
                    />
                  ) : (
                    <div className="game-placeholder">Y</div>
                  )}

                  
                  <div className="game-info">
                    <h3>{juego.nombre}</h3>

                    <div className="game-details">
                      <span>
                        {categorias.find(c => c.id === juego.categoria)?.nombre || 'Sin género'}
                      </span>
                      {' · '}
                      <span>
                        {plataformas
                          .filter(p => juego.plataformas?.includes(p.id))
                          .map(p => p.nombre)
                          .join(', ') || 'Sin plataforma'}
                      </span>
                    </div>

                    <p>{juego.descripcion}</p>

                    <p className="game-date">
                      Lanzamiento: {juego.fecha_lanzamiento
                        ? juego.fecha_lanzamiento.split('-').reverse().join('/')
                        : 'Sin fecha'}
                    </p>

                    <strong>
                      ${Number(juego.precio).toLocaleString('es-CL')}
                    </strong>

                    {accessToken && (
                      <div className="game-actions">
                        <button onClick={() => prepararEdicion(juego)}>
                          EDITAR
                        </button>

                        <button onClick={() => eliminarJuego(juego.id)}>
                          ELIMINAR
                        </button>
                      </div>
                    )}
                  </div>


                </article>
              ))
            ) : (
              <p className="no-results">
                No se encontraron videojuegos.
              </p>
            )}

          </div>

        </section>
      )}

    </main>
  )


}

export default App
