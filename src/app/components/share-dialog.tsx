'use client'

import { useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Share2, X, Mail } from 'lucide-react'
import type { LucideIcon } from "lucide-react";

export const BrandWhatsappIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"  ><path d="m3 21l1.65-3.8a9 9 0 1 1 3.4 2.9z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0za5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></g>
  </svg>
);

export const BrandXIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" d="m4 4l11.733 16H20L8.267 4zm0 16l6.768-6.768m2.46-2.46L20 4"/>
  </svg>
);
export const BrandTelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"   d="m15 10l-4 4l6 6l4-16l-18 7l4 2l2 6l3-4"/>
  </svg>
);
export const BrandFacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"   d="M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2z"/>
  </svg>
);


type ShareDialogProps = {
  /** Título que se usa en el asunto del email y en la hoja nativa de compartir */
  title: string
  /** Texto que acompaña al enlace */
  text: string
}

type Red = {
  nombre: string
  icon?: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>>,
  /** Construye la URL de compartir de cada red a partir del enlace y el texto */
  href: (url: string, text: string, title: string) => string
}

// Instagram no aparece: no permite compartir enlaces desde la web.
const REDES: Red[] = [
  { 
    nombre: 'WhatsApp', 
    icon: BrandWhatsappIcon,
    href: (url, text) => 
      `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
  {
    nombre: 'Telegram',
    icon: BrandTelegramIcon, 
    href: (url, text) => 
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  },
  {
    nombre: 'X',
    icon: BrandXIcon,
    href: (url, text) => 
      `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
  },
  { 
    nombre: 'Facebook', 
    icon: BrandFacebookIcon,
    href: (url) => 
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` 
  },
  {
    nombre: 'Email',
    icon: Mail,
    href: (url, text, title) =>
      `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n${url}`)}`,
  },
]

const botonRed =
  'flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E9E4D6] bg-[#FFFBF0] px-2 py-3 text-sm font-bold text-[#181B09] transition-colors hover:border-[#02ACA3] hover:text-[#087d79] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#02ACA3]/20'

export function ShareDialog({ title, text }: ShareDialogProps) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [errorCopia, setErrorCopia] = useState(false)
  const [puedeCompartirNativo, setPuedeCompartirNativo] = useState(false)
  const campoEnlace = useRef<HTMLInputElement>(null)

  function cambiarApertura(abierto: boolean) {
    if (abierto) {
      // Se calcula al abrir (y no al renderizar) para que en producción
      // se comparta el dominio real y no haya diferencias servidor/cliente.
      setUrl(window.location.origin + window.location.pathname)
      setPuedeCompartirNativo(typeof navigator.share === 'function')
      setCopiado(false)
      setErrorCopia(false)
    }
    setOpen(abierto)
  }

  // Plan B para cuando no hay navigator.clipboard (la web se abre por HTTP con una IP,
  // p. ej. http://172.16.0.2:3000): se selecciona el texto del campo y se copia
  // con execCommand, que está obsoleto pero funciona fuera de HTTPS.
  function copiarConSeleccion() {
    const campo = campoEnlace.current
    if (!campo) return false
    campo.focus()
    campo.select()
    return document.execCommand('copy')
  }

  async function copiarEnlace() {
    let ok = false
    try {
      // navigator.clipboard solo existe en HTTPS o localhost
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url)
        ok = true
      }
    } catch (error) {
      console.error('No se ha podido copiar con navigator.clipboard', error)
    }
    if (!ok) ok = copiarConSeleccion()

    setErrorCopia(!ok)
    setCopiado(ok)
    if (ok) window.setTimeout(() => setCopiado(false), 2400)
  }

  async function compartirNativo() {
    try {
      await navigator.share({ title, text, url })
      setOpen(false)
    } catch (error) {
      // El usuario ha cerrado la hoja de compartir: no es un error
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('No se ha podido compartir', error)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={cambiarApertura}>
      <Dialog.Trigger className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E9E4D6] bg-[#FFFBF0] px-[13px] py-2.5 text-sm font-bold transition-colors hover:border-[#02ACA3] hover:text-[#087d79] sm:mt-0 sm:w-auto">
        <Share2 size={16} />
        <span>Compartir formulario</span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-[#181B09]/40 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        {/* Móvil: hoja inferior. Escritorio (sm+): modal centrado */}
        <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white p-6 text-[#181B09] shadow-[0_-10px_40px_rgba(24,27,9,.15)] outline-none transition-all data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 max-sm:data-[ending-style]:translate-y-4 max-sm:data-[starting-style]:translate-y-4 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(440px,calc(100vw-32px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:shadow-[0_17px_45px_rgba(24,27,9,.18)]">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="m-0 text-xl font-bold tracking-[-.02em]">Compartir formulario</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-[#656851]">
                Invita a más gente al mini-hackathon.
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-lg text-[#656851] transition-colors hover:bg-[#FFFBF0] hover:text-[#181B09]"
              aria-label="Cerrar"
            >
              <X size={18} />
            </Dialog.Close>
          </div>

          <ul className="m-0 flex list-none flex-wrap justify-center gap-2.5 p-0">
            {REDES.map((red) => (
              <li key={red.nombre} className="w-auto">
                <a
                  href={red.href(url, text, title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-5 ${botonRed}`}
                >
                  <span className="flex h-6 w-6 items-center justify-center">
                    {red.icon && (
                      <red.icon
                        width={24}
                        height={24}
                        strokeWidth={1.7}
                        className="shrink-0"
                      />
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-5">
            <label htmlFor="enlace-compartir" className="mb-2 block text-sm font-bold">
              Copiar enlace
            </label>
            <div className="flex gap-2">
              <input
                id="enlace-compartir"
                ref={campoEnlace}
                readOnly
                value={url}
                onFocus={(event) => event.target.select()}
                className="h-[42px] min-w-0 flex-1 rounded-lg border border-[#E9E4D6] bg-[#fffdfa] px-3 text-sm text-[#656851] outline-none focus:border-[#02ACA3]"
              />
              <button
                type="button"
                onClick={copiarEnlace}
                className="h-[42px] flex-none cursor-pointer rounded-lg bg-[#02ACA3] px-4 text-sm font-bold text-white transition-colors hover:bg-[#087d79]"
              >
                {copiado ? '¡Copiado!' : 'Copiar'}
              </button>
            </div>
            <p className="m-0 mt-2 min-h-5 text-sm" aria-live="polite">
              {copiado && <span className="text-[#087d79]">Enlace copiado al portapapeles.</span>}
              {errorCopia && (
                <span className="text-[#ce5d37]">No se ha podido copiar. Selecciona el enlace y cópialo a mano.</span>
              )}
            </p>
          </div>

          {puedeCompartirNativo && (
            <button
              type="button"
              onClick={compartirNativo}
              className="mt-2 w-full cursor-pointer rounded-lg border border-[#E9E4D6] px-4 py-2.5 text-sm font-bold transition-colors hover:border-[#02ACA3] hover:text-[#087d79]"
            >
              Más opciones…
            </button>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
