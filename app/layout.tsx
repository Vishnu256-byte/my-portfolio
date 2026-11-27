import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'Vishnu Natarajan — Computer Science Engineering Student | Aspiring Software Developer',
  description: 'Personal portfolio of Vishnu Natarajan — Computer Science Engineering Student at SRM TRP Engineering College (Graduation: 2028), passionate about software development, mobile application development, and web technologies.',
  generator: 'v0.app',
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#050507', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${spaceGrotesk.variable} ${inter.variable}`}>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
