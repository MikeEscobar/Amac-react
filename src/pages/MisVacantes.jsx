import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import BarraLateralEmpresa from '../components/BarraLateralEmpresa'

const ESTADOS = {
  activa: { texto: 'Activa (Recibiendo postulaciones)', icono: 'circle' },
  pausada: { texto: 'Pausada', icono: 'pause_circle' },
  cerrada: { texto: 'Cerrada', icono: 'cancel' },
}

export default function MisVacantes() {
  const { sesion, perfil } = useAuth()
  const [vacantes, setVacantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  async function cargarVacantes() {
    if (!sesion) return
    setCargando(true)
    const { data } = await supabase
      .from('vacantes')
      .select('id, titulo, ubicacion, horario, estado, creada_en, solicitudes(estatus)')
      .eq('empresa_id', sesion.user.id)
      .order('creada_en', { ascending: false })

    if (data) setVacantes(data)
    setCargando(false)
  }

  useEffect(() => {
    cargarVacantes()
  }, [sesion])

  async function cambiarEstado(vacante, estado) {
    if (
      estado === 'cerrada' &&
      !window.confirm(
        '¿Seguro que quieres cerrar esta vacante? Ya no recibirá postulaciones y no podrá reactivarse.'
      )
    )
      return

    setErrorMsg('')
    const { error } = await supabase.from('vacantes').update({ estado }).eq('id', vacante.id)

    if (error) {
      setErrorMsg('No se pudo actualizar la vacante: ' + error.message)
      return
    }
    cargarVacantes()
  }

  const solicitudesValidas = (vacante) =>
    vacante.solicitudes.filter((sol) => sol.estatus !== 'Cancelada')

  const activas = vacantes.filter((v) => v.estado === 'activa').length
  const totalSolicitudes = vacantes.reduce((total, v) => total + solicitudesValidas(v).length, 0)
  const aceptadas = vacantes.reduce(
    (total, v) => total + v.solicitudes.filter((sol) => sol.estatus === 'Aceptada').length,
    0
  )

  return (
    <div className="layout-panel-empresa">
      <BarraLateralEmpresa />

      <section>
        <div className="panel-empresa-header">
          <div>
            <span className="tag-aliados tag-aliados--margen">PORTAL CORPORATIVO INCLUSIVO AMAC</span>
            <h1 className="panel-titulo panel-titulo--grande">Panel de Gestión de Vacantes</h1>
            <p className="panel-desc">
              Empresa: <strong>{perfil?.nombre}</strong>
            </p>
          </div>
          <Link to="/empresa/publicar" className="boton boton--naranja btn-auto">
            <span className="material-symbols-outlined">add_circle</span> Publicar nueva vacante
          </Link>
        </div>

        <div className="grid-metricas">
          <div className="tarjeta-metrica tarjeta-metrica--blanca">
            <span className="metrica-titulo">Vacantes Activas</span>
            <div className="metrica-numero-box">
              <span className="metrica-numero">{activas}</span>
              <div>
                <span className="metrica-desc">puestos en curso</span>
                <br />
                <span className="metrica-sub-texto">Convocatorias visibles</span>
              </div>
              <div className="metrica-icono">
                <span className="material-symbols-outlined icono-primario">work_outline</span>
              </div>
            </div>
          </div>

          <div className="tarjeta-metrica tarjeta-metrica--azul">
            <span className="metrica-titulo texto-azul-oscuro">Total de Solicitudes Recibidas</span>
            <div className="metrica-numero-box">
              <span className="metrica-numero texto-azul-oscuro">{totalSolicitudes}</span>
              <div>
                <span className="metrica-desc texto-azul-oscuro">aspirantes AMAC</span>
                <br />
                <span className="metrica-sub-texto--azul">En todas sus vacantes</span>
              </div>
              <div className="metrica-icono">
                <span className="material-symbols-outlined texto-azul-oscuro">groups</span>
              </div>
            </div>
          </div>

          <div className="tarjeta-metrica tarjeta-metrica--roja">
            <span className="metrica-titulo texto-rojo-oscuro">Candidatos Aceptados</span>
            <div className="metrica-numero-box">
              <span className="metrica-numero texto-rojo-oscuro">{aceptadas}</span>
              <div>
                <span className="metrica-desc texto-rojo-oscuro">en fase decisiva</span>
                <br />
                <span className="metrica-sub-texto--rojo">Coordinados vía AMAC</span>
              </div>
              <div className="metrica-icono">
                <span className="material-symbols-outlined texto-rojo-oscuro">record_voice_over</span>
              </div>
            </div>
          </div>
        </div>

        <div className="filtros-header">
          <h2 className="panel-empresa-titulo-seccion">
            <span className="material-symbols-outlined">format_list_bulleted</span> Listado de
            Vacantes Publicadas
          </h2>
          <span className="filtros-resultados">{vacantes.length} registros en sistema</span>
        </div>

        {errorMsg && (
          <div role="alert" className="solicitud-nota solicitud-nota--roja">
            <span className="material-symbols-outlined solicitud-nota-icono--rojo">error</span>
            <p>
              <strong>{errorMsg}</strong>
            </p>
          </div>
        )}

        {cargando && <p role="status">Cargando tus vacantes...</p>}

        {!cargando && vacantes.length === 0 && (
          <div className="tarjeta">
            <p>Aún no has publicado ninguna vacante.</p>
            <Link
              to="/empresa/publicar"
              className="boton boton--naranja btn-auto"
              style={{ marginTop: '1rem' }}
            >
              Publicar mi primera vacante
            </Link>
          </div>
        )}

        {vacantes.map((vacante) => {
          const estado = ESTADOS[vacante.estado] || ESTADOS.activa
          const numSolicitudes = solicitudesValidas(vacante).length
          const activa = vacante.estado === 'activa'
          const cerrada = vacante.estado === 'cerrada'

          return (
            <article
              key={vacante.id}
              className={`tarjeta-vacante-empresa tarjeta-vacante-empresa--${vacante.estado}`}
            >
              <div className="vacante-empresa-header">
                <span
                  className={`etiqueta-estado-vacante etiqueta-estado-vacante--${vacante.estado}`}
                >
                  <span className="material-symbols-outlined icono-14">{estado.icono}</span>{' '}
                  {estado.texto}
                </span>
                <span>
                  <span className="material-symbols-outlined icono-16 icono-vertical-medio">
                    calendar_today
                  </span>{' '}
                  Publicada el{' '}
                  {new Date(vacante.creada_en).toLocaleDateString('es-MX', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <h3
                className={`vacante-empresa-titulo${activa ? '' : ' vacante-empresa-titulo--pausado'}`}
              >
                {vacante.titulo}
              </h3>

              <div className="vacante-empresa-info">
                <span className="vacante-empresa-detalle">
                  <span className="material-symbols-outlined icono-18">location_on</span>{' '}
                  {vacante.ubicacion}
                </span>
                <span className="vacante-empresa-detalle">
                  <span className="material-symbols-outlined icono-18">schedule</span>{' '}
                  {vacante.horario}
                </span>
              </div>

              <div className="vacante-empresa-acciones-layout">
                <span
                  className={`tag-aliados ${activa ? 'tag-aliados--sin-margen' : 'tag-aliados--pausado'}`}
                >
                  <span className="material-symbols-outlined icono-18">person</span>{' '}
                  {numSolicitudes} Solicitudes Recibidas
                </span>
                <div className="columna-botones">
                  <Link
                    to={`/empresa/solicitudes?vacante=${vacante.id}`}
                    className={`boton ${activa ? 'boton--naranja' : 'boton--oscuro'} btn-ver-solicitudes`}
                  >
                    Ver {numSolicitudes} Solicitudes Recibidas{' '}
                    <span className="material-symbols-outlined icono-16">arrow_forward</span>
                  </Link>
                  {!cerrada && (
                    <div className="botones-accion-mini">
                      {activa ? (
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => cambiarEstado(vacante, 'pausada')}
                        >
                          <span className="material-symbols-outlined icono-18">pause_circle</span>{' '}
                          Pausar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => cambiarEstado(vacante, 'activa')}
                        >
                          <span className="material-symbols-outlined icono-18">play_circle</span>{' '}
                          Reactivar
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-mini btn-mini--rojo"
                        onClick={() => cambiarEstado(vacante, 'cerrada')}
                      >
                        <span className="material-symbols-outlined icono-18">cancel</span> Cerrar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
