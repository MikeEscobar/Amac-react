import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function MiPerfil() {
  const { sesion, perfil, recargarPerfil } = useAuth()

  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [edad, setEdad] = useState('')
  const [colonia, setColonia] = useState('')
  const [experiencia, setExperiencia] = useState('')
  const [giro, setGiro] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })

  useEffect(() => {
    if (!perfil) return
    setNombre(perfil.nombre || '')
    setTelefono(perfil.telefono || '')
    setEdad(perfil.edad ?? '')
    setColonia(perfil.colonia || '')
    setExperiencia(perfil.experiencia || '')
    setGiro(perfil.giro || '')
  }, [perfil])

  if (!perfil) return null

  const esEmpresa = perfil.rol === 'empresa'

  async function manejarSubmit(e) {
    e.preventDefault()
    setMensaje({ tipo: '', texto: '' })

    if (!nombre.trim()) {
      setMensaje({ tipo: 'error', texto: 'El nombre es obligatorio.' })
      return
    }

    if (!esEmpresa && edad !== '') {
      const edadNum = Number(edad)
      if (Number.isNaN(edadNum) || edadNum < 18 || edadNum > 120) {
        setMensaje({ tipo: 'error', texto: 'Ingresa una edad válida entre 18 y 120 años.' })
        return
      }
    }

    setGuardando(true)

    const datosActualizar = esEmpresa
      ? {
          nombre: nombre.trim(),
          telefono: telefono.trim() || null,
          giro: giro.trim() || null,
        }
      : {
          nombre: nombre.trim(),
          telefono: telefono.trim() || null,
          edad: edad === '' ? null : Number(edad),
          colonia: colonia.trim() || null,
          experiencia: experiencia.trim() || null,
        }

    const { error } = await supabase
      .from('perfiles')
      .update(datosActualizar)
      .eq('id', perfil.id)

    setGuardando(false)

    if (error) {
      setMensaje({ tipo: 'error', texto: 'No se pudieron guardar los cambios. Intenta de nuevo.' })
      return
    }

    await recargarPerfil()
    setMensaje({ tipo: 'exito', texto: 'Tu perfil se actualizó correctamente.' })
  }

  return (
    <section className="tarjeta-perfil contenedor-formulario">
      <h1>Mi Perfil</h1>
      <p>
        <strong>Correo registrado:</strong> {sesion?.user?.email}
      </p>

      {!esEmpresa && (
        <p>
          <strong>Estado de cuenta:</strong>{' '}
          {perfil.aprobado
            ? 'Aprobada por AMAC (puedes postularte a vacantes)'
            : 'Pendiente de aprobación por AMAC'}
        </p>
      )}

      <form onSubmit={manejarSubmit} className="formulario-amac">
        <div className="formulario-grupo">
          <label htmlFor="perfil-nombre">
            {esEmpresa ? 'Nombre de la empresa *' : 'Nombre completo *'}
          </label>
          <input
            id="perfil-nombre"
            type="text"
            className="campo-entrada"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div className="formulario-grupo">
          <label htmlFor="perfil-telefono">Teléfono de contacto</label>
          <input
            id="perfil-telefono"
            type="tel"
            className="campo-entrada"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />
        </div>

        {esEmpresa ? (
          <div className="formulario-grupo">
            <label htmlFor="perfil-giro">Giro de la empresa</label>
            <input
              id="perfil-giro"
              type="text"
              className="campo-entrada"
              value={giro}
              onChange={(e) => setGiro(e.target.value)}
            />
          </div>
        ) : (
          <>
            <div className="formulario-grupo">
              <label htmlFor="perfil-edad">Edad</label>
              <input
                id="perfil-edad"
                type="number"
                min="18"
                max="120"
                className="campo-entrada"
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
              />
            </div>

            <div className="formulario-grupo">
              <label htmlFor="perfil-colonia">Colonia o municipio</label>
              <input
                id="perfil-colonia"
                type="text"
                className="campo-entrada"
                value={colonia}
                onChange={(e) => setColonia(e.target.value)}
              />
            </div>

            <div className="formulario-grupo">
              <label htmlFor="perfil-experiencia">Experiencia laboral y habilidades</label>
              <textarea
                id="perfil-experiencia"
                rows="4"
                className="campo-entrada"
                value={experiencia}
                onChange={(e) => setExperiencia(e.target.value)}
              />
            </div>
          </>
        )}

        {mensaje.texto && (
          <p
            role={mensaje.tipo === 'error' ? 'alert' : 'status'}
            className={mensaje.tipo === 'error' ? 'mensaje-error' : 'mensaje-exito'}
          >
            {mensaje.texto}
          </p>
        )}

        <button type="submit" className="boton boton--primario" disabled={guardando}>
          {guardando ? 'Guardando cambios...' : 'Guardar cambios'}
        </button>
      </form>
    </section>
  )
}

