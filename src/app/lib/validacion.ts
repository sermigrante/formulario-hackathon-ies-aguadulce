// Validación del formulario de inscripción.
// La usan el navegador (page.tsx, para mostrar los errores al instante) y el
// servidor (actions.ts, porque la validación del navegador se puede saltar).
// Así las reglas y los mensajes son siempre los mismos en los dos sitios.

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

/** Campos que pueden tener un mensaje de error propio */
export type CampoValidable = 'nombre' | 'apellidos' | 'correo' | 'codigo' | 'acepta_privacidad'

/** Un mensaje por campo; si un campo no aparece, es que está bien */
export type Errores = Partial<Record<CampoValidable, string>>

/** Orden en el que aparecen en el formulario (para llevar el foco al primer error) */
export const ORDEN_CAMPOS: CampoValidable[] = ['nombre', 'apellidos', 'correo', 'codigo', 'acepta_privacidad']

const CORREO_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
export const MAX_NOMBRE = 100
export const MAX_APELLIDOS = 150
export const MAX_CODIGO = 5000

function texto(formData: FormData, campo: string) {
  const valor = formData.get(campo)
  return typeof valor === 'string' ? valor.trim() : ''
}

// Una casilla marcada se envía como "on"; si no está marcada, no se envía
function casilla(formData: FormData, campo: string) {
  return formData.get(campo) === 'on'
}

export function leerFormulario(formData: FormData): Valores {
  return {
    nombre: texto(formData, 'nombre'),
    apellidos: texto(formData, 'apellidos'),
    correo: texto(formData, 'correo').toLowerCase(),
    codigo: texto(formData, 'codigo'),
    sin_codigo: casilla(formData, 'sin_codigo'),
    acepta_privacidad: casilla(formData, 'acepta_privacidad'),
    acepta_comunicaciones: casilla(formData, 'acepta_comunicaciones'),
    quiere_reto_empresas: casilla(formData, 'quiere_reto_empresas'),
  }
}

export function validarInscripcion(v: Valores): Errores {
  const errores: Errores = {}

  if (!v.nombre) errores.nombre = 'Escribe tu nombre.'
  else if (v.nombre.length > MAX_NOMBRE) errores.nombre = `El nombre no puede tener más de ${MAX_NOMBRE} caracteres.`

  if (!v.apellidos) errores.apellidos = 'Escribe tus apellidos.'
  else if (v.apellidos.length > MAX_APELLIDOS)
    errores.apellidos = `Los apellidos no pueden tener más de ${MAX_APELLIDOS} caracteres.`

  if (!v.correo) errores.correo = 'Escribe tu correo electrónico.'
  else if (!CORREO_VALIDO.test(v.correo))
    errores.correo = 'Escribe un correo electrónico válido (por ejemplo, tucorreo@gmail.com).'

  // El código es obligatorio salvo que se marque "No tengo interés en ningún código"
  if (!v.sin_codigo) {
    if (!v.codigo)
      errores.codigo = 'Pega un fragmento de código o marca "No tengo interés en ningún código en particular".'
    else if (v.codigo.length > MAX_CODIGO) errores.codigo = 'El código no puede tener más de 5.000 caracteres.'
  }

  if (!v.acepta_privacidad) errores.acepta_privacidad = 'Debes aceptar las políticas de privacidad para inscribirte.'

  return errores
}

export function hayErrores(errores: Errores) {
  return Object.keys(errores).length > 0
}
