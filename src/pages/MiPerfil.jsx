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
    <div className="layout-centrado">
      <section className="tarjeta-perfil">
        <span className="tag-overline">CONFIGURACIÓN DE CUENTA AMAC</span>
        <h1 className="perfil-cabecera-titulo">Mi Perfil</h1>
        <p className="perfil-cabecera__subtitulo">
          <strong>Correo registrado:</strong> {sesion?.user?.email}
        </p>

        {!esEmpresa && (
          <p className="perfil-nota">
            <strong>Estado de cuenta:</strong>{' '}
            {perfil.aprobado
              ? 'Aprobada por AMAC (puedes postularte a vacantes)'
              : 'Pendiente de aprobación por AMAC'}
          </p>
        )}

        <hr className="perfil-divisor" />

        {mensaje.texto && (
          <div
            role={mensaje.tipo === 'error' ? 'alert' : 'status'}
            className={
              mensaje.tipo === 'error' ? 'solicitud-nota solicitud-nota--roja' : 'alerta'
            }
          >
            <p>
              <strong>{mensaje.texto}</strong>
            </p>
          </div>
        )}

        <form onSubmit={manejarSubmit}>
          <div className="campo-formulario">
            <label htmlFor="perfil-nombre">
              {esEmpresa ? 'Nombre de la empresa' : 'Nombre completo'}{' '}
              <span className="login-requerido">*</span>
            </label>
            <input
              id="perfil-nombre"
              type="text"
              className="input-simple"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="grid-form-2-col">
            <div className="campo-formulario">
              <label htmlFor="perfil-telefono">Teléfono de contacto</label>
              <input
                id="perfil-telefono"
                type="tel"
                className="input-simple"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </div>

            {esEmpresa ? (
              <div className="campo-formulario">
                <label htmlFor="perfil-giro">Giro de la empresa</label>
                <input
                  id="perfil-giro"
                  type="text"
                  className="input-simple"
                  value={giro}
                  onChange={(e) => setGiro(e.target.value)}
                />
              </div>
            ) : (
              <div className="campo-formulario">
                <label htmlFor="perfil-edad">Edad (18 a 120 años)</label>
                <input
                  id="perfil-edad"
                  type="number"
                  min={18}
                  max={120}
                  className="input-simple"
                  value={edad}
                  onChange={(e) => setEdad(e.target.value)}
                />
              </div>
            )}
          </div>

          {!esEmpresa && (
            <>
              <div className="campo-formulario">
                <label htmlFor="perfil-colonia">Colonia o municipio</label>
                <input
                  id="perfil-colonia"
                  type="text"
                  className="input-simple"
                  value={colonia}
                  onChange={(e) => setColonia(e.target.value)}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="perfil-experiencia">Experiencia laboral y habilidades</label>
                <textarea
                  id="perfil-experiencia"
                  rows={4}
                  className="input-simple"
                  value={experiencia}
                  onChange={(e) => setExperiencia(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="perfil-acciones">
            <button
              type="submit"
              className="boton boton--naranja boton--naranja-contraste boton--ancho-auto"
              disabled={guardando}
            >
              <span className="material-symbols-outlined">save</span>
              {guardando ? 'Guardando cambios...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}