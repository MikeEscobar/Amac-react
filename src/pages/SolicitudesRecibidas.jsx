import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function SolicitudesRecibidas() {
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
          'id, estatus, creada_en, actualizada_en, vacante:vacantes!inner(id, titulo, empresa_id), candidato:perfiles(nombre, telefono, edad, colonia, experiencia)'
        )
        .eq('vacante.empresa_id', sesion.user.id)
        .neq('estatus', 'Cancelada')
        .order('creada_en', { ascending: false })

      if (!error && data) {
        setSolicitudes(data)
      }
      setCargando(false)
    }

    cargarSolicitudes()
  }, [sesion?.user?.id])

  async function manejarCambioEstatus(solicitudId, nuevoEstatus) {
    setMensaje('')

    const { data, error } = await supabase
      .from('solicitudes')
      .update({ estatus: nuevoEstatus })
      .eq('id', solicitudId)
      .select('estatus, actualizada_en')
      .single()

    if (error) {
      setMensaje('No se pudo actualizar el estatus de la solicitud.')
      return
    }

    setSolicitudes((prev) =>
      prev.map((s) =>
        s.id === solicitudId
          ? { ...s, estatus: data.estatus, actualizada_en: data.actualizada_en }
          : s
      )
    )
    setMensaje(`Estatus actualizado a "${data.estatus}".`)
  }

  return (
    <section>
      <h1>Solicitudes Recibidas</h1>

      {mensaje && (
        <p role="status" className="mensaje-estado">
          {mensaje}
        </p>
      )}

      {cargando && <p role="status">Cargando solicitudes recibidas...</p>}

      {!cargando && solicitudes.length === 0 && (
        <p className="estado-vacio">Aún no has recibido solicitudes en tus vacantes.</p>
      )}

      <div className="lista-vacantes">
        {solicitudes.map((solicitud) => (
          <article key={solicitud.id} className="tarjeta-vacante">
            <div className="tarjeta-vacante-cabecera">
              <h2>{solicitud.candidato?.nombre || 'Candidato'}</h2>
              <span className={`etiqueta-estatus estatus-${solicitud.estatus.toLowerCase().replace(/\s+/g, '-')}`}>
                {solicitud.estatus}
              </span>
            </div>

            <p className="tarjeta-vacante_empresa">
              <strong>Vacante:</strong> {solicitud.vacante?.titulo}
            </p>

            <ul className="tarjeta-vacante_datos">
              <li>
                <strong>Edad:</strong>{' '}
                {solicitud.candidato?.edad ? `${solicitud.candidato.edad} años` : 'No especificada'}
              </li>
              <li>
                <strong>Colonia:</strong> {solicitud.candidato?.colonia || 'No especificada'}
              </li>
              <li>
                <strong>Teléfono:</strong> {solicitud.candidato?.telefono || 'No especificado'}
              </li>
              <li>
                <strong>Experiencia:</strong>{' '}
                {solicitud.candidato?.experiencia || 'Sin experiencia registrada'}
              </li>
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
            </ul>

            <div className="formulario-grupo">
              <label htmlFor={`estatus-${solicitud.id}`}>Cambiar estatus de la solicitud:</label>
              <select
                id={`estatus-${solicitud.id}`}
                className="campo-entrada"
                value={solicitud.estatus}
                onChange={(e) => manejarCambioEstatus(solicitud.id, e.target.value)}
              >
                {solicitud.estatus === 'Enviada' && (
                  <option value="Enviada" disabled>
                    Enviada
                  </option>
                )}
                <option value="En revisión">En revisión</option>
                <option value="Aceptada">Aceptada</option>
                <option value="Rechazada">Rechazada</option>
              </select>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

