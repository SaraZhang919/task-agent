import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Task Growth Agent',
  description: 'Diagnose and guide tasks for founder growth',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
