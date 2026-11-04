'use server'

// Server Action: se ejecuta en el servidor de Next.js (en Vercel, como función serverless).
// El formulario de page.tsx la llama directamente con <form action={...}>; no hace falta API aparte.

import { getSupabaseAdmin } from '@/app/lib/supabase'
import { hayErrores, leerFormulario, validarInscripcion, type Errores, type Valores } from '@/app/lib/validacion'

export type EstadoInscripcion =
  | { estado: 'inicial' }
  | { estado: 'ok' }
  // Si algo falla se devuelven los valores para volver a rellenar el formulario.
  // `errores` son los mensajes de cada campo; `mensaje` es un error general (p. ej. de la base de datos).
  | { estado: 'error'; errores: Errores; mensaje?: string; valores: Valores }

export async function enviarInscripcion(
  _estadoAnterior: EstadoInscripcion,
  formData: FormData,
): Promise<EstadoInscripcion> {
  const valores = leerFormulario(formData)

  // Se valida otra vez en el servidor: la validación del navegador se puede saltar
  const errores = validarInscripcion(valores)
  if (hayErrores(errores)) return { estado: 'error', errores, valores }

  try {
    const { error: errorDb } = await getSupabaseAdmin()
      .from('inscripciones')
      .insert({
        nombre: valores.nombre,
        apellidos: valores.apellidos,
        correo: valores.correo,
        // Si marca "No tengo interés en ningún código", se guarda null
        codigo: valores.sin_codigo ? null : valores.codigo,
        sin_codigo: valores.sin_codigo,
        acepta_privacidad: valores.acepta_privacidad,
        acepta_comunicaciones: valores.acepta_comunicaciones,
        quiere_reto_empresas: valores.quiere_reto_empresas,
      })

    if (errorDb) {
      // 23505 = violación de índice único: ese correo ya está inscrito
      if (errorDb.code === '23505') {
        return { estado: 'error', errores: { correo: 'Este correo ya está inscrito.' }, valores }
      }
      throw errorDb
    }
  } catch (e) {
    console.error('Error guardando la inscripción', e)
    return {
      estado: 'error',
      errores: {},
      mensaje: 'No hemos podido guardar tu inscripción. Inténtalo de nuevo en unos minutos.',
      valores,
    }
  }

  return { estado: 'ok' }
}
