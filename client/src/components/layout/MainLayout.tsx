import { Outlet } from 'react-router-dom'

import { Header } from '../navigation/Header'
import { Footer } from '../navigation/Footer'
import { FloatingCartButton } from '../navigation/FloatingCartButton'

export const MainLayout = () => {
  return (
    <div className="min-h-screen bg-parchment text-charcoal dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingCartButton />
    </div>
  )
}
