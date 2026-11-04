// Este archivo solo puede usarse en el servidor. Si se importa desde un
// Client Component, el build falla: así la clave secreta nunca llega al navegador.
import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cliente: SupabaseClient | null = null

/**
 * Cliente de Supabase con la clave secreta (se salta RLS).
 * Se crea la primera vez que se usa, para que `next build` no falle si
 * las variables de entorno todavía no están configuradas.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (cliente) return cliente

  const url = process.env.SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY
  if (!url || !secretKey) {
    throw new Error('Faltan las variables de entorno SUPABASE_URL y/o SUPABASE_SECRET_KEY')
  }

  cliente = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return cliente
}
