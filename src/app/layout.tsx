// import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Mini-hackathon · I.E.S Al-Ándalus',
  description: 'Formulario de inscripción al mini-hackathon del I.E.S Al-Ándalus.',
  generator: 'v0.app',
  // El favicon no se declara aquí: Next detecta src/app/icon.png y añade el <link rel="icon"> solo.
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' 
        // && <Analytics />
        }
      </body>
    </html>
  )
}
