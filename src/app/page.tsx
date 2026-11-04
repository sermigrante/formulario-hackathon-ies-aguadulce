'use client'

import { useActionState, useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { ShareDialog } from '@/app/components/share-dialog'
import { enviarInscripcion, type EstadoInscripcion } from '@/app/actions'

const estadoInicial: EstadoInscripcion = { estado: 'inicial' }

// Cuadro visible de las casillas. El <input> real está oculto (sr-only) y es su
// hermano anterior (peer), así que el cuadro cambia de color y muestra el ✓ al marcarlo.
const checkboxBox =
  'mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded border border-[#c9c6b7] bg-white text-white ' +
  '[&>svg]:opacity-0 peer-checked:border-[#02ACA3] peer-checked:bg-[#02ACA3] peer-checked:[&>svg]:opacity-100 ' +
  'peer-focus-visible:ring-2 peer-focus-visible:ring-[#02ACA3]/40'

export default function Page() {
  const [noCode, setNoCode] = useState(false)
  // enviarInscripcion se ejecuta en el servidor (src/app/actions.ts).
  // `pending` es true mientras se está enviando.
  const [estado, formAction, pending] = useActionState(enviarInscripcion, estadoInicial)
  // Si el envío falla, el servidor devuelve lo escrito para no perderlo
  const valores = estado.estado === 'error' ? estado.valores : undefined

  return (
    <main className="relative mx-auto min-h-screen px-5 text-[#181B09] sm:px-[7vw]">
      <section className="relative z-[1] mx-auto max-w-[760px] pb-[52px] pt-[50px] sm:pt-[78px]" id="inicio">
        <div className="mb-[21px] flex items-center gap-2 text-sm font-extrabold tracking-[.18em] text-[#087d79]">
          FORMULARIO DE INSCRIPCIÓN
        </div>
        <div className="flex items-end justify-between gap-4">
          <h1 className="m-0 text-[clamp(42px,6vw,76px)] font-extrabold leading-[.98] tracking-[-.055em]">
            I.E.S Al-Ándalus
            <br />
            <em className="not-italic text-[#02ACA3]">Mini-Hackathon</em>
          </h1>
          {/* Símbolo de código "</>" decorativo */}
          <svg
            className="h-auto w-[72px] flex-none text-[#02ACA3]/35 sm:w-[120px]"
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
          className="mb-[52px] rounded-[14px] border border-[#E9E4D6] bg-white px-5 py-7 shadow-[0_17px_45px_rgba(24,27,9,.06)] sm:mb-[90px] sm:rounded-[18px] sm:px-[47px] sm:pb-10 sm:pt-[42px]"
          aria-labelledby="form-title"
        >
          <div className="mb-[25px] block border-b border-[#E9E4D6] pb-6 sm:mb-[31px] sm:flex sm:items-center sm:justify-between sm:pb-[31px]">
            <div>
              {/* <span className="mb-2 block text-sm font-extrabold tracking-[.18em] text-[#087d79]">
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
            <ShareDialog title="Mini-hackathon · I.E.S Al-Ándalus" text="Formulario de inscripción" />
          </div>

          {estado.estado === 'ok' ? (
            <p className="m-0 rounded-lg bg-[#e5f7f5] px-3.5 py-3 text-sm text-[#087d79]" role="status">
              Gracias por inscribirte. Hemos recibido tus datos correctamente.
            </p>
          ) : (
            <form className="flex flex-col gap-[21px]" action={formAction}>
              <p className="m-0 text-sm text-texto-suave">
                <span className="text-[#ce5d37]">*</span> {' '} 
                Campos obligatorios
              </p>
              <div className="grid grid-cols-1 gap-[21px] sm:grid-cols-2 sm:gap-[17px]">
                <label className="flex flex-col gap-[9px] text-sm font-bold tracking-[.02em]">
                  <span>
                    Nombre <span className="text-[#ce5d37]">*</span>
                  </span>
                  <input
                    className="h-[45px] rounded-lg border border-[#E9E4D6] bg-[#fffdfa] px-[13px] text-[13px] font-normal outline-none transition focus:border-[#02ACA3] focus:ring-4 focus:ring-[#02ACA3]/10"
                    name="nombre"
                    defaultValue={valores?.nombre}
                    required
                    placeholder="Tu nombre"
                  />
                </label>
                <label className="flex flex-col gap-[9px] text-sm font-bold tracking-[.02em]">
                  <span>
                    Apellidos <span className="text-[#ce5d37]">*</span>
                  </span>
                  <input
                    className="h-[45px] rounded-lg border border-[#E9E4D6] bg-[#fffdfa] px-[13px] text-[13px] font-normal outline-none transition focus:border-[#02ACA3] focus:ring-4 focus:ring-[#02ACA3]/10"
                    name="apellidos"
                    defaultValue={valores?.apellidos}
                    required
                    placeholder="Tus apellidos"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-[9px] text-sm font-bold tracking-[.02em]">
                <span>
                  Correo electrónico <span className="text-[#ce5d37]">*</span>
                </span>
                <input
                  className="h-[45px] rounded-lg border border-[#E9E4D6] bg-[#fffdfa] px-[13px] text-[13px] font-normal outline-none transition focus:border-[#02ACA3] focus:ring-4 focus:ring-[#02ACA3]/10"
                  type="email"
                  name="correo"
                  defaultValue={valores?.correo}
                  required
                  placeholder="tucorreo@gmail.com"
                />
              </label>

              <div className="mt-1 flex items-start justify-between gap-3">
                <div>
                  <label className="flex flex-col gap-0 text-lg font-extrabold tracking-[.02em]" htmlFor="codigo">
                    Un código que te inspire
                  </label>
                  <p className="mt-[7px] max-w-[515px] text-sm font-normal leading-[1.5] text-texto-suave">
                    Copia aquí un fragmento de código que te guste o te parezca interesante. Puede estar escrito en cualquier lenguaje.
                  </p>
                </div>
              </div>
              <div
                className={`overflow-hidden rounded-lg border border-[#26392f] bg-[#101914] shadow-[0_8px_20px_rgba(24,27,9,.08)] ${noCode ? 'opacity-[.58]' : ''}`}
              >
                <div className="flex h-8 items-center gap-1.5 border-b border-[#26392f] bg-[#1b2922] px-3" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[#d97963]" />
                  <span className="h-2 w-2 rounded-full bg-[#d8ad49]" />
                  <span className="h-2 w-2 rounded-full bg-[#63b59b]" />
                  <span className="ml-1.5 font-sans text-sm text-[#9caf9f]">bash — código de inspiración</span>
                </div>
                <div className="flex min-h-[145px] focus-within:ring-4 focus-within:ring-[#02ACA3]/10">
                  <span className="px-3.5 pt-[13px] font-mono text-sm leading-[1.55] text-[#f9c43e]" aria-hidden="true">
                    $
                  </span>
                  <textarea
                    id="codigo"
                    name="codigo"
                    maxLength={5000}
                    defaultValue={valores?.codigo}
                    disabled={noCode}
                    placeholder={noCode ? 'No has seleccionado ningún código' : '# Pega aquí tu código favorito...'}
                    className="min-h-[145px] flex-1 resize-y border-0 bg-transparent px-3.5 py-[13px] font-mono text-sm leading-[1.55] text-[#d8e6d4] outline-none placeholder:text-[#718579] disabled:cursor-not-allowed disabled:bg-[#f3f1eb] disabled:text-[#9fa093]"
                  />
                </div>
              </div>
              <div className="-mt-2.5 block text-sm leading-[1.8] text-[#9a9c8d] sm:flex sm:items-center sm:justify-between">
                <span>Máximo 5.000 caracteres</span>
                <label className="mt-2 flex cursor-pointer items-start gap-2 text-sm font-normal leading-[1.45] sm:mt-0">
                  <input
                    type="checkbox"
                    name="sin_codigo"
                    checked={noCode}
                    onChange={(event) => setNoCode(event.target.checked)}
                    className="peer sr-only"
                  />
                  <span className={checkboxBox}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                  No tengo interés en ningún código en particular
                </label>
              </div>

              <div className="flex flex-col gap-3">
                <label className="flex cursor-pointer items-start gap-2.5 text-sm font-normal leading-[1.45]">
                  <input
                    type="checkbox"
                    name="acepta_privacidad"
                    defaultChecked={valores?.acepta_privacidad}
                    required
                    className="peer sr-only"
                  />
                  <span className={checkboxBox}>
                    <Check size={12} strokeWidth={3} />
                  </span>

                  <p>
                    {/* TODO. PONER PAGINA DE POLITICAS SERVIR */}
                    Acepto las{' '}
                    <a 
                        href="https://servirmigrantes.es/privacidad" 
                        target='_blank'
                        className="text-[#087d79] underline underline-offset-2"
                    >
                      políticas de privacidad y tratamiento de datos
                    </a>
                    {' '}<span className="text-[#ce5d37]">*</span>
                  </p>
                </label>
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

              {estado.estado === 'error' && (
                <p className="m-0 rounded-lg bg-[#fbeae4] px-3.5 py-3 text-sm text-[#ce5d37]" role="alert">
                  {estado.mensaje}
                </p>
              )}

              <div className="block sm:flex sm:items-center sm:justify-between">
                <button
                  className="mt-[17px] flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#02ACA3] px-5 py-3 text-[13px] font-extrabold text-white transition-colors hover:bg-[#087d79] disabled:cursor-wait disabled:opacity-70 sm:mt-0 sm:w-auto"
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
      <footer className="block border-t border-[#E9E4D6] py-6 text-sm leading-8 tracking-[.08em] text-texto-suave sm:flex sm:justify-between">
        <span>MINI-HACKATHON · I.E.S AL-ÁNDALUS</span>
        <span>Ser Migrantes S.L · Desirée Rueda Torres.</span> 
        <span>Hecho para aprender, crear y compartir.</span>
      </footer>
    </main>
  )
}
