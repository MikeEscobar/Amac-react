import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function MisSolicitudes() {
  const { sesion } = useAuth()
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    if (!sesion?.user?.id) return

    async function cargarSolicitudes() {
      setCargando(true)
      const { data, error } = await supabase
        .from('solicitudes')
        .select(
          'id, estatus, creada_en, actualizada_en, vacante:vacantes(id, titulo, ubicacion, sueldo, horario, estado, empresa:perfiles(nombre))'
        )
        .eq('candidato_id', sesion.user.id)
        .order('creada_en', { ascending: false })

      if (!error && data) {
        setSolicitudes(data)
      }
      setCargando(false)
    }

    cargarSolicitudes()
  }, [sesion?.user?.id])

  async function manejarCancelar(solicitudId) {
    if (!window.confirm('¿Seguro que deseas cancelar esta solicitud?')) return
    setMensaje('')

    const { data, error } = await supabase
      .from('solicitudes')
      .update({ estatus: 'Cancelada' })
      .eq('id', solicitudId)
      .select('estatus, actualizada_en')
      .single()

    if (error) {
      setMensaje('No se pudo cancelar la solicitud. Verifica que aún no haya sido resuelta.')
      return
    }

    setSolicitudes((prev) =>
      prev.map((s) =>
        s.id === solicitudId
          ? { ...s, estatus: data.estatus, actualizada_en: data.actualizada_en }
          : s
      )
    )
    setMensaje('La solicitud fue cancelada.')
  }

  return (
    <section>
      <h1>Mis Solicitudes</h1>

      {mensaje && (
        <p role="status" className="mensaje-estado">
          {mensaje}
        </p>
      )}

      {cargando && <p role="status">Cargando tus solicitudes...</p>}

      {!cargando && solicitudes.length === 0 && (
        <div className="estado-vacio">
          <p>Aún no te has postulado a ninguna vacante.</p>
          <Link to="/" className="boton boton--primario">
            Explorar vacantes disponibles
          </Link>
        </div>
      )}

      <div className="lista-vacantes">
        {solicitudes.map((solicitud) => {
          const puedeCancelar =
            solicitud.estatus === 'Enviada' || solicitud.estatus === 'En revisión'

          return (
            <article key={solicitud.id} className="tarjeta-vacante">
              <div className="tarjeta-vacante-cabecera">
                <h2>{solicitud.vacante?.titulo || 'Vacante'}</h2>
                <span className={`etiqueta-estatus estatus-${solicitud.estatus.toLowerCase().replace(/\s+/g, '-')}`}>
                  {solicitud.estatus}
                </span>
              </div>

              <p className="tarjeta-vacante_empresa">
                <strong>Empresa:</strong> {solicitud.vacante?.empresa?.nombre || 'Empresa registrada'}
              </p>

              <ul className="tarjeta-vacante_datos">
                <li>
                  <strong>Fecha de postulación:</strong>{' '}
                  {new Date(solicitud.creada_en).toLocaleDateString('es-MX')}
                </li>
                {solicitud.actualizada_en && (
                  <li>
                    <strong>Último cambio de estatus:</strong>{' '}
                    {new Date(solicitud.actualizada_en).toLocaleString('es-MX', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </li>
                )}
                {solicitud.vacante?.ubicacion && (
                  <li>
                    <strong>Ubicación:</strong> {solicitud.vacante.ubicacion}
                  </li>
                )}
              </ul>

              <div className="tarjeta-acciones">
                {solicitud.vacante?.id && (
                  <Link
                    to={`/vacantes/${solicitud.vacante.id}`}
                    className="boton boton--secundario"
                  >
                    Ver vacante
                  </Link>
                )}

                {puedeCancelar && (
                  <button
                    type="button"
                    onClick={() => manejarCancelar(solicitud.id)}
                    className="boton boton--peligro"
                  >
                    Cancelar solicitud
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

