import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(undefined)
  const [perfil, setPerfil] = useState(null)
  const [perfilUsuarioId, setPerfilUsuarioId] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })

    return () => subscription.unsubscribe()
  }, [])

  const sesionLista = sesion !== undefined
  const usuarioId = sesion?.user?.id ?? null

  const recargarPerfil = useCallback(async () => {
    if (!usuarioId) {
      setPerfil(null)
      setPerfilUsuarioId(null)
      return
    }

    const { data } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', usuarioId)
      .single()

    setPerfil(data)
    setPerfilUsuarioId(usuarioId)
  }, [usuarioId])

  useEffect(() => {
    if (!sesionLista) return
    recargarPerfil()
  }, [sesionLista, recargarPerfil])

  const cargando = !sesionLista || perfilUsuarioId !== usuarioId

  return (
    <AuthContext.Provider value={{ sesion, perfil, cargando, recargarPerfil }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

