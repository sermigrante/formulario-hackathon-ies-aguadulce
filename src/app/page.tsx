'use client'

import { useActionState, useState, type SubmitEvent } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { ShareDialog } from '@/app/components/share-dialog'
import { enviarInscripcion, type EstadoInscripcion } from '@/app/actions'
import {
  hayErrores,
  leerFormulario,
  ORDEN_CAMPOS,
  validarInscripcion,
  type CampoValidable,
  type Errores,
} from '@/app/lib/validacion'

const estadoInicial: EstadoInscripcion = { estado: 'inicial' }

// Cuadro visible de las casillas. El <input> real está oculto (sr-only) y es su
// hermano anterior (peer), así que el cuadro cambia de color y muestra el ✓ al marcarlo.
const checkboxBox =
  'mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded border border-linea bg-white text-white ' +
  '[&>svg]:opacity-0 peer-checked:border-turquesa peer-checked:bg-turquesa peer-checked:[&>svg]:opacity-100 ' +
  'peer-focus-visible:ring-2 peer-focus-visible:ring-turquesa/40'
// Misma casilla con el borde en rojo cuando tiene un error
const checkboxBoxError = checkboxBox.replace('border-linea', 'border-error-foreground')

// Clases de los campos de texto: borde normal o rojo si hay error
function claseInput(conError: boolean) {
  return (
    'h-[45px] rounded-lg border bg-crema px-[13px] text-[13px] font-normal outline-none transition focus:ring-4 ' +
    (conError
      ? 'border-error-foreground focus:border-error-foreground focus:ring-error-foreground/10'
      : 'border-linea focus:border-turquesa focus:ring-turquesa/10')
  )
}

// Mensaje de error debajo de un campo. Su id se enlaza al campo con aria-describedby
// para que los lectores de pantalla lo lean al llegar al campo.
function MensajeError({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null
  return (
    <p id={id} className="m-0 text-sm font-normal text-error-foreground">
      {mensaje}
    </p>
  )
}

export default function Page() {
  const [noCode, setNoCode] = useState(false)
  // Errores de cada campo, tanto los del navegador como los que devuelve el servidor
  const [errores, setErrores] = useState<Errores>({})

  // enviarInscripcion se ejecuta en el servidor (src/app/actions.ts).
  // `pending` es true mientras se está enviando.
  const [estado, formAction, pending] = useActionState(
    async (anterior: EstadoInscripcion, formData: FormData) => {
      const resultado = await enviarInscripcion(anterior, formData)
      setErrores(resultado.estado === 'error' ? resultado.errores : {})
      return resultado
    },
    estadoInicial,
  )
  // Si el envío falla, el servidor devuelve lo escrito para no perderlo
  const valores = estado.estado === 'error' ? estado.valores : undefined
  const mensajeGeneral = estado.estado === 'error' ? estado.mensaje : undefined

  // Se ejecuta antes de enviar. Si hay errores, preventDefault() cancela el envío
  // (la Server Action no llega a ejecutarse) y se muestran los mensajes propios.
  function validarAntesDeEnviar(event: SubmitEvent<HTMLFormElement>) {
    const form = event.currentTarget
    const nuevosErrores = validarInscripcion(leerFormulario(new FormData(form)))
    setErrores(nuevosErrores)

    if (hayErrores(nuevosErrores)) {
      event.preventDefault()
      // Lleva el foco (y el scroll) al primer campo con error
      const primero = ORDEN_CAMPOS.find((campo) => nuevosErrores[campo])
      if (primero) (form.elements.namedItem(primero) as HTMLElement | null)?.focus()
    }
  }

  // Al corregir un campo, su mensaje de error desaparece
  function limpiarError(campo: CampoValidable) {
    setErrores((actuales) => {
      if (!actuales[campo]) return actuales
      const siguientes = { ...actuales }
      delete siguientes[campo]
      return siguientes
    })
  }

  return (
    <main className="relative mx-auto min-h-screen px-5 text-tinta sm:px-[7vw]">
      <section className="relative z-[1] mx-auto max-w-[760px] pb-[52px] pt-[50px] sm:pt-[78px]" id="inicio">
        <div className="mb-[21px] flex items-center gap-2 text-sm font-extrabold tracking-[.18em] text-turquesa-oscuro">
          FORMULARIO DE INSCRIPCIÓN
        </div>
        <div className="flex items-end justify-between gap-4">
          <h1 className="m-0 text-[clamp(42px,6vw,76px)] font-extrabold leading-[.98] tracking-[-.055em]">
            I.E.S Aguadulce
            <br />
            <em className="not-italic text-turquesa">Mini-Hackathon</em>
          </h1>
          {/* Símbolo de código "</>" decorativo */}
          <svg
            // shrink + min-w-0: en móviles muy estrechos (320px) se encoge en vez de salirse de la pantalla
            className="h-auto w-[72px] min-w-0 shrink text-turquesa/35 sm:w-[120px]"
            viewBox="0 0 120 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="36,16 12,40 36,64" />
            <line x1="70" y1="10" x2="50" y2="70" />
            <polyline points="84,16 108,40 84,64" />
          </svg>
        </div>
        <p className="mt-[26px] text-base leading-[1.6] text-texto-suave">
          Inscripción individual oficial para estudiantes. Demuestra tu solvencia técnica y conecta con proyectos de desarrollo reales.
        </p>
      </section>

      <div className="relative z-[1] mx-auto max-w-[760px]">
        <section
          className="mb-[52px] rounded-[14px] border border-linea bg-white px-5 py-7 shadow-[0_17px_45px_rgba(24,27,9,.06)] sm:mb-[90px] sm:rounded-[18px] sm:px-[47px] sm:pb-10 sm:pt-[42px]"
          aria-labelledby="form-title"
        >
          <div className="mb-[25px] block border-b border-linea pb-6 sm:mb-[31px] sm:flex sm:items-center sm:justify-between sm:pb-[31px]">
            <div>
              {/* <span className="mb-2 block text-sm font-extrabold tracking-[.18em] text-turquesa-oscuro">
                INSCRIPCIÓN
              </span> */}
               {estado.estado === 'ok' ? (
                <h2 id="form-title" className="m-0 text-3xl font-bold tracking-[-.04em]">
                    Formulario enviado
                </h2>
               ) : (
                <h2 id="form-title" className="m-0 text-3xl font-bold tracking-[-.04em]">
                    Cuéntanos sobre ti
                </h2>
               )}
            </div>
            <ShareDialog title="Mini-hackathon · I.E.S Aguadulce" text="Formulario de inscripción" />
          </div>

          {estado.estado === 'ok' ? (
            <p className="m-0 rounded-lg bg-success-background px-3.5 py-3 text-sm text-success-foreground" role="status">
              Gracias por inscribirte. Hemos recibido tus datos correctamente.
            </p>
          ) : (
            // noValidate desactiva los avisos nativos del navegador: los errores los muestra la app
            <form className="flex flex-col gap-[21px]" action={formAction} onSubmit={validarAntesDeEnviar} noValidate>
              <p className="m-0 text-sm text-texto-suave">
                <span className="text-importante-foreground">*</span> {' '} 
                Campos obligatorios
              </p>
              <div className="grid grid-cols-1 gap-[21px] sm:grid-cols-2 sm:gap-[17px]">
                <div className="flex flex-col gap-[9px]">
                  <label className="flex flex-col gap-[9px] text-sm font-bold tracking-[.02em]">
                    <span>
                      Nombre <span className="text-importante-foreground">*</span>
                    </span>
                    <input
                      className={claseInput(!!errores.nombre)}
                      name="nombre"
                      defaultValue={valores?.nombre}
                      aria-required="true"
                      aria-invalid={!!errores.nombre}
                      aria-describedby={errores.nombre ? 'error-nombre' : undefined}
                      onChange={() => limpiarError('nombre')}
                      placeholder="Tu nombre"
                    />
                  </label>
                  <MensajeError id="error-nombre" mensaje={errores.nombre} />
                </div>
                <div className="flex flex-col gap-[9px]">
                  <label className="flex flex-col gap-[9px] text-sm font-bold tracking-[.02em]">
                    <span>
                      Apellidos <span className="text-importante-foreground">*</span>
                    </span>
                    <input
                      className={claseInput(!!errores.apellidos)}
                      name="apellidos"
                      defaultValue={valores?.apellidos}
                      aria-required="true"
                      aria-invalid={!!errores.apellidos}
                      aria-describedby={errores.apellidos ? 'error-apellidos' : undefined}
                      onChange={() => limpiarError('apellidos')}
                      placeholder="Tus apellidos"
                    />
                  </label>
                  <MensajeError id="error-apellidos" mensaje={errores.apellidos} />
                </div>
              </div>
              <div className="flex flex-col gap-[9px]">
                <label className="flex flex-col gap-[9px] text-sm font-bold tracking-[.02em]">
                  <span>
                    Correo electrónico <span className="text-importante-foreground">*</span>
                  </span>
                  <input
                    className={claseInput(!!errores.correo)}
                    type="email"
                    name="correo"
                    defaultValue={valores?.correo}
                    aria-required="true"
                    aria-invalid={!!errores.correo}
                    aria-describedby={errores.correo ? 'error-correo' : undefined}
                    onChange={() => limpiarError('correo')}
                    placeholder="tucorreo@gmail.com"
                  />
                </label>
                <MensajeError id="error-correo" mensaje={errores.correo} />
              </div>

              <div className="mt-1 flex items-start justify-between gap-3">
                <div>
                  <label className="flex flex-col gap-0 text-lg font-extrabold tracking-[.02em]" htmlFor="codigo">
                    <span>
                      Un código que te inspire <span className="text-importante-foreground">*</span>
                    </span>
                  </label>
                  <p className="mt-[7px] max-w-[515px] text-sm font-normal leading-[1.5] text-texto-suave">
                    Copia aquí un fragmento de código que te guste o te parezca interesante. Puede estar escrito en cualquier lenguaje.
                  </p>
                </div>
              </div>

              {/* Bash textarea */}
              <div className={`overflow-hidden rounded-lg border bg-[#101914] shadow-[0_8px_20px_rgba(24,27,9,.08)] ${errores.codigo ? 'border-error-foreground' : 'border-[#26392f]'} ${noCode ? 'opacity-[.58]' : ''}`}>
                <div className="flex h-8 items-center gap-1.5 border-b border-[#26392f] bg-[#1b2922] px-3" aria-hidden="true">
                  <span className="h-2 w-2 flex-none rounded-full bg-[#d97963]" />
                  <span className="h-2 w-2 flex-none rounded-full bg-[#d8ad49]" />
                  <span className="h-2 w-2 flex-none rounded-full bg-[#63b59b]" />
                  {/* Una sola línea: en pantallas estrechas se corta con "…" en vez de apilarse */}
                  <span className="ml-1.5 min-w-0 truncate font-sans text-xs text-[#9caf9f] sm:text-sm">
                    bash — código de inspiración
                  </span>
                </div>
                <div className="flex min-h-[145px] focus-within:ring-4 focus-within:ring-turquesa/10">
                  <span className="px-3.5 pt-[13px] font-mono text-sm leading-[1.55] text-mostaza" aria-hidden="true">
                    $
                  </span>
                  <textarea
                    id="codigo"
                    name="codigo"
                    maxLength={5000}
                    defaultValue={valores?.codigo}
                    disabled={noCode}
                    aria-required={!noCode}
                    aria-invalid={!!errores.codigo}
                    aria-describedby={errores.codigo ? 'error-codigo' : undefined}
                    onChange={() => limpiarError('codigo')}
                    placeholder={noCode ? 'No has seleccionado ningún código' : '# Pega aquí tu código favorito...'}
                    className="min-h-[145px] flex-1 resize-y border-0 bg-transparent px-3.5 py-[13px] font-mono text-sm leading-[1.55] text-[#d8e6d4] outline-none placeholder:text-[#718579] disabled:cursor-not-allowed disabled:bg-[#f3f1eb] disabled:text-[#9fa093]"
                  />
                </div>
              </div>
              <div className="-mt-2.5 flex flex-col gap-1 text-xs leading-[1.8] text-texto-suave/60">
                {/* Error del código justo debajo del editor */}
                <MensajeError id="error-codigo" mensaje={errores.codigo} />
                <span>Máximo 5.000 caracteres</span>
              </div>

                <label className="mb-4 flex cursor-pointer items-start gap-2 text-sm font-normal leading-[1.45] sm:mt-0">
                    <input
                        type="checkbox"
                        name="sin_codigo"
                        checked={noCode}
                        onChange={(event) => {
                        setNoCode(event.target.checked)
                        limpiarError('codigo')
                        }}
                        className="peer sr-only"
                    />
                    <span className={checkboxBox}>
                        <Check size={12} strokeWidth={3} />
                    </span>
                    No tengo interés en ningún código en particular
                </label>


              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm font-normal leading-[1.45]">
                    <input
                      type="checkbox"
                      name="acepta_privacidad"
                      defaultChecked={valores?.acepta_privacidad}
                      aria-required="true"
                      aria-invalid={!!errores.acepta_privacidad}
                      aria-describedby={errores.acepta_privacidad ? 'error-acepta_privacidad' : undefined}
                      onChange={() => limpiarError('acepta_privacidad')}
                      className="peer sr-only"
                    />
                    <span className={errores.acepta_privacidad ? checkboxBoxError : checkboxBox}>
                      <Check size={12} strokeWidth={3} />
                    </span>

                    <p>
                      Acepto las{' '}
                      <a
                          href="https://servirmigrantes.es/privacidad"
                          target='_blank'
                          className="text-turquesa-oscuro underline underline-offset-2"
                      >
                        políticas de privacidad y tratamiento de datos
                      </a>
                      {' '}<span className="text-importante-foreground">*</span>
                    </p>
                  </label>
                  <MensajeError id="error-acepta_privacidad" mensaje={errores.acepta_privacidad} />
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm font-normal leading-[1.45]">
                  <input
                    type="checkbox"
                    name="acepta_comunicaciones"
                    defaultChecked={valores?.acepta_comunicaciones}
                    className="peer sr-only"
                  />
                  <span className={checkboxBox}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                  Autorizo a que me envíen información del reto
                </label>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm font-normal leading-[1.45]">
                  <input
                    type="checkbox"
                    name="quiere_reto_empresas"
                    defaultChecked={valores?.quiere_reto_empresas}
                    className="peer sr-only"
                  />
                  <span className={checkboxBox}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                  Quiero participar en un reto de programación para que las empresas de tecnología me seleccionen
                </label>
              </div>

              {/* Aviso general: se anuncia en los lectores de pantalla (role="alert") */}
              {(hayErrores(errores) || mensajeGeneral) && (
                <p className="m-0 rounded-lg bg-error-background px-3.5 py-3 text-sm text-error-foreground" role="alert">
                  {mensajeGeneral ?? 'Revisa los campos marcados en rojo.'}
                </p>
              )}

              <div className="block sm:flex sm:items-center sm:justify-between">
                <button
                  className="mt-[17px] flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-turquesa px-5 py-3 text-[13px] font-extrabold text-white transition-colors hover:bg-turquesa-oscuro disabled:cursor-wait disabled:opacity-70 sm:mt-0 sm:w-auto"
                  type="submit"
                  disabled={pending}
                >
                  {pending ? 'Enviando…' : 'Enviar inscripción'}{' '}
                  <ChevronRight size={18} />
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
      <footer className="flex md:flex-row flex-col border-t border-linea py-6 text-sm leading-7 gap-5 
      tracking-[.08em] text-texto-suave sm:flex sm:justify-between">
        <span>MINI-HACKATHON · I.E.S AGUADULCE</span>
        <span>Ser Migrantes S.L · Desirée Rueda Torres.</span> 
        <span className='text-xs'>Hecho para aprender, crear y compartir.</span>
      </footer>
    </main>
  )
}
