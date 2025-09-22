import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ParallaxProvider } from 'react-scroll-parallax'
import { Toaster } from 'react-hot-toast'

import App from './App'
import './index.css'
import { AuthProvider } from './features/auth/AuthProvider'
import { ScrollToTop } from './components/navigation/ScrollToTop'

const queryClient = new QueryClient()

// Initialize theme from localStorage or media query
const applyInitialTheme = () => {
  try {
    const saved = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const shouldDark = saved ? saved === 'dark' : prefersDark
    if (shouldDark) document.documentElement.classList.add('dark')
  } catch {}
}
applyInitialTheme()

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ParallaxProvider>
        <BrowserRouter>
          <AuthProvider>
            <ScrollToTop />
            <App />
            <ReactQueryDevtools initialIsOpen={false} />
            <Toaster position="top-right" toastOptions={{ className: 'bg-charcoal text-white' }} />
          </AuthProvider>
        </BrowserRouter>
      </ParallaxProvider>
    </QueryClientProvider>
  </StrictMode>
)

