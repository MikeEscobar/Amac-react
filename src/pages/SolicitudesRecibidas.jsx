import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import BarraLateralEmpresa from '../components/BarraLateralEmpresa'

const ESTATUS_EMPRESA = ['En revisión', 'Aceptada', 'Rechazada']

const FILTROS = [
  { valor: 'todos', texto: 'Todos', icono: 'groups' },
  { valor: 'revision', texto: 'Por revisar', icono: 'pending_actions' },
  { valor: 'Aceptada', texto: 'Aceptadas', icono: 'event_available' },
  { valor: 'Rechazada', texto: 'No seleccionadas', icono: 'do_not_disturb_on' },
]

const ESTADOS_VACANTE = {
  activa: 'Convocatoria Activa',
  pausada: 'Convocatoria Pausada',
  cerrada: 'Convocatoria Cerrada',
}

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function cumpleFiltro(estatus, filtro) {
  if (filtro === 'todos') return true
  if (filtro === 'revision') return estatus === 'Enviada' || estatus === 'En revisión'
  return estatus === filtro
}

function clasePunto(estatus) {
  if (estatus === 'Aceptada') return 'estatus-punto estatus-punto--aceptado'
  if (estatus === 'Rechazada') return 'estatus-punto estatus-punto--rechazado'
  return 'estatus-punto estatus-punto--pendiente'
}

export default function SolicitudesRecibidas() {
  const { sesion, perfil } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const vacanteId = searchParams.get('vacante')

  const [vacantes, setVacantes] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  async function cargarDatos() {
    if (!sesion?.user?.id) return
    setCargando(true)

    const { data: dataVacantes } = await supabase
      .from('vacantes')
      .select('id, titulo, estado')
      .eq('empresa_id', sesion.user.id)
      .order('creada_en', { ascending: false })

    let consulta = supabase
      .from('solicitudes')
      .select(
        'id, estatus, creada_en, actualizada_en, vacante:vacantes!inner(id, titulo, empresa_id), candidato:perfiles(nombre, edad, colonia, experiencia, telefono)'
      )
      .eq('vacante.empresa_id', sesion.user.id)
      .neq('estatus', 'Cancelada')
      .order('creada_en', { ascending: false })

    if (vacanteId) consulta = consulta.eq('vacante_id', vacanteId)

    const { data: dataSolicitudes, error } = await consulta

    if (dataVacantes) setVacantes(dataVacantes)
    if (dataSolicitudes) setSolicitudes(dataSolicitudes)
    if (error) setErrorMsg('No se pudieron cargar las solicitudes: ' + error.message)
    setCargando(false)
  }

  useEffect(() => {
    cargarDatos()
  }, [sesion?.user?.id, vacanteId])

  function seleccionarVacante(id) {
    setFiltro('todos')
    setSearchParams(id ? { vacante: id } : {})
  }

  async function cambiarEstatus(solicitud, estatus) {
    setErrorMsg('')
    const { error } = await supabase
      .from('solicitudes')
      .update({ estatus })
      .eq('id', solicitud.id)

    if (error) {
      setErrorMsg('No se pudo actualizar el estatus: ' + error.message)
      return
    }
    cargarDatos()
  }

  const vacanteActual = vacantes.find((v) => String(v.id) === vacanteId)
  const visibles = solicitudes.filter((sol) => cumpleFiltro(sol.estatus, filtro))
  const edades = solicitudes.map((sol) => sol.candidato?.edad).filter(Boolean)
  const edadPromedio = edades.length
    ? (edades.reduce((total, edad) => total + edad, 0) / edades.length).toFixed(1)
    : '—'
  const aceptadas = solicitudes.filter((sol) => sol.estatus === 'Aceptada').length

  return (
    <div className="layout-panel-empresa">
      <BarraLateralEmpresa />

      <section className="panel-candidatos">
        <div className="panel-subcabecera">
          <Link to="/empresa/vacantes" className="btn-volver">
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_back
            </span>{' '}
            Volver al Panel de Vacantes
          </Link>
          {vacanteActual && (
            <div className="panel-subcabecera-meta">
              <span
                className={`etiqueta-estado-vacante etiqueta-estado-vacante--${vacanteActual.estado}`}
              >
                {ESTADOS_VACANTE[vacanteActual.estado]}
              </span>
            </div>
          )}
        </div>

        <div className="tarjeta">
          <span className="tag-overline tag-overline--icono">
            <span className="material-symbols-outlined icono-18" aria-hidden="true">
              badge
            </span>{' '}
            Gestión de talento senior
          </span>
          <h1 className="perfil-cabecera-titulo">
            {vacanteActual
              ? `Candidatos para: ${vacanteActual.titulo}`
              : `Solicitudes recibidas en ${perfil?.nombre || 'su empresa'}`}
          </h1>
          <p className="perfil-cabecera__subtitulo">
            {solicitudes.length} adultos mayores han postulado su experiencia y entusiasmo. Revise
            sus perfiles con el tiempo, la calidez y el respeto que su trayectoria amerita.
          </p>

          <div className="campo-formulario">
            <label htmlFor="filtro_vacante">Ver solicitudes de la vacante</label>
            <select
              id="filtro_vacante"
              className="input-simple"
              value={vacanteId || ''}
              onChange={(e) => seleccionarVacante(e.target.value)}
            >
              <option value="">Todas mis vacantes</option>
              {vacantes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.titulo}
                </option>
              ))}
            </select>
          </div>

          <div className="grid-estadisticas">
            <div className="tarjeta-info">
              <span className="material-symbols-outlined icono-primario" aria-hidden="true">
                elderly
              </span>
              <div>
                <span className="tarjeta-info-valor">{edadPromedio}</span>
                <span className="tarjeta-info-label">Edad promedio</span>
              </div>
            </div>
            <div className="tarjeta-info">
              <span className="material-symbols-outlined icono-peligro" aria-hidden="true">
                groups
              </span>
              <div>
                <span className="tarjeta-info-valor tarjeta-info-valor--resaltado">
                  {solicitudes.length}
                </span>
                <span className="tarjeta-info-label">Solicitudes recibidas</span>
              </div>
            </div>
            <div className="tarjeta-info">
              <span className="material-symbols-outlined icono-primario" aria-hidden="true">
                verified_user
              </span>
              <div>
                <span className="tarjeta-info-valor">{aceptadas}</span>
                <span className="tarjeta-info-label">Aceptadas</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="filtros-lista filtros-lista--wrap"
          role="group"
          aria-label="Filtrar candidatos por estatus"
        >
          {FILTROS.map((f) => (
            <button
              key={f.valor}
              type="button"
              className={`btn-filtro${filtro === f.valor ? ' btn-filtro--activo' : ''}`}
              aria-pressed={filtro === f.valor}
              onClick={() => setFiltro(f.valor)}
            >
              <span className="material-symbols-outlined icono-18" aria-hidden="true">
                {f.icono}
              </span>{' '}
              {f.texto} ({solicitudes.filter((sol) => cumpleFiltro(sol.estatus, f.valor)).length})
            </button>
          ))}
        </div>

        {errorMsg && (
          <div role="alert" className="solicitud-nota solicitud-nota--roja">
            <span className="material-symbols-outlined solicitud-nota-icono--rojo">error</span>
            <p>
              <strong>{errorMsg}</strong>
            </p>
          </div>
        )}

        {cargando && <p role="status">Cargando solicitudes...</p>}

        {!cargando && visibles.length === 0 && (
          <div className="tarjeta">
            <p>
              {solicitudes.length === 0
                ? 'Aún no se han recibido solicitudes para esta selección.'
                : 'No hay solicitudes con este estatus.'}
            </p>
          </div>
        )}

        <h2 className="sr-only">Lista de candidatos</h2>

        <div className="lista-candidatos">
          {visibles.map((sol) => (
            <article
              key={sol.id}
              className="tarjeta tarjeta-candidato"
              aria-labelledby={`candidato-${sol.id}`}
            >
              <div className="candidato-principal">
                <div className="candidato-cabecera">
                  <div>
                    <h3 className="candidato-nombre" id={`candidato-${sol.id}`}>
                      {sol.candidato?.nombre}
                    </h3>
                    <div className="candidato-meta">
                      {sol.candidato?.edad && (
                        <span className="etiqueta etiqueta--neutral">
                          <span
                            className="material-symbols-outlined icono-18 icono-peligro"
                            aria-hidden="true"
                          >
                            cake
                          </span>{' '}
                          {sol.candidato.edad} años
                        </span>
                      )}
                      <span className="etiqueta etiqueta--neutral etiqueta--normal">
                        <span
                          className="material-symbols-outlined icono-18 icono-peligro"
                          aria-hidden="true"
                        >
                          alarm
                        </span>{' '}
                        Postulado el {formatearFecha(sol.creada_en)}
                      </span>
                      {sol.actualizada_en && (
                        <span className="etiqueta etiqueta--neutral etiqueta--normal">
                          <span
                            className="material-symbols-outlined icono-18 icono-peligro"
                            aria-hidden="true"
                          >
                            update
                          </span>{' '}
                          Estatus actualizado: {formatearFecha(sol.actualizada_en)}
                        </span>
                      )}
                    </div>
                    <div className="candidato-meta">
                      <span className="candidato-ubicacion">
                        <span
                          className="material-symbols-outlined icono-18 icono-peligro"
                          aria-hidden="true"
                        >
                          location_on
                        </span>{' '}
                        {sol.candidato?.colonia || 'Colonia no registrada'}
                      </span>
                      {!vacanteId && (
                        <span className="etiqueta etiqueta--entrevista etiqueta--normal">
                          {sol.vacante?.titulo}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="tarjeta-outline candidato-experiencia">
                  <h4 className="candidato-experiencia-titulo">
                    <span className="material-symbols-outlined icono-peligro" aria-hidden="true">
                      workspace_premium
                    </span>{' '}
                    Experiencia principal destacada:
                  </h4>
                  <p>{sol.candidato?.experiencia || 'El candidato no registró su experiencia.'}</p>
                </div>

                {sol.candidato?.telefono && (
                  <div className="candidato-contacto">
                    <span className="candidato-contacto-label">
                      <span className="material-symbols-outlined icono-peligro" aria-hidden="true">
                        contact_page
                      </span>{' '}
                      Contacto:
                    </span>
                    <a href={`tel:${sol.candidato.telefono}`}>
                      <span className="material-symbols-outlined icono-18" aria-hidden="true">
                        call
                      </span>{' '}
                      {sol.candidato.telefono}
                    </a>
                  </div>
                )}
              </div>

              <div className="candidato-estatus">
                <p className="candidato-estatus-titulo">
                  Estatus de la postulación:
                  <span className="material-symbols-outlined icono-peligro" aria-hidden="true">
                    tune
                  </span>
                </p>
                <div className="estatus-actual">
                  <span className={clasePunto(sol.estatus)} aria-hidden="true"></span>{' '}
                  {sol.estatus}
                </div>
                <div className="campo-formulario">
                  <label htmlFor={`estatus-${sol.id}`}>Cambiar estatus</label>
                  <select
                    id={`estatus-${sol.id}`}
                    className="input-simple"
                    value={sol.estatus}
                    onChange={(e) => cambiarEstatus(sol, e.target.value)}
                  >
                    {sol.estatus === 'Enviada' && (
                      <option value="Enviada" disabled>
                        Enviada (sin revisar)
                      </option>
                    )}
                    {ESTATUS_EMPRESA.map((estatus) => (
                      <option key={estatus} value={estatus}>
                        {estatus}
                      </option>
                    ))}
                  </select>
                </div>
                {sol.candidato?.telefono && (
                  <div className="candidato-acciones">
                    <a
                      href={`tel:${sol.candidato.telefono}`}
                      className="boton boton--naranja boton--naranja-contraste"
                    >
                      <span className="material-symbols-outlined icono-18" aria-hidden="true">
                        call
                      </span>{' '}
                      Llamar a {sol.candidato.nombre}
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}