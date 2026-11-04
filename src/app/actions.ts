'use server'

// Server Action: se ejecuta en el servidor de Next.js (en Vercel, como función serverless).
// El formulario de page.tsx la llama directamente con <form action={...}>; no hace falta API aparte.

import { getSupabaseAdmin } from '@/app/lib/supabase'

export type Valores = {
  nombre: string
  apellidos: string
  correo: string
  codigo: string
  sin_codigo: boolean
  acepta_privacidad: boolean
  acepta_comunicaciones: boolean
  quiere_reto_empresas: boolean
}

export type EstadoInscripcion =
  | { estado: 'inicial' }
  | { estado: 'ok' }
  // Si algo falla se devuelven los valores para volver a rellenar el formulario
  | { estado: 'error'; mensaje: string; valores: Valores }

const CORREO_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const MAX_CODIGO = 5000

function texto(formData: FormData, campo: string) {
  const valor = formData.get(campo)
  return typeof valor === 'string' ? valor.trim() : ''
}

// Una casilla marcada se envía como "on"; si no está marcada, no se envía
function casilla(formData: FormData, campo: string) {
  return formData.get(campo) === 'on'
}

function validar(v: Valores): string | null {
  if (!v.nombre || v.nombre.length > 100) return 'Escribe tu nombre (máximo 100 caracteres).'
  if (!v.apellidos || v.apellidos.length > 150) return 'Escribe tus apellidos (máximo 150 caracteres).'
  if (!CORREO_VALIDO.test(v.correo)) return 'Escribe un correo electrónico válido.'
  if (v.codigo.length > MAX_CODIGO) return 'El código no puede tener más de 5.000 caracteres.'
  if (!v.acepta_privacidad) return 'Debes aceptar las políticas de privacidad para inscribirte.'
  return null
}

export async function enviarInscripcion(
  _estadoAnterior: EstadoInscripcion,
  formData: FormData,
): Promise<EstadoInscripcion> {
  const valores: Valores = {
    nombre: texto(formData, 'nombre'),
    apellidos: texto(formData, 'apellidos'),
    correo: texto(formData, 'correo').toLowerCase(),
    codigo: texto(formData, 'codigo'),
    sin_codigo: casilla(formData, 'sin_codigo'),
    acepta_privacidad: casilla(formData, 'acepta_privacidad'),
    acepta_comunicaciones: casilla(formData, 'acepta_comunicaciones'),
    quiere_reto_empresas: casilla(formData, 'quiere_reto_empresas'),
  }

  // Validación en el servidor: la del navegador (required, type="email") se puede saltar
  const error = validar(valores)
  if (error) return { estado: 'error', mensaje: error, valores }

  try {
    const { error: errorDb } = await getSupabaseAdmin()
      .from('inscripciones')
      .insert({
        nombre: valores.nombre,
        apellidos: valores.apellidos,
        correo: valores.correo,
        // Si no quiere compartir código, o lo deja vacío, se guarda null
        codigo: valores.sin_codigo || !valores.codigo ? null : valores.codigo,
        sin_codigo: valores.sin_codigo,
        acepta_privacidad: valores.acepta_privacidad,
        acepta_comunicaciones: valores.acepta_comunicaciones,
        quiere_reto_empresas: valores.quiere_reto_empresas,
      })

    if (errorDb) {
      // 23505 = violación de índice único: ese correo ya está inscrito
      if (errorDb.code === '23505') {
        return { estado: 'error', mensaje: 'Este correo ya está inscrito.', valores }
      }
      throw errorDb
    }
  } catch (e) {
    console.error('Error guardando la inscripción', e)
    return {
      estado: 'error',
      mensaje: 'No hemos podido guardar tu inscripción. Inténtalo de nuevo en unos minutos.',
      valores,
    }
  }

  return { estado: 'ok' }
}
