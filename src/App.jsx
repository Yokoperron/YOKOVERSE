
import { useState, useEffect } from 'react' // importar useState y useEffect desde React para manejar el estado y los efectos secundarios
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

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
    categoria: 1,
    plataformas: [1],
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





  // Iniciar sesión mediante JWT
  // funcion asincrónica para manejar el inicio de sesión
  const iniciarSesion = async (e) => {
    e.preventDefault()
    setError('')

    try { //Intentar obtener el token de acceso
      const respuesta = await fetch(`${API_URL}/api/token/`, { 
        method: 'POST', //Método POST para enviar las credenciales
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({//Convertir las credenciales a JSON
          username: usuario,
          password: contrasena,
        }),
      })

      const datos = await respuesta.json()//Convertir la respuesta a JSON

      if (!respuesta.ok) {
        throw new Error('Usuario o contraseña incorrectos.')
      }

      setAccessToken(datos.access)

      // Consultar videojuegos utilizando el Access Token
      const catalogo = await fetch(`${API_URL}/api/videojuegos/`, {
        headers: {
          Authorization: `Bearer ${datos.access}`,
        },
      })

      if (!catalogo.ok) {
        throw new Error('No se pudo cargar el catálogo.')
      }

      const lista = await catalogo.json()//Convertir la respuesta a JSON
      setVideojuegos(lista)
      setContrasena('')

    } catch (err) {
      setError(err.message)
      setAccessToken('')
    }
  }



  // Actualizar los campos del formulario
  const manejarCambio = (e) => {
    const { name, value } = e.target

    setNuevoJuego({
      ...nuevoJuego,
      [name]: value,
    })
  }


  // Registrar o actualizar videojuegos mediante POST y PUT
  const registrarJuego = async (e) => {
    e.preventDefault()
    setError('')

    const modoEdicion = Boolean(editandoId)

    try {
      // FormData permite enviar texto e imágenes
      const formulario = new FormData()

      formulario.append('nombre', nuevoJuego.nombre)
      formulario.append('descripcion', nuevoJuego.descripcion)
      formulario.append('precio', nuevoJuego.precio)
      formulario.append('fecha_lanzamiento', nuevoJuego.fecha_lanzamiento)
      formulario.append('categoria', nuevoJuego.categoria)
      formulario.append('disponibilidad', nuevoJuego.disponibilidad)
      formulario.append('activo', nuevoJuego.activo)

      nuevoJuego.plataformas.forEach((id) => {
        formulario.append('plataformas', id)
      })

      if (nuevoJuego.imagen) {
        formulario.append('imagen', nuevoJuego.imagen)
      }

      const respuesta = await fetch(
        modoEdicion
          ? `${API_URL}/api/videojuegos/${editandoId}/`
          : `${API_URL}/api/videojuegos/`,
        {
          method: modoEdicion ? 'PUT' : 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          body: formulario,
        }
      )

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error('No se pudo guardar el videojuego.')
      }

      if (modoEdicion) {
        // Reemplaza el videojuego actualizado en la lista
        setVideojuegos((anteriores) =>
          anteriores.map((juego) =>
            juego.id === editandoId ? datos : juego
          )
        )
        alert('¡Videojuego actualizado correctamente!')
      } else {
        // Agrega el nuevo videojuego a la lista
        setVideojuegos((anteriores) => [...anteriores, datos])
        alert('¡Videojuego registrado correctamente!')
      }

      setNuevoJuego({
        nombre: '',
        descripcion: '',
        precio: '',
        fecha_lanzamiento: '',
        categoria: 1,
        plataformas: [1],
        disponibilidad: 'MULTIPLATAFORMA',
        activo: true,
        imagen: null,
      })

      setEditandoId(null)

    } catch (err) {
      setError(err.message)
    }
  }


  // Cargar los datos del videojuego en el formulario
  const prepararEdicion = (juego) => {
    setEditandoId(juego.id)
    setMostrarFormulario(true)

    setNuevoJuego({
      nombre: juego.nombre,
      descripcion: juego.descripcion,
      precio: juego.precio,
      fecha_lanzamiento: juego.fecha_lanzamiento,
      categoria: juego.categoria,
      plataformas: juego.plataformas,
      disponibilidad: juego.disponibilidad,
      activo: juego.activo,
      imagen: null,// No se carga la imagen en el formulario para evitar problemas de seguridad
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }


  
  // Eliminar un videojuego mediante DELETE
  const eliminarJuego = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de eliminar este videojuego?'
    )

    if (!confirmar) return

    try {
      const respuesta = await fetch(
        `${API_URL}/api/videojuegos/${id}/`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      if (!respuesta.ok) {
        throw new Error('No se pudo eliminar el videojuego.')
      }

      setVideojuegos(
        videojuegos.filter((juego) => juego.id !== id)
      )

      alert('¡Videojuego eliminado correctamente!')

    } catch (err) {
      setError(err.message)
    }
  }



  // Cargar el catálogo de videojuegos
  const cargarCatalogo = async () => {
    try {
      const respuesta = await fetch(`${API_URL}/api/videojuegos/`)
      const datos = await respuesta.json()
      setVideojuegos(datos)
    } catch (error) {
      setError('No se pudo cargar el catálogo.')
    }
  }

// Cargar categorías y plataformas para los filtros
  const cargarFiltros = async () => {
    try {
      const respuestaCategorias = await fetch(`${API_URL}/api/categorias/`)
      const respuestaPlataformas = await fetch(`${API_URL}/api/plataformas/`)

      const datosCategorias = await respuestaCategorias.json()
      const datosPlataformas = await respuestaPlataformas.json()

      setCategorias(datosCategorias)
      setPlataformas(datosPlataformas)

    } catch (err) {
      setError('No se pudieron cargar los filtros.')
    }
  }


  // Ejecutar al abrir la aplicación
  useEffect(() => {
    cargarCatalogo()
    cargarFiltros()
  }, [])



  // Cerrar sesión
  const cerrarSesion = () => {
  setAccessToken('')
  setUsuario('')
  setContrasena('')
  setError('')
  setMostrarLogin(false)}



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
                            categoria: 1,
                            plataformas: [1],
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
