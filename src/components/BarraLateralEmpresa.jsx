import { Link, NavLink } from 'react-router-dom'

const claseEnlace = ({ isActive }) =>
  `panel-sidebar-enlace${isActive ? ' panel-sidebar-enlace--activo' : ''}`

export default function BarraLateralEmpresa() {
  return (
    <aside>
      <nav className="panel-sidebar" aria-label="Navegación del Panel de Empresa">
        <NavLink to="/empresa/vacantes" className={claseEnlace}>
          <span className="material-symbols-outlined">work</span> Vacantes Empresa
        </NavLink>
        <NavLink to="/empresa/publicar" className={claseEnlace}>
          <span className="material-symbols-outlined">post_add</span> Publicar Vacante
        </NavLink>
        <NavLink to="/empresa/solicitudes" className={claseEnlace}>
          <span className="material-symbols-outlined">people</span> Candidatos
        </NavLink>
        <Link to="/" className="panel-sidebar-enlace">
          <span className="material-symbols-outlined">search</span> Ver Portal Público
        </Link>

        <div className="panel-sidebar-soporte">
          <h3 className="panel-sidebar-soporte-titulo">
            <span className="material-symbols-outlined">support_agent</span> Soporte AMAC 24/7
          </h3>
          <p className="panel-sidebar-soporte-desc">Ayuda técnica gratuita</p>
        </div>
      </nav>
    </aside>
  )
}
