import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const HORARIOS = ['Matutino', 'Vespertino', 'Medio tiempo', 'Fines de semana']
const CATEGORIAS = [
  'Administración y Contabilidad',
  'Atención al Cliente',
  'Educación y Tutorías',
  'Comercio y Ventas',
]

export default function PublicarVacante() {
  const { sesion, perfil } = useAuth()
  const navigate = useNavigate()

  const [titulo, setTitulo] = useState('')
  const [sueldo, setSueldo] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [horario, setHorario] = useState('')
  const [categoria, setCategoria] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [requisitos, setRequisitos] = useState('')
  const [prestaciones, setPrestaciones] = useState('')
  const [aceptaTelefono, setAceptaTelefono] = useState(false)
  const [telefonoContacto, setTelefonoContacto] = useState('')

  const [errorMsg, setErrorMsg] = useState('')
  const [cargando, setCargando] = useState(false)

  async function manejarPublicacion(e) {
    e.preventDefault()
    setErrorMsg('')

    if (!sesion) return

    const sueldoNumerico = Number(sueldo)
    if (isNaN(sueldoNumerico) || sueldoNumerico <= 0) {
      setErrorMsg('El sueldo mensual debe ser un número mayor a 0.')
      return
    }

    if (aceptaTelefono && !telefonoContacto.trim()) {
      setErrorMsg('Ingrese el teléfono de contacto o desmarque la opción de llamadas.')
      return
    }

    setCargando(true)

    const { error } = await supabase.from('vacantes').insert({
      empresa_id: sesion.user.id,
      titulo: titulo.trim(),
      sueldo: sueldoNumerico,
      ubicacion: ubicacion.trim(),
      horario,
      categoria,
      descripcion: descripcion.trim(),
      requisitos: requisitos.trim(),
      prestaciones: prestaciones.trim(),
      telefono_contacto: aceptaTelefono ? telefonoContacto.trim() : null,
    })

    if (error) {
      setErrorMsg('Ocurrió un error al publicar la vacante: ' + error.message)
      setCargando(false)
      return
    }

    navigate('/empresa/vacantes')
  }

  return (
    <div className="layout-panel-empresa">
      <aside>
        <nav className="panel-sidebar" aria-label="Navegación del Panel de Empresa">
          <NavLink
            to="/empresa/vacantes"
            className={({ isActive }) =>
              `panel-sidebar-enlace${isActive ? ' panel-sidebar-enlace--activo' : ''}`
            }
          >
            <span className="material-symbols-outlined">work</span> Vacantes Empresa
          </NavLink>
          <NavLink
            to="/empresa/publicar"
            className={({ isActive }) =>
              `panel-sidebar-enlace${isActive ? ' panel-sidebar-enlace--activo' : ''}`
            }
          >
            <span className="material-symbols-outlined">post_add</span> Publicar Vacante
          </NavLink>
          <NavLink
            to="/empresa/solicitudes"
            className={({ isActive }) =>
              `panel-sidebar-enlace${isActive ? ' panel-sidebar-enlace--activo' : ''}`
            }
          >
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

      <section>
        <div className="panel-empresa-header">
          <div>
            <span className="tag-aliados tag-aliados--margen">PORTAL CORPORATIVO INCLUSIVO AMAC</span>
            <h1 className="panel-titulo panel-titulo--grande">Publicar Nueva Vacante</h1>
            <p className="panel-desc">
              Empresa: <strong>{perfil?.nombre}</strong>
            </p>
          </div>
          <Link to="/empresa/vacantes" className="boton boton--outline btn-auto">
            <span className="material-symbols-outlined">arrow_back</span> Volver a Mis Vacantes
          </Link>
        </div>

        <div className="tarjeta">
          <p className="login-desc">
            Complete todos los datos con claridad. Las vacantes publicadas aparecen de inmediato en
            la bolsa de trabajo para los adultos mayores.
          </p>

          {errorMsg && (
            <div role="alert" className="solicitud-nota solicitud-nota--roja">
              <span className="material-symbols-outlined solicitud-nota-icono--rojo">error</span>
              <p>
                <strong>{errorMsg}</strong>
              </p>
            </div>
          )}

          <form onSubmit={manejarPublicacion}>
            <div className="campo-formulario">
              <label htmlFor="titulo_vacante">
                Título del puesto <span className="login-requerido">*</span>
              </label>
              <input
                type="text"
                id="titulo_vacante"
                className="input-simple"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Asesor de Atención a Clientes en Sucursal"
              />
            </div>

            <div className="grid-form-2-col">
              <div className="campo-formulario">
                <label htmlFor="categoria_vacante">
                  Categoría <span className="login-requerido">*</span>
                </label>
                <select
                  id="categoria_vacante"
                  className="input-simple"
                  required
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  <option value="" disabled>
                    Seleccione una categoría...
                  </option>
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo-formulario">
                <label htmlFor="horario_vacante">
                  Horario laboral <span className="login-requerido">*</span>
                </label>
                <select
                  id="horario_vacante"
                  className="input-simple"
                  required
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                >
                  <option value="" disabled>
                    Seleccione un horario...
                  </option>
                  {HORARIOS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-form-2-col">
              <div className="campo-formulario">
                <label htmlFor="sueldo_vacante">
                  Sueldo mensual neto (MXN) <span className="login-requerido">*</span>
                </label>
                <input
                  type="number"
                  id="sueldo_vacante"
                  className="input-simple"
                  min={1}
                  step="any"
                  required
                  value={sueldo}
                  onChange={(e) => setSueldo(e.target.value)}
                  placeholder="Ej. 8500"
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="ubicacion_vacante">
                  Ubicación (Colonia, Municipio / Ciudad) <span className="login-requerido">*</span>
                </label>
                <input
                  type="text"
                  id="ubicacion_vacante"
                  className="input-simple"
                  required
                  value={ubicacion}
                  onChange={(e) => setUbicacion(e.target.value)}
                  placeholder="Ej. Col. Centro, Monterrey, N.L."
                />
              </div>
            </div>

            <div className="campo-formulario">
              <label htmlFor="descripcion_vacante">
                Descripción de actividades <span className="login-requerido">*</span>
              </label>
              <textarea
                id="descripcion_vacante"
                className="input-simple"
                required
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Explique de forma sencilla qué actividades realizará la persona en su día a día..."
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="requisitos_vacante">
                Requisitos del puesto <span className="login-requerido">*</span>
              </label>
              <textarea
                id="requisitos_vacante"
                className="input-simple"
                required
                value={requisitos}
                onChange={(e) => setRequisitos(e.target.value)}
                placeholder="Ej. Gusto por el trato amable, disponibilidad de horario, sin límite de edad..."
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="prestaciones_vacante">
                Prestaciones y beneficios <span className="login-requerido">*</span>
              </label>
              <textarea
                id="prestaciones_vacante"
                className="input-simple"
                required
                value={prestaciones}
                onChange={(e) => setPrestaciones(e.target.value)}
                placeholder="Ej. Prestaciones de ley, bono de puntualidad, vales de despensa, descanso en fin de semana..."
              />
            </div>

            <div className="caja-politicas">
              <input
                type="checkbox"
                id="acepta_telefono"
                className="checkbox-custom"
                checked={aceptaTelefono}
                onChange={(e) => {
                  setAceptaTelefono(e.target.checked)
                  if (!e.target.checked) setTelefonoContacto('')
                }}
              />
              <label htmlFor="acepta_telefono" className="checkbox-label">
                <strong>Permitir postulaciones por llamada telefónica</strong> (si lo deja sin
                marcar, los candidatos solo podrán postularse mediante la plataforma).
              </label>
            </div>

            {aceptaTelefono && (
              <div className="campo-formulario">
                <label htmlFor="telefono_contacto_vacante">
                  Teléfono directo para recibir llamadas de candidatos{' '}
                  <span className="login-requerido">*</span>
                </label>
                <input
                  type="tel"
                  id="telefono_contacto_vacante"
                  className="input-simple"
                  required={aceptaTelefono}
                  value={telefonoContacto}
                  onChange={(e) => setTelefonoContacto(e.target.value)}
                  placeholder="Ej. 8112345678"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="boton boton--naranja login-btn-grande"
            >
              {cargando ? 'Publicando vacante...' : 'Publicar Vacante Ahora'}{' '}
              <span className="material-symbols-outlined">publish</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}