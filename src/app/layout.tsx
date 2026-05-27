import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import { ChatProvider } from '@/context/ChatContext'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { ChatWidget } from '@/components/chat/ChatWidget'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  display: 'swap',
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  title: { default: 'AURA — Modern Fashion', template: '%s | AURA' },
  description: 'Discover curated fashion with AI-powered personal styling. Find your perfect look through natural conversation.',
  keywords: ['fashion', 'clothing', 'style', 'AI shopping', 'personal stylist'],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-color-scheme="light" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-sand-50 text-ink flex flex-col min-h-dvh">
        <CartProvider>
          <ChatProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <ChatWidget />
          </ChatProvider>
        </CartProvider>
      </body>
    </html>
  )
}
