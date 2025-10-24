import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Poem Generator',
  description: 'Create beautiful poems on any topic with AI-powered generation',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
