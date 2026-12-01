import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function RegistroEmpresa() {
  const [nombre, setNombre] = useState('')
  const [giro, setGiro] = useState('')
  const [rfc, setRfc] = useState('')
  const [telefono, setTelefono] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [direccion, setDireccion] = useState('')
  const [nombreLogo, setNombreLogo] = useState('')
  const [aceptoPoliticas, setAceptoPoliticas] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()

  async function manejarRegistro(e) {
    e.preventDefault()
    setErrorMsg('')

    if (!aceptoPoliticas) {
      setErrorMsg('Debe aceptar las políticas de Inclusión y No Discriminación de AMAC A.C.')
      return
    }

    setCargando(true)
    const { error } = await supabase.auth.signUp({
      email: correo.trim(),
      password: contrasena,
      options: {
        data: {
          rol: 'empresa',
          nombre: nombre.trim(),
          giro: giro,
          telefono: telefono.trim(),
          colonia: direccion.trim(), 
        },
      },
    })

    if (error) {
      setErrorMsg(error.message)
      setCargando(false)
      return
    }

    navigate('/empresa/vacantes')
  }

  return (
    <>
      <div className="layout-centrado">
        <section className="tarjeta-registro">
          <span className="tag-aliados">
            <span className="material-symbols-outlined icono-18">verified</span> Red de Aliados AMAC
          </span>

          <h1 className="login-titulo">Registro de Empresa Empleadora Inclusiva</h1>
          <p className="login-desc">
            Súmese a la red de empresas que valoran la experiencia, confiabilidad y talento de los
            adultos mayores.
          </p>

          {errorMsg && (
            <div role="alert" className="solicitud-nota solicitud-nota--roja">
              <span className="material-symbols-outlined solicitud-nota-icono--rojo">error</span>
              <p>
                <strong>{errorMsg}</strong>
              </p>
            </div>
          )}

          <form onSubmit={manejarRegistro}>
            <div className="campo-formulario">
              <label htmlFor="nombre_empresa">
                Nombre o Razón Social de la Empresa <span className="login-requerido">*</span>
              </label>
              <input
                type="text"
                id="nombre_empresa"
                name="nombre_empresa"
                className="input-simple"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Grupo Comercial Peninsular S.A. de C.V."
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="giro_empresa">
                Giro o Sector Comercial <span className="login-requerido">*</span>
              </label>
              <select
                id="giro_empresa"
                name="giro_empresa"
                className="input-simple"
                required
                value={giro}
                onChange={(e) => setGiro(e.target.value)}
              >
                <option value="" disabled>
                  Seleccione el sector productivo...
                </option>
                <option value="Comercio Minorista">Comercio Minorista</option>
                <option value="Sector Salud / Farmacias">Sector Salud / Farmacias</option>
                <option value="Educación y Tutorías">Educación y Tutorías</option>
                <option value="Servicios Generales">Servicios Generales</option>
              </select>
            </div>

            <div className="grid-form-2-col">
              <div className="campo-formulario">
                <label htmlFor="rfc_empresa">
                  RFC <span className="login-requerido">*</span>
                </label>
                <input
                  type="text"
                  id="rfc_empresa"
                  name="rfc_empresa"
                  className="input-simple"
                  required
                  value={rfc}
                  onChange={(e) => setRfc(e.target.value.toUpperCase())}
                  placeholder="GCP980421AB1"
                />
              </div>
              <div className="campo-formulario">
                <label htmlFor="telefono_empresa">
                  Teléfono Corporativo <span className="login-requerido">*</span>
                </label>
                <input
                  type="tel"
                  id="telefono_empresa"
                  name="telefono_empresa"
                  className="input-simple"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="55 1234 5678"
                />
              </div>
            </div>

            <div className="grid-form-2-col">
              <div className="campo-formulario">
                <label htmlFor="correo_rrhh">
                  Correo Electrónico de Recursos Humanos <span className="login-requerido">*</span>
                </label>
                <input
                  type="email"
                  id="correo_rrhh"
                  name="correo_rrhh"
                  className="input-simple"
                  required
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="talento@empresa.com"
                  autoComplete="email"
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="pass_empresa">
                  Contraseña (mínimo 6 caracteres) <span className="login-requerido">*</span>
                </label>
                <input
                  type="password"
                  id="pass_empresa"
                  name="pass_empresa"
                  className="input-simple"
                  minLength={6}
                  required
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  placeholder="Cree una contraseña"
                />
              </div>
            </div>

            <div className="campo-formulario">
              <label htmlFor="direccion_empresa">
                Dirección o Sede Principal <span className="login-requerido">*</span>
              </label>
              <textarea
                id="direccion_empresa"
                name="direccion_empresa"
                className="input-simple"
                required
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Calle, Número exterior/interior, Colonia, Alcaldía o Municipio, Ciudad"
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="logo_upload">Logotipo de la Empresa</label>
              <div className="caja-upload">
                <label
                  htmlFor="logo_upload"
                  className="btn-upload"
                  tabIndex={0}
                  style={{ color: '#ffffff' }}
                >
                  <span className="material-symbols-outlined">folder_open</span>{' '}
                  {nombreLogo || 'Adjuntar Archivo de Logo (PNG, JPG)'}
                </label>
                <input
                  type="file"
                  id="logo_upload"
                  name="logo_upload"
                  accept=".png, .jpg, .jpeg"
                  style={{ position: 'absolute', left: '-9999px' }}
                  onChange={(e) => setNombreLogo(e.target.files?.[0]?.name || '')}
                />
                <p className="upload-desc">
                  Se mostrará en cada una de sus vacantes para generar confianza en los postulantes.
                </p>
              </div>
            </div>

            <div className="caja-politicas">
              <input
                type="checkbox"
                id="acepto_politicas"
                name="acepto_politicas"
                className="checkbox-custom"
                required
                checked={aceptoPoliticas}
                onChange={(e) => setAceptoPoliticas(e.target.checked)}
              />
              <label htmlFor="acepto_politicas" className="checkbox-label">
                Aceptamos las políticas de{' '}
                <strong>Inclusión y No Discriminación por Edad de AMAC A.C.</strong>, garantizando
                condiciones dignas, trato respetuoso y remuneración justa para los adultos mayores.
              </label>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="boton boton--naranja login-btn-grande"
            >
              {cargando ? 'Registrando empresa...' : 'Registrar Empresa y Comenzar a Publicar'}{' '}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>

          <Link to="/login" className="enlace-destacado-rojo">
            ¿Su empresa ya está dada de alta? Inicie sesión en el Portal Empresarial
          </Link>
        </section>
      </div>

      <a href="tel:8002622622" className="btn-flotante-ayuda">
        <span className="material-symbols-outlined icono-acento">call</span> Ayuda / Llamar a AMAC
      </a>
    </>
  )
}