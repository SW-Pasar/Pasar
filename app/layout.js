import './globals.css'
import { ShieldCheck } from 'lucide-react'
import Header from '@/app/components/Header'

export const metadata = {
  title: 'Pasar — Buy & sell around the neighbourhood',
  description: "Singapore's neighbourhood marketplace.",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body min-h-screen flex flex-col">
        <Header />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line bg-white mt-16">
          <div className="mx-auto max-w-5xl px-5 py-5 text-muted text-sm flex gap-3 items-start">
            <ShieldCheck size={18} className="text-ink shrink-0 mt-0.5" />
            <span>
              Pasar connects buyers and sellers — we&apos;re not a party to any sale. Meet in public,
              check items before paying, and report anything suspicious. Personal data is handled per
              Singapore&apos;s PDPA.{' '}
              <a href="/terms" className="text-ink font-semibold underline">Terms of Use</a>.
            </span>
          </div>
        </footer>
      </body>
    </html>
  )
}
