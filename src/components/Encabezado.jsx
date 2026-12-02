import { Link, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Encabezado() {
  const { perfil } = useAuth()
  const navigate = useNavigate()

  async function manejarCerrarSesion() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <header className="encabezado-principal">
      <a href="#principal" className="saltar-contenido">
        Saltar al contenido principal
      </a>

      <div className="contenedor encabezado-contenido">
        <Link to="/" className="marca-amac" aria-label="Inicio Portal AMAC">
          <span className="marca-amac-siglas">AMAC</span>
          <span className="marca-amac-subtitulo">Bolsa de Trabajo</span>
        </Link>

        <nav aria-label="Navegación principal" className="navegacion-principal">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
          >
            Vacantes
            <br />
            Disponibles
          </NavLink>

          {!perfil && (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Iniciar
                <br />
                Sesión
              </NavLink>
              <NavLink
                to="/registro"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Registrarme
                <br />
                Gratis
              </NavLink>
              <NavLink
                to="/registro-empresa"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Soy
                <br />
                Empresa
              </NavLink>
            </>
          )}

          {perfil?.rol === 'candidato' && (
            <>
              <NavLink
                to="/mis-solicitudes"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Mis
                <br />
                Solicitudes
              </NavLink>
              <NavLink
                to="/perfil"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Mi
                <br />
                Perfil
              </NavLink>
            </>
          )}

          {perfil?.rol === 'empresa' && (
            <>
              <NavLink
                to="/empresa/vacantes"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Mis
                <br />
                Vacantes
              </NavLink>
              <NavLink
                to="/empresa/publicar"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Publicar
                <br />
                Vacante
              </NavLink>
              <NavLink
                to="/empresa/solicitudes"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Solicitudes
                <br />
                Recibidas
              </NavLink>
              <NavLink
                to="/perfil"
                className={({ isActive }) => `nav-link-bloque${isActive ? ' activo' : ''}`}
              >
                Mi
                <br />
                Perfil
              </NavLink>
            </>
          )}

          {perfil && (
            <div className="usuario-sesion-bloque">
              <span className="usuario-nombre">{perfil.nombre}</span>
              <button
                type="button"
                onClick={manejarCerrarSesion}
                className="boton boton--secundario"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}

